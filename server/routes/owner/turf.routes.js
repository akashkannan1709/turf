import { Router } from "express";
 import {
  turfRegister,
  getTurfByOwner,
  editTurfById,
  getHomeSlidesForOwner,
  addHomeSlide,
  deleteHomeSlide,
  updateHomeSlideSettings,
} from "../../controllers/owner/turf.controller.js";
import upload from "../../middleware/uploads/upload.middleware.js";
import verifyOwnerToken from "../../middleware/jwt/owner.middleware.js";

const turfRouter = Router();

turfRouter.post(
  "/register",
  verifyOwnerToken,
  upload.single("image"),
  
  turfRegister
);

turfRouter.get("/all", verifyOwnerToken, getTurfByOwner);
turfRouter.get("/home-slides", verifyOwnerToken, getHomeSlidesForOwner);
turfRouter.put("/home-slides/settings", verifyOwnerToken, updateHomeSlideSettings);
turfRouter.post("/home-slides", verifyOwnerToken, upload.single("image"), addHomeSlide);
turfRouter.delete("/home-slides/:slideId", verifyOwnerToken, deleteHomeSlide);
turfRouter.put("/:id", verifyOwnerToken, upload.single("image"), editTurfById);


export default turfRouter;
