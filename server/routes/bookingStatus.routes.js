import { Router } from "express";
import {
  cancelBooking,
  getSummary,
  rescheduleBooking,
} from "../controllers/bookingStatus.controller.js";
import verifyBookingActorToken from "../middleware/jwt/bookingActor.middleware.js";

const bookingStatusRouter = Router();

bookingStatusRouter.get("/summary", verifyBookingActorToken, getSummary);
bookingStatusRouter.patch("/:id/cancel", verifyBookingActorToken, cancelBooking);
bookingStatusRouter.patch("/:id/reschedule", verifyBookingActorToken, rescheduleBooking);

export default bookingStatusRouter;
