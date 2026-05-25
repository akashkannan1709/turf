import OneSignalPlayer from "../../models/oneSignalPlayer.model.js";
import sendNotification from "../../utils/sendNotification.js";

export const registerOneSignalPlayerId = async (req, res) => {
  try {
    const actor = req.owner || req.admin;
    const playerId = req.body?.playerId;
    const playerIdType = req.body?.playerIdType === "player" ? "player" : "subscription";

    if (!actor?.id || !actor?.role) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!["admin", "owner", "reception"].includes(actor.role)) {
      return res.status(403).json({ message: "Only admin, owner, and reception can receive notifications" });
    }

    if (!playerId || typeof playerId !== "string") {
      return res.status(400).json({ message: "OneSignal player ID is required" });
    }

    await OneSignalPlayer.findOneAndUpdate(
      { playerId },
      {
        playerId,
        playerIdType,
        actorId: String(actor.id),
        role: actor.role,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    const notificationConfigured = Boolean(process.env.ONESIGNAL_APP_ID && process.env.ONESIGNAL_REST_API_KEY);

    if (!notificationConfigured) {
      return res.status(200).json({
        success: true,
        notificationConfigured: false,
        message: "OneSignal player ID saved, but server notification keys are missing",
      });
    }

    try {
      await sendNotification(
        playerId,
        "Notifications enabled",
        "You will receive booking alerts in this app.",
        { type: "notification_test" },
        { playerIdType }
      );
    } catch (notificationError) {
      console.error(
        "OneSignal test notification failed after saving player ID:",
        notificationError.response?.data || notificationError.message
      );

      return res.status(200).json({
        success: true,
        notificationConfigured: true,
        testNotificationSent: false,
        message: "Player ID saved, but OneSignal test notification failed",
        details: notificationError.response?.data || notificationError.message,
      });
    }

    return res.status(200).json({
      success: true,
      notificationConfigured: true,
      testNotificationSent: true,
      message: "OneSignal player ID saved and test notification sent",
    });
  } catch (error) {
    console.error("Error saving OneSignal player ID:", error);
    return res.status(500).json({ message: "Error saving OneSignal player ID" });
  }
};
