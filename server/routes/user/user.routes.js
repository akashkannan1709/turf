import { Router } from "express";
import authRouter from "./auth.routes.js"
import turfRouter from "./turf.routes.js"
import bookingRouter from "./booking.routes.js"
import {
  getProfile,
  updateProfile,
} from "../../controllers/user/auth.controller.js";
import verifyUserToken from "../../middleware/jwt/user.middleware.js";


const userRouter = Router();

userRouter.use("/auth", authRouter);
userRouter.use("/turf", turfRouter);
userRouter.use("/bookings", bookingRouter);
userRouter.get("/getprofile", verifyUserToken, getProfile);
userRouter.post("/update-profile", verifyUserToken, updateProfile);

export default userRouter;
