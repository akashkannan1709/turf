import OneSignalPlayer from "../../models/oneSignalPlayer.model.js";

export const registerOneSignalPlayerId = async (req, res) => {
  try {
    const actor = req.owner || req.admin;
    const playerId = req.body?.playerId;

    if (!actor?.id || !actor?.role) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    if (!["admin", "owner"].includes(actor.role)) {
      return res.status(403).json({ message: "Only admin and owner can receive notifications" });
    }

    if (!playerId || typeof playerId !== "string") {
      return res.status(400).json({ message: "OneSignal player ID is required" });
    }

    await OneSignalPlayer.findOneAndUpdate(
      { playerId },
      {
        playerId,
        actorId: String(actor.id),
        role: actor.role,
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return res.status(200).json({ success: true, message: "OneSignal player ID saved" });
  } catch (error) {
    console.error("Error saving OneSignal player ID:", error);
    return res.status(500).json({ message: "Error saving OneSignal player ID" });
  }
};
