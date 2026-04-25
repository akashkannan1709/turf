import express from "express";
import {
  getOwnerBookings,
  createManualBooking,
  getManualBookings,
  deleteOwnerBooking,
  cancelManualBooking,
  getCancelledBookings,
  updateRefundStatus,
  rescheduleBooking,
  updateManualBookingPayment,
} from "../../controllers/owner/booking.controller.js";
import verifyOwnerToken from "../../middleware/jwt/owner.middleware.js";

const bookingsRouter = express.Router();
bookingsRouter.get("/cancelled/all", verifyOwnerToken, getCancelledBookings);
bookingsRouter.post("/refund/update", verifyOwnerToken, updateRefundStatus);
bookingsRouter.patch("/reschedule", verifyOwnerToken, rescheduleBooking);
bookingsRouter.get("/", verifyOwnerToken, getOwnerBookings);

// Manual booking routes
bookingsRouter.get("/manual", verifyOwnerToken, getManualBookings);
bookingsRouter.post("/manual", verifyOwnerToken, createManualBooking);
bookingsRouter.patch("/manual/:bookingId/payment", verifyOwnerToken, updateManualBookingPayment);
bookingsRouter.delete("/manual/:bookingId", verifyOwnerToken, cancelManualBooking);

// Online booking routes
bookingsRouter.delete("/:bookingId", verifyOwnerToken, deleteOwnerBooking);

export default bookingsRouter;
