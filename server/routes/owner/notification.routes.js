import { Router } from "express";
import verifyOwnerToken from "../../middleware/jwt/owner.middleware.js";
import { registerOneSignalPlayerId } from "../../controllers/owner/notification.controller.js";

const notificationRouter = Router();

notificationRouter.post("/player-id", verifyOwnerToken, registerOneSignalPlayerId);

export default notificationRouter;
