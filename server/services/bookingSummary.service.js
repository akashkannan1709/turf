import Booking from "../models/booking.model.js";
import TimeSlot from "../models/timeSlot.model.js";

const ACTIVE_BOOKING_STATUSES = ["confirmed", "rescheduled"];
const CANCELLED_BOOKING_STATUSES = ["cancelled", "refunded"];

export const getBookingSummary = async () => {
  const [bookingSummary] = await Booking.aggregate([
    {
      $group: {
        _id: null,
        totalBookings: { $sum: 1 },
        activeBookings: {
          $sum: {
            $cond: [{ $in: ["$status", ACTIVE_BOOKING_STATUSES] }, 1, 0],
          },
        },
        cancelledBookings: {
          $sum: {
            $cond: [{ $in: ["$status", CANCELLED_BOOKING_STATUSES] }, 1, 0],
          },
        },
      },
    },
    { $project: { _id: 0, totalBookings: 1, activeBookings: 1, cancelledBookings: 1 } },
  ]);

  // Include legacy manual slots that do not have a Booking document yet.
  const [legacyManualSummary] = await TimeSlot.aggregate([
    { $match: { isOffline: true } },
    {
      $lookup: {
        from: "bookings",
        localField: "_id",
        foreignField: "timeSlot",
        as: "booking",
      },
    },
    { $match: { booking: { $size: 0 } } },
    {
      $group: {
        _id: null,
        totalBookings: { $sum: 1 },
        activeBookings: {
          $sum: { $cond: [{ $eq: ["$status", "active"] }, 1, 0] },
        },
        cancelledBookings: {
          $sum: { $cond: [{ $eq: ["$status", "cancelled"] }, 1, 0] },
        },
      },
    },
    { $project: { _id: 0, totalBookings: 1, activeBookings: 1, cancelledBookings: 1 } },
  ]);

  return {
    totalBookings:
      (bookingSummary?.totalBookings || 0) + (legacyManualSummary?.totalBookings || 0),
    activeBookings:
      (bookingSummary?.activeBookings || 0) + (legacyManualSummary?.activeBookings || 0),
    cancelledBookings:
      (bookingSummary?.cancelledBookings || 0) + (legacyManualSummary?.cancelledBookings || 0),
  };
};
