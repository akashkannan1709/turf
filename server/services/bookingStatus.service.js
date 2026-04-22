import Booking from "../models/booking.model.js";
import TimeSlot from "../models/timeSlot.model.js";

const ACTIVE_BOOKING_STATUSES = ["active", "confirmed", "rescheduled"];

export const cancelBookingById = async ({ bookingId, actor, refundAmount } = {}) => {
  const booking = await Booking.findById(bookingId).populate("turf").populate("timeSlot");

  if (!booking) {
    const error = new Error("Booking not found");
    error.statusCode = 404;
    throw error;
  }

  if (actor?.role === "user" && booking.user?.toString() !== actor.id) {
    const error = new Error("Unauthorized");
    error.statusCode = 403;
    throw error;
  }

  if (actor?.role === "owner" && booking.turf?.owner?.toString() !== actor.id) {
    const error = new Error("Unauthorized: Can only cancel your own bookings");
    error.statusCode = 403;
    throw error;
  }

  if (booking.status === "cancelled") {
    const error = new Error("Booking is already cancelled");
    error.statusCode = 400;
    throw error;
  }

  // Mark the booking cancelled and keep refund decisions separate.
  booking.status = "cancelled";
  if (refundAmount !== undefined) {
    booking.refundAmount = Math.max(Number(refundAmount) || 0, 0);
  } else {
    booking.refundAmount = Number.isFinite(Number(booking.refundAmount))
      ? Number(booking.refundAmount)
      : 0;
  }
  await booking.save();

  // Free the slot without deleting booking history.
  if (booking.timeSlot?._id) {
    await TimeSlot.findByIdAndUpdate(booking.timeSlot._id, {
      status: "cancelled",
      isBooked: false,
    });
  }

  return booking;
};

export const rescheduleBookingById = async ({
  bookingId,
  selectedTurfDate,
  startTime,
  endTime,
  actor,
} = {}) => {
  const nextStartTime = new Date(`${selectedTurfDate}T${startTime}:00+05:30`);
  const nextEndTime = new Date(`${selectedTurfDate}T${endTime}:00+05:30`);

  if (
    !bookingId ||
    !selectedTurfDate ||
    !startTime ||
    !endTime ||
    isNaN(nextStartTime.getTime()) ||
    isNaN(nextEndTime.getTime()) ||
    nextEndTime <= nextStartTime
  ) {
    const error = new Error("Booking ID, date and a valid time range are required");
    error.statusCode = 400;
    throw error;
  }

  const booking = await Booking.findById(bookingId).populate("turf").populate("timeSlot");

  if (!booking) {
    const error = new Error("Booking not found");
    error.statusCode = 404;
    throw error;
  }

  if (!booking.timeSlot) {
    const error = new Error("Booking slot not found");
    error.statusCode = 400;
    throw error;
  }

  if (booking.status === "refunded" || booking.refunded) {
    const error = new Error("Refunded booking cannot be rescheduled");
    error.statusCode = 400;
    throw error;
  }

  if (actor?.role === "user" && booking.user?.toString() !== actor.id) {
    const error = new Error("Unauthorized");
    error.statusCode = 403;
    throw error;
  }

  if (actor?.role === "owner" && booking.turf?.owner?.toString() !== actor.id) {
    const error = new Error("Unauthorized: Can only reschedule your own bookings");
    error.statusCode = 403;
    throw error;
  }

  const conflictSlot = await TimeSlot.findOne({
    turf: booking.turf._id,
    status: "active",
    isBooked: { $ne: false },
    _id: { $ne: booking.timeSlot._id },
    $or: [{ startTime: { $lt: nextEndTime }, endTime: { $gt: nextStartTime } }],
  });

  if (conflictSlot) {
    const error = new Error("Slot conflicts with an existing booking");
    error.statusCode = 409;
    throw error;
  }

  const previousSlot = {
    timeSlot: booking.timeSlot._id,
    startTime: booking.timeSlot.startTime,
    endTime: booking.timeSlot.endTime,
  };

  // Move the existing slot so no duplicate booking or revenue row is created.
  booking.timeSlot.startTime = nextStartTime;
  booking.timeSlot.endTime = nextEndTime;
  booking.timeSlot.status = "active";
  booking.timeSlot.isBooked = true;
  await booking.timeSlot.save();

  booking.status = "rescheduled";
  booking.originalSlot = previousSlot;
  booking.rescheduledTo = {
    timeSlot: booking.timeSlot._id,
    startTime: nextStartTime,
    endTime: nextEndTime,
  };
  await booking.save();

  return booking;
};

export const completeExpiredBookings = async (now = new Date()) => {
  await Booking.aggregate([
    { $match: { status: { $in: ACTIVE_BOOKING_STATUSES } } },
    {
      $lookup: {
        from: "timeslots",
        localField: "timeSlot",
        foreignField: "_id",
        as: "slot",
      },
    },
    { $unwind: "$slot" },
    { $match: { "slot.endTime": { $lt: now } } },
    { $set: { status: "completed", updatedAt: now } },
    { $project: { slot: 0 } },
    {
      $merge: {
        into: "bookings",
        on: "_id",
        whenMatched: "merge",
        whenNotMatched: "discard",
      },
    },
  ]);

  await TimeSlot.updateMany(
    { status: "active", endTime: { $lt: now } },
    { $set: { status: "completed", isBooked: true } }
  );
};
