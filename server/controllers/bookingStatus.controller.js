import {
  cancelBookingById,
  rescheduleBookingById,
} from "../services/bookingStatus.service.js";
import { getBookingSummary } from "../services/bookingSummary.service.js";

const getActor = (req) => {
  if (req.admin?.id) return { id: req.admin.id, role: "admin" };
  if (req.owner?.id) return { id: req.owner.id, role: "owner" };
  if (req.user?.user || req.user?.id) return { id: req.user.user || req.user.id, role: "user" };
  return null;
};

export const cancelBooking = async (req, res) => {
  try {
    const booking = await cancelBookingById({
      bookingId: req.params.id,
      actor: getActor(req),
      refundAmount: req.body.refundAmount,
    });

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      booking,
    });
  } catch (error) {
    return res
      .status(error.statusCode || 500)
      .json({ success: false, message: error.message || "Error cancelling booking" });
  }
};

export const getSummary = async (req, res) => {
  try {
    const summary = await getBookingSummary();
    return res.status(200).json(summary);
  } catch (error) {
    return res.status(500).json({ message: "Error fetching booking summary" });
  }
};

export const rescheduleBooking = async (req, res) => {
  try {
    const booking = await rescheduleBookingById({
      bookingId: req.params.id,
      selectedTurfDate: req.body.selectedTurfDate,
      startTime: req.body.startTime,
      endTime: req.body.endTime,
      actor: getActor(req),
    });

    return res.status(200).json({
      success: true,
      message: "Booking rescheduled successfully",
      booking,
    });
  } catch (error) {
    return res
      .status(error.statusCode || 500)
      .json({ success: false, message: error.message || "Error rescheduling booking" });
  }
};
