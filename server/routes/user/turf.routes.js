import { Router } from "express";
import {
  getAllTurfs,
  getTurfById,
  getTimeSlotByTurfId,
  getHomeSlides,
} from "../../controllers/user/turf.controller.js";

const turfRouter = Router();

// get all turfs
turfRouter.get("/all", getAllTurfs);
turfRouter.get("/home-slides", getHomeSlides);
// get single turf by id
turfRouter.get("/details/:id", getTurfById);
// get time slots by turf id pass with query
turfRouter.get("/timeSlot", getTimeSlotByTurfId);
// update time slots by turf id pass with query



export default turfRouter;
