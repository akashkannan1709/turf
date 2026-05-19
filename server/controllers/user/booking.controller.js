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
    const { id: turfId, startTime, endTime } = req.body;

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
    return res.status(200).json({ order, user, totalPrice: finalPrice });
  } catch (error) {
    console.error("Error in createOrder:", error);
    return res.status(error.statusCode || 500).json({ message: error.message });
  }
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
      paymentId,
      orderId,
      razorpay_signature,
    } = req.body;

    // Normalize sport to lowercase
    const normalizedSport = sport?.toLowerCase() || 'cricket';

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

    // 2. CONFLICT CHECK: Ensure no other active slot overlaps this range (exclude cancelled)
    const conflictSlot = await TimeSlot.findOne({
      turf: turfId,
      status: 'active', // Only check active bookings, exclude cancelled
      $or: [
        { startTime: { $lt: adjustedEndTime }, endTime: { $gt: adjustedStartTime } },
      ],
    });

    if (conflictSlot) {
      return res.status(409).json({ success: false, message: "Slot already booked by another transaction" });
    }

    // 3. CREATE DATA: One range-based TimeSlot
    let timeSlot;
    try {
      timeSlot = await TimeSlot.create({
        turf: turfId,
        user: userId,
        startTime: adjustedStartTime,
        endTime: adjustedEndTime,
        isBooked: true,
        isOffline: false,
        sport: normalizedSport,
        paymentStatus: 'paid',
        totalPrice: finalPrice,
        status: 'active'
      });
      console.log("TimeSlot created successfully:", timeSlot._id);
    } catch (tsError) {
      console.error("TimeSlot creation error:", tsError.message);
      throw new Error(`Failed to create time slot: ${tsError.message}`);
    }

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
      console.log("QR code generated successfully");
    } catch (qrError) {
      console.error("QR code generation error (non-critical):", qrError.message);
      // Continue with empty QR code, don't fail the entire booking
      QRcode = '';
    }

    // Generate unique booking ID before creating booking
    const bookingId = generateBookingId();

    let booking;
    try {
      booking = await Booking.create({
        bookingId,
        user: userId,
        turf: turfId,
        timeSlot: timeSlot._id,
        sport: normalizedSport,
        totalPrice: finalPrice,
        qrCode: QRcode,
        paymentStatus: "paid",
        status: "confirmed",
        payment: { orderId, paymentId },
      });
      console.log("Booking created successfully:", booking._id);
    } catch (bookingError) {
      console.error("Booking creation error:", bookingError.message);
      // Delete the timeSlot we created
      try {
        await TimeSlot.deleteOne({ _id: timeSlot._id });
      } catch (e) {
        console.error("Failed to cleanup timeSlot:", e.message);
      }
      throw new Error(`Failed to create booking: ${bookingError.message}`);
    }

    try {
      await User.findByIdAndUpdate(userId, { $push: { bookings: booking._id } });
      console.log("User bookings array updated");
    } catch (userError) {
      console.error("User update error:", userError.message);
      throw new Error(`Failed to update user bookings: ${userError.message}`);
    }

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
