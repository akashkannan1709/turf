import Booking from "../../models/booking.model.js";
import TimeSlot from "../../models/timeSlot.model.js";
import Turf from "../../models/turf.model.js";
import calculatePrice from "../../utils/calculatePrice.js";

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

const parseManualDateTime = (date, time) => new Date(`${date}T${time}:00+05:30`);

export const getOwnerBookings = async (req, res) => {
  try {
    // Support both owner and admin users
    const ownerId = req.owner?.id || req.admin?.id;
    const isAdmin = !!req.admin?.id;

    console.log("📋 [GET BOOKINGS]");
    console.log("   Owner/Admin ID:", ownerId);
    console.log("   Is Admin:", isAdmin);

    let turfIds;
    
    if (isAdmin) {
      // Admin can see all turfs/bookings
      const allTurfs = await Turf.find().select("_id");
      turfIds = allTurfs.map((turf) => turf._id);
      console.log("   Admin mode - fetching all", turfIds.length, "turfs");
    } else {
      // Owner can only see their turfs
      const ownedTurfs = await Turf.find({ owner: ownerId }).select("_id");
      turfIds = ownedTurfs.map((turf) => turf._id);
      console.log("   Owner mode - fetching", turfIds.length, "turfs");
    }

    // Get online bookings with better error handling
    const onlineBookings = await Booking.find({ turf: { $in: turfIds }, status: 'active' })
      .populate("user", "name phone email")
      .populate("turf", "name location")
      .populate("timeSlot")
      .lean();

    const formattedOnline = onlineBookings
      .filter(b => b.timeSlot) // Only include bookings with valid timeSlot
      .map(booking => ({
        id: booking._id,
        bookingId: booking.bookingId || `LEGACY-${booking._id.toString().slice(-7).toUpperCase()}`,
        turfName: booking.turf.name,
        userName: booking.user?.name || "Unknown User",
        totalPrice: booking.totalPrice,
        bookingDate: booking.createdAt,
        startTime: booking.timeSlot.startTime,
        endTime: booking.timeSlot.endTime,
        duration: (booking.timeSlot.endTime - booking.timeSlot.startTime) / 3600000,
        paymentMethod: "Online",
        bookingType: "Online",
        sport: booking.sport || "N/A",
        customerContact: booking.user?.phone || booking.user?.email || "N/A"
      }));

    // Get offline bookings (active only)
    const offlineBookings = await TimeSlot.find({ turf: { $in: turfIds }, isOffline: true, status: 'active' })
      .populate("turf", "name location pricing")
      .lean();
    
    const formattedOffline = offlineBookings.map(slot => ({
      id: slot._id,
      bookingId: slot.bookingId,
      turfName: slot.turf?.name,
      userName: slot.customerName || "Manual User",
      totalPrice: calculatePrice(slot.startTime, slot.endTime, slot.turf?.pricing),
      bookingDate: slot.createdAt,
      startTime: slot.startTime,
      endTime: slot.endTime,
      duration: (slot.endTime - slot.startTime) / 3600000,
      paymentMethod: "Manual",
      bookingType: "Manual",
      sport: "N/A",
      customerContact: slot.customerContact || "N/A"
    }));

    const allBookings = [...formattedOnline, ...formattedOffline].sort((a, b) => b.bookingDate - a.bookingDate);
    console.log("   ✅ Found", allBookings.length, "total bookings");
    return res.status(200).json(allBookings);
  } catch (error) {
    console.error("❌ Error fetching bookings:", error);
    res.status(500).json({ message: "Error fetching bookings", error: error.message });
  }
};

export const createManualBooking = async (req, res) => {
  try {
    const ownerId = req.owner?.id || req.admin?.id;
    const isAdmin = !!req.admin?.id;
    const { turfId, startTime, endTime, selectedTurfDate, customerName, customerContact, userId } = req.body;

    console.log(`📝 [CREATE MANUAL BOOKING] TurfID:${turfId}, Mode: ${isAdmin ? 'Admin' : 'Owner'}`);

    // Verify turf exists
    let turf;
    if (isAdmin) {
      // Admin can create bookings for any turf
      turf = await Turf.findById(turfId);
    } else {
      // Owner can only create bookings for their turfs
      turf = await Turf.findOne({ _id: turfId, owner: ownerId });
    }

    if (!turf) {
      return res.status(403).json({ message: `Unauthorized: ${isAdmin ? 'Turf not found' : "This turf doesn't belong to you"}` });
    }

    // Combine date and time strings into ISO datetime
    const startDateTime = parseManualDateTime(selectedTurfDate, startTime);
    const endDateTime = parseManualDateTime(selectedTurfDate, endTime);

    if (isNaN(startDateTime.getTime()) || isNaN(endDateTime.getTime())) {
      return res.status(400).json({ message: "Invalid date or time format" });
    }

    // Check for conflicting slots (both online and offline) - exclude cancelled
    const conflictSlot = await TimeSlot.findOne({
      turf: turfId,
      status: 'active', // Only check active bookings, exclude cancelled
      $or: [
        { startTime: { $lt: endDateTime }, endTime: { $gt: startDateTime } },
      ],
    });

    if (conflictSlot) {
      return res.status(409).json({ message: "Slot conflicts with an existing booking" });
    }

    const manualBooking = await TimeSlot.create({
      turf: turfId,
      user: userId || null, // Link to user if provided (optional for walk-in customers)
      startTime: startDateTime,
      endTime: endDateTime,
      isOffline: true,
      bookingId: generateBookingId(),
      customerName,
      customerContact,
    });

    console.log(`✅ Manual booking created: ${manualBooking.bookingId}`);
    return res.status(201).json({ success: true, message: "Manual booking created", slot: manualBooking });
  } catch (error) {
    console.error("❌ Error creating manual booking:", error);
    if (error.code === 11000) {
      return res.status(409).json({ message: "Slot conflicts with an existing booking" });
    }
    res.status(500).json({ message: "Error creating manual booking", error: error.message });
  }
};

export const getManualBookings = async (req, res) => {
  try {
    // Support both owner and admin users
    const ownerId = req.owner?.id || req.admin?.id;
    const isAdmin = !!req.admin?.id;

    let turfIds;
    
    if (isAdmin) {
      // Admin can see all turfs/bookings
      const allTurfs = await Turf.find().select("_id");
      turfIds = allTurfs.map((turf) => turf._id);
    } else {
      // Owner can only see their turfs
      const ownedTurfs = await Turf.find({ owner: ownerId }).select("_id");
      turfIds = ownedTurfs.map((turf) => turf._id);
    }

    const manualBookings = await TimeSlot.find({ turf: { $in: turfIds }, isOffline: true, status: 'active' })
      .populate("turf", "name location")
      .sort({ startTime: -1 });

    const formatted = manualBookings.map(slot => ({
      id: slot._id,
      bookingId: slot.bookingId,
      turfId: slot.turf._id,
      turfName: slot.turf.name,
      location: slot.turf.location,
      customerName: slot.customerName || "N/A",
      customerContact: slot.customerContact || "N/A",
      startTime: slot.startTime,
      endTime: slot.endTime,
      duration: (slot.endTime - slot.startTime) / 3600000,
    }));

    return res.status(200).json(formatted);
  } catch (error) {
    console.error("Error fetching manual bookings:", error);
    res.status(500).json({ message: "Error fetching manual bookings", error: error.message });
  }
};

export const deleteOwnerBooking = async (req, res) => {
  try {
    const ownerId = req.owner?.id || req.admin?.id;
    const isAdmin = !!req.admin?.id;
    const { bookingId } = req.params;

    console.log(`🗑️ [CANCEL BOOKING] ID:${bookingId}, Mode: ${isAdmin ? 'Admin' : 'Owner'}`);

    // Verify the booking exists
    const booking = await Booking.findById(bookingId).populate("turf");
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Authorization: Admin can cancel any booking, owner can only cancel their own
    if (!isAdmin && booking.turf.owner.toString() !== ownerId) {
      return res.status(403).json({ message: "Unauthorized: Can only cancel your own bookings" });
    }

    // Mark booking as cancelled instead of deleting
    booking.status = 'cancelled';
    await booking.save();

    // Mark the associated time slot as cancelled
    if (booking.timeSlot) {
      await TimeSlot.findByIdAndUpdate(booking.timeSlot, { status: 'cancelled' });
    }

    console.log(`✅ Booking cancelled: ${bookingId}`);
    return res.status(200).json({ success: true, message: "Booking cancelled successfully" });
  } catch (error) {
    console.error("❌ Error cancelling booking:", error);
    res.status(500).json({ message: "Error cancelling booking", error: error.message });
  }
};

export const getCancelledBookings = async (req, res) => {
  try {
    // Support both owner and admin users
    const ownerId = req.owner?.id || req.admin?.id;
    const isAdmin = !!req.admin?.id;

    console.log("📋 [GET CANCELLED BOOKINGS]");
    console.log("   Owner/Admin ID:", ownerId);
    console.log("   Is Admin:", isAdmin);

    let turfIds;
    
    if (isAdmin) {
      // Admin can see all turfs/bookings
      const allTurfs = await Turf.find().select("_id");
      turfIds = allTurfs.map((turf) => turf._id);
      console.log("   Admin mode - fetching all", turfIds.length, "turfs");
    } else {
      // Owner can only see their turfs
      const ownedTurfs = await Turf.find({ owner: ownerId }).select("_id");
      turfIds = ownedTurfs.map((turf) => turf._id);
      console.log("   Owner mode - fetching", turfIds.length, "turfs");
    }

    // Get cancelled online bookings
    const cancelledOnlineBookings = await Booking.find({ turf: { $in: turfIds }, status: 'cancelled' })
      .populate("user", "name phone email")
      .populate("turf", "name location")
      .populate("timeSlot")
      .lean();

    const formattedOnline = cancelledOnlineBookings
      .map(booking => ({
        id: booking._id,
        bookingId: booking.bookingId || `LEGACY-${booking._id.toString().slice(-7).toUpperCase()}`,
        turfName: booking.turf.name,
        userName: booking.user?.name || "Unknown User",
        totalPrice: booking.totalPrice,
        bookingDate: booking.createdAt,
        startTime: booking.timeSlot?.startTime || "N/A",
        endTime: booking.timeSlot?.endTime || "N/A",
        duration: booking.timeSlot ? (booking.timeSlot.endTime - booking.timeSlot.startTime) / 3600000 : 0,
        paymentMethod: "Online",
        bookingType: "Online",
        sport: booking.sport || "N/A",
        customerContact: booking.user?.phone || booking.user?.email || "N/A",
        refunded: booking.refunded || false
      }));

    // Get cancelled offline bookings
    const cancelledOfflineBookings = await TimeSlot.find({ turf: { $in: turfIds }, isOffline: true, status: 'cancelled' })
      .populate("turf", "name location pricing")
      .lean();

    const formattedOffline = cancelledOfflineBookings.map(slot => ({
      id: slot._id,
      bookingId: slot.bookingId,
      turfName: slot.turf?.name,
      userName: slot.customerName || "Manual User",
      totalPrice: calculatePrice(slot.startTime, slot.endTime, slot.turf?.pricing),
      bookingDate: slot.createdAt,
      startTime: slot.startTime,
      endTime: slot.endTime,
      duration: (slot.endTime - slot.startTime) / 3600000,
      paymentMethod: "Manual",
      bookingType: "Manual",
      sport: "N/A",
      customerContact: slot.customerContact || "N/A",
      refunded: slot.refunded || false
    }));

    const allCancelledBookings = [...formattedOnline, ...formattedOffline].sort((a, b) => b.bookingDate - a.bookingDate);
    console.log("   ✅ Found", allCancelledBookings.length, "cancelled bookings");
    return res.status(200).json(allCancelledBookings);
  } catch (error) {
    console.error("❌ Error fetching cancelled bookings:", error);
    res.status(500).json({ message: "Error fetching cancelled bookings", error: error.message });
  }
};

export const cancelManualBooking = async (req, res) => {
  try {
    const ownerId = req.owner.id;
    const { bookingId } = req.params;

    // Verify the slot belongs to owner's turf
    const slot = await TimeSlot.findById(bookingId).populate("turf");
    if (!slot) {
      return res.status(404).json({ message: "Manual booking not found" });
    }

    if (!slot.isOffline) {
      return res.status(400).json({ message: "This is not a manual booking." });
    }

    if (slot.turf.owner.toString() !== ownerId) {
      return res.status(403).json({ message: "Unauthorized: Can only cancel your own bookings" });
    }

    // Mark as cancelled instead of deleting
    slot.status = 'cancelled';
    await slot.save();

    return res.status(200).json({ success: true, message: "Manual booking cancelled successfully" });
  } catch (error) {
    console.error("Error cancelling manual booking:", error);
    res.status(500).json({ message: "Error cancelling manual booking", error: error.message });
  }
};

export const updateRefundStatus = async (req, res) => {
  try {
    const ownerId = req.owner?.id || req.admin?.id;
    const isAdmin = !!req.admin?.id;
    const { bookingId, isRefunded, bookingType } = req.body;

    console.log("🔄 [REFUND UPDATE] Mode:", isAdmin ? 'Admin' : 'Owner');
    console.log("   Booking ID:", bookingId);
    console.log("   Is Refunded:", isRefunded);
    console.log("   Type:", bookingType);

    if (!bookingId) {
      return res.status(400).json({ message: "Booking ID is required" });
    }

    let booking;
    let model;

    // Determine if it's an online booking or offline slot
    if (bookingType === "Online") {
      booking = await Booking.findById(bookingId).populate("turf");
      model = "Booking";
    } else if (bookingType === "Manual") {
      booking = await TimeSlot.findById(bookingId).populate("turf");
      model = "TimeSlot";
    } else {
      return res.status(400).json({ message: "Invalid booking type" });
    }

    if (!booking) {
      return res.status(404).json({ message: `${model} not found` });
    }

    console.log("   Found", model, "with totalPrice:", booking.totalPrice);

    // Authorization: Admin can update any booking, owner can only update their own
    if (!isAdmin && booking.turf.owner.toString() !== ownerId) {
      return res.status(403).json({ message: "Unauthorized: Can only update your own bookings" });
    }

    // Update refund status and amount
    booking.refunded = isRefunded;
    
    // Set refundAmount based on refund status
    if (isRefunded) {
      booking.refundAmount = booking.totalPrice || 0;
      console.log("   ✅ Marked as refunded. refundAmount set to:", booking.refundAmount);
    } else {
      booking.refundAmount = 0;
      console.log("   ❌ Unmarked as refunded. refundAmount set to: 0");
    }

    await booking.save();

    console.log("   💾 Saved successfully");
    console.log("   Final refundAmount:", booking.refundAmount);

    return res.status(200).json({ 
      success: true, 
      message: `Booking ${isRefunded ? 'marked as' : 'unmarked as'} refunded`,
      booking: {
        refunded: booking.refunded,
        refundAmount: booking.refundAmount
      }
    });
  } catch (error) {
    console.error("❌ Error updating refund status:", error);
    res.status(500).json({ message: "Error updating refund status", error: error.message });
  }
};
