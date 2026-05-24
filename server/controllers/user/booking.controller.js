import razorpay from "../../config/razorpay.js";
import crypto from "crypto";
import Booking from "../../models/booking.model.js";
import TimeSlot from "../../models/timeSlot.model.js";
import generateQRCode from "../../utils/generateQRCode.js";
import calculatePrice from "../../utils/calculatePrice.js";
import Turf from "../../models/turf.model.js";
import generateEmail, { generateHTMLContent } from "../../utils/generateEmail.js";
import User from "../../models/user.model.js";
import { format, parseISO } from "date-fns";
import { notifyBookingCreated } from "../../services/notification.service.js";
import PendingBooking from "../../models/pendingBooking.model.js";

/**
 * Generate a unique 7-character alphanumeric booking reference ID
 * @returns {string} A 7-character uppercase alphanumeric string
 */
const generateBookingId = () => {
  const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let bookingId = "";
  for (let i = 0; i < 7; i++) {
    bookingId += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return bookingId;
};

const getBookingInput = async ({ turfId, startTime, endTime }) => {
  const adjustedStartTime = parseISO(startTime);
  const adjustedEndTime = parseISO(endTime);

  if (
    !turfId ||
    isNaN(adjustedStartTime.getTime()) ||
    isNaN(adjustedEndTime.getTime()) ||
    adjustedEndTime <= adjustedStartTime
  ) {
    const error = new Error("Invalid booking details");
    error.statusCode = 400;
    throw error;
  }

  if (adjustedStartTime <= new Date()) {
    const error = new Error("Finished or past slots cannot be booked");
    error.statusCode = 400;
    throw error;
  }

  const turf = await Turf.findById(turfId);
  if (!turf) {
    const error = new Error("Turf not found");
    error.statusCode = 404;
    throw error;
  }

  return {
    turf,
    adjustedStartTime,
    adjustedEndTime,
    finalPrice: calculatePrice(adjustedStartTime, adjustedEndTime, turf.pricing),
  };
};

export const createOrder = async (req, res) => {
  try {
    if (!req.user || !req.user.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    const userId = req.user.user;
    const { id: turfId, startTime, endTime, selectedTurfDate, sport, eventName = "" } = req.body;
    const normalizedSport = sport?.toLowerCase().includes("event") ? "event" : sport?.toLowerCase() || "cricket";
    const normalizedEventName = normalizedSport === "event" ? String(eventName).trim() : "";

    if (normalizedSport === "event" && !normalizedEventName) {
      return res.status(400).json({ message: "Event name is required" });
    }

    const user = await User.findById(userId).select("name email");
    if (!user) return res.status(400).json({ message: "User not found" });

    const { adjustedStartTime, adjustedEndTime, finalPrice } = await getBookingInput({ turfId, startTime, endTime });

    if (!finalPrice || isNaN(finalPrice) || finalPrice <= 0) {
      return res.status(400).json({ message: "Invalid booking price" });
    }

    const conflictSlot = await TimeSlot.findOne({
      turf: turfId,
      status: "active",
      $or: [
        { startTime: { $lt: adjustedEndTime }, endTime: { $gt: adjustedStartTime } },
      ],
    });

    if (conflictSlot) {
      return res.status(409).json({ message: "Slot already booked" });
    }

    const options = {
      amount: Math.round(Number(finalPrice) * 100),
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);
    await PendingBooking.findOneAndUpdate(
      { orderId: order.id },
      {
        orderId: order.id,
        user: userId,
        turf: turfId,
        startTime: adjustedStartTime,
        endTime: adjustedEndTime,
        selectedTurfDate: selectedTurfDate || format(adjustedStartTime, "yyyy-MM-dd"),
        sport: normalizedSport,
        eventName: normalizedEventName,
        totalPrice: finalPrice,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return res.status(200).json({ order, user, totalPrice: finalPrice });
  } catch (error) {
    console.error("Error in createOrder:", error);
    return res.status(error.statusCode || 500).json({ message: error.message });
  }
};

const createConfirmedBooking = async ({
  userId,
  turf,
  adjustedStartTime,
  adjustedEndTime,
  selectedTurfDate,
  normalizedSport,
  eventName = "",
  finalPrice,
  orderId,
  paymentId,
}) => {
  const conflictSlot = await TimeSlot.findOne({
    turf: turf._id,
    status: 'active',
    $or: [
      { startTime: { $lt: adjustedEndTime }, endTime: { $gt: adjustedStartTime } },
    ],
  });

  if (conflictSlot) {
    const error = new Error("Slot already booked by another transaction");
    error.statusCode = 409;
    throw error;
  }

  const timeSlot = await TimeSlot.create({
    turf: turf._id,
    user: userId,
    startTime: adjustedStartTime,
    endTime: adjustedEndTime,
    isBooked: true,
    isOffline: false,
    sport: normalizedSport,
    eventName,
    paymentStatus: 'paid',
    totalPrice: finalPrice,
    status: 'active'
  });

  let QRcode = '';
  try {
    QRcode = await generateQRCode(
      finalPrice,
      format(adjustedStartTime, "hh:mm a"),
      format(adjustedEndTime, "hh:mm a"),
      format(parseISO(selectedTurfDate), "d MMM yyyy"),
      turf.name,
      turf.location
    );
  } catch (qrError) {
    console.error("QR code generation error (non-critical):", qrError.message);
  }

  const booking = await Booking.create({
    bookingId: generateBookingId(),
    user: userId,
    turf: turf._id,
    timeSlot: timeSlot._id,
    sport: normalizedSport,
    eventName,
    totalPrice: finalPrice,
    qrCode: QRcode,
    paymentStatus: "paid",
    status: "confirmed",
    payment: { orderId, paymentId },
  });

  await User.findByIdAndUpdate(userId, { $push: { bookings: booking._id } });

  return { booking, timeSlot, QRcode };
};

export const verifyPayment = async (req, res) => {
  try {
    const userId = req.user.user;
    const {
      id: turfId,
      startTime,
      endTime,
      selectedTurfDate,
      sport,
      eventName = "",
      paymentId,
      orderId,
      razorpay_signature,
    } = req.body;

    // Normalize sport to lowercase
    const normalizedSport = sport?.toLowerCase().includes("event") ? "event" : sport?.toLowerCase() || 'cricket';
    const normalizedEventName = normalizedSport === "event" ? String(eventName).trim() : "";

    if (normalizedSport === "event" && !normalizedEventName) {
      return res.status(400).json({ success: false, message: "Event name is required" });
    }

    // 1. IDEMPOTENCY CHECK: If booking exists for this order, return success immediately
    const existingBooking = await Booking.findOne({ "payment.orderId": orderId });
    if (existingBooking) {
      return res.status(200).json({ success: true, message: "Booking already confirmed" });
    }

    // Verify signature
    const hmac = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET);
    hmac.update(`${orderId}|${paymentId}`);
    if (hmac.digest("hex") !== razorpay_signature) {
      return res.status(400).json({ success: false, message: "Payment Verification Failed" });
    }

    const { turf, adjustedStartTime, adjustedEndTime, finalPrice } = await getBookingInput({
      turfId,
      startTime,
      endTime,
    });

    const [user, order] = await Promise.all([
      User.findById(userId),
      razorpay.orders.fetch(orderId),
    ]);

    if (!user) {
      return res.status(400).json({ success: false, message: "User not found" });
    }

    if (Number(order.amount) !== Math.round(Number(finalPrice) * 100)) {
      return res.status(400).json({ success: false, message: "Payment amount does not match booking price" });
    }

    const { booking, timeSlot, QRcode } = await createConfirmedBooking({
      userId,
      turf,
      adjustedStartTime,
      adjustedEndTime,
      selectedTurfDate,
      normalizedSport,
      eventName: normalizedEventName,
      finalPrice,
      orderId,
      paymentId,
    });

    // Send Email
    try {
      const htmlContent = generateHTMLContent(
        turf.name, turf.location, format(parseISO(selectedTurfDate), "d MMM yyyy"),
        format(adjustedStartTime, "hh:mm a"), format(adjustedEndTime, "hh:mm a"),
        finalPrice, QRcode
      );
      await generateEmail(user.email, "Booking Confirmation", htmlContent);
    } catch (e) { console.error("Email error:", e); }

    notifyBookingCreated({
      booking,
      turf,
      timeSlot,
      userName: user.name,
      bookingType: "Online",
    }).catch((e) => console.error("Booking notification error:", e));
    await PendingBooking.deleteOne({ orderId });

    return res.status(200).json({ success: true, message: "Booking successful!" });
  } catch (error) {
    console.error("Error in verifyPayment:", error);
    console.error("Error stack:", error.stack);
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: "Slot already booked by another transaction" });
    }
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, message: error.message });
    }
    return res.status(500).json({ success: false, message: error.message || "Internal Server Error" });
  }
};

export const razorpayCallback = async (req, res) => {
  try {
    const paymentId = req.body.razorpay_payment_id;
    const orderId = req.body.razorpay_order_id;
    const razorpaySignature = req.body.razorpay_signature;
    const redirectBase = process.env.USER_URL || "http://localhost:5173";

    if (!paymentId || !orderId || !razorpaySignature) {
      return res.redirect(`${redirectBase}/auth/booking-history?payment=failed`);
    }

    const existingBooking = await Booking.findOne({ "payment.orderId": orderId });
    if (existingBooking) {
      return res.redirect(`${redirectBase}/auth/booking-history?payment=success`);
    }

    const hmac = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET);
    hmac.update(`${orderId}|${paymentId}`);
    if (hmac.digest("hex") !== razorpaySignature) {
      return res.redirect(`${redirectBase}/auth/booking-history?payment=failed`);
    }

    const draft = await PendingBooking.findOne({ orderId });
    if (!draft) {
      return res.redirect(`${redirectBase}/auth/booking-history?payment=failed`);
    }

    const { turf, adjustedStartTime, adjustedEndTime, finalPrice } = await getBookingInput({
      turfId: draft.turf,
      startTime: draft.startTime.toISOString(),
      endTime: draft.endTime.toISOString(),
    });

    const { booking, timeSlot, QRcode } = await createConfirmedBooking({
      userId: draft.user,
      turf,
      adjustedStartTime,
      adjustedEndTime,
      selectedTurfDate: draft.selectedTurfDate,
      normalizedSport: draft.sport,
      eventName: draft.eventName,
      finalPrice,
      orderId,
      paymentId,
    });

    const user = await User.findById(draft.user);
    if (user?.email) {
      try {
        const htmlContent = generateHTMLContent(
          turf.name, turf.location, format(parseISO(draft.selectedTurfDate), "d MMM yyyy"),
          format(adjustedStartTime, "hh:mm a"), format(adjustedEndTime, "hh:mm a"),
          finalPrice, QRcode
        );
        await generateEmail(user.email, "Booking Confirmation", htmlContent);
      } catch (e) { console.error("Email error:", e); }
    }

    notifyBookingCreated({
      booking,
      turf,
      timeSlot,
      userName: user?.name,
      bookingType: "Online",
    }).catch((e) => console.error("Booking notification error:", e));

    await PendingBooking.deleteOne({ orderId });
    return res.redirect(`${redirectBase}/auth/booking-history?payment=success`);
  } catch (error) {
    console.error("Error in razorpayCallback:", error);
    const redirectBase = process.env.USER_URL || "http://localhost:5173";
    return res.redirect(`${redirectBase}/auth/booking-history?payment=failed`);
  }
};

export const getBookings = async (req, res) => {
  try {
    const userId = req.user.user;

    // Get online bookings from Booking model
    const onlineBookings = await Booking.find({ user: userId })
      .populate("turf", "name location")
      .populate("timeSlot")
      .sort({ createdAt: -1 });

    // Get offline bookings from TimeSlot model (including cancelled ones)
    const offlineBookings = await TimeSlot.find({ user: userId, isOffline: true })
      .populate("turf", "name location")
      .sort({ startTime: -1 });

    // Format online bookings
    const formattedOnlineBookings = onlineBookings.map(booking => {
      const bookingObj = booking.toObject ? booking.toObject() : booking;
      return {
        ...bookingObj,
        bookingId: bookingObj.bookingId || `LEGACY-${bookingObj._id.toString().slice(-7).toUpperCase()}`,
        bookingType: 'online',
        timeSlot: bookingObj.timeSlot // Keep timeSlot as is for online bookings
      };
    });

    // Format offline bookings to match the structure
    const formattedOfflineBookings = offlineBookings.map(timeSlot => {
      const timeSlotObj = timeSlot.toObject ? timeSlot.toObject() : timeSlot;
      return {
        _id: timeSlotObj._id,
        bookingId: timeSlotObj.bookingId,
        turf: timeSlotObj.turf,
        totalPrice: 0, // Offline bookings might not have price info, set to 0
        qrCode: '', // No QR code for offline
        payment: {},
        status: timeSlotObj.status,
        refunded: timeSlotObj.refunded || false,
        createdAt: timeSlotObj.createdAt,
        bookingType: 'offline',
        timeSlot: {
          _id: timeSlotObj._id,
          startTime: timeSlotObj.startTime,
          endTime: timeSlotObj.endTime,
          isOffline: true
        }
      };
    });

    // Combine and sort all bookings by date
    const allBookings = [...formattedOnlineBookings, ...formattedOfflineBookings].sort((a, b) => {
      const dateA = new Date(a.createdAt || a.timeSlot?.startTime);
      const dateB = new Date(b.createdAt || b.timeSlot?.startTime);
      return dateB - dateA;
    });

    return res.status(200).json(allBookings);
  } catch (error) {
    console.error("Error fetching bookings:", error);
    res.status(500).json({ message: "Error fetching bookings", error: error.message });
  }
};

export const cancelBooking = async (req, res) => {
  try {
    const userId = req.user.user;
    const { bookingId } = req.params;

    // Find the booking
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Verify ownership
    if (booking.user.toString() !== userId) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    // Check if already cancelled
    if (booking.status === 'cancelled') {
      return res.status(400).json({ message: "Booking is already cancelled" });
    }

    // Mark booking as cancelled
    booking.status = 'cancelled';
    await booking.save();

    // Mark the associated TimeSlot as cancelled (don't delete it)
    if (booking.timeSlot) {
      await TimeSlot.findByIdAndUpdate(booking.timeSlot, { status: 'cancelled', isBooked: false });
    }

    return res.status(200).json({ success: true, message: "Booking cancelled successfully" });
  } catch (error) {
    console.error("Error cancelling booking:", error);
    return res.status(500).json({ message: "Error cancelling booking" });
  }
};
