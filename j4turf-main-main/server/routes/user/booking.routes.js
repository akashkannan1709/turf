import { Router } from "express";
import {
  verifyPayment,
  createOrder,
  getBookings,
  cancelBooking,
} from "../../controllers/user/booking.controller.js";
import verifyUserToken from "../../middleware/jwt/user.middleware.js";

const bookingRouter = Router();

bookingRouter.post("/create-order", verifyUserToken, createOrder);
bookingRouter.post("/verify-payment", verifyUserToken, verifyPayment);
bookingRouter.get("/get-bookings", verifyUserToken, getBookings);
bookingRouter.post("/:bookingId/cancel", verifyUserToken, cancelBooking);

export default bookingRouter;
