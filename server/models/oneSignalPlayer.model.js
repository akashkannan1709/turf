import mongoose from "mongoose";

const oneSignalPlayerSchema = new mongoose.Schema(
  {
    playerId: { type: String, required: true, unique: true },
    playerIdType: {
      type: String,
      enum: ["subscription", "player"],
      default: "subscription",
    },
    actorId: { type: String, required: true, index: true },
    role: { type: String, enum: ["admin", "owner", "reception"], required: true, index: true },
  },
  { timestamps: true }
);

export default mongoose.model("OneSignalPlayer", oneSignalPlayerSchema);
