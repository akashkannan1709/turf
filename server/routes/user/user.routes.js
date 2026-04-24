import { Router } from "express";
import authRouter from "./auth.routes.js"
import turfRouter from "./turf.routes.js"
import bookingRouter from "./booking.routes.js"
import {
  getUserProfile,
  updateUserProfile,
} from "../../controllers/user/auth.controller.js";
import verifyUserToken from "../../middleware/jwt/user.middleware.js";


const userRouter = Router();

userRouter.use("/auth", authRouter);
userRouter.use("/turf", turfRouter);
userRouter.use("/bookings", bookingRouter);
userRouter.get("/getprofile", verifyUserToken, getUserProfile);
userRouter.post("/update-profile", verifyUserToken, updateUserProfile);

export default userRouter;
