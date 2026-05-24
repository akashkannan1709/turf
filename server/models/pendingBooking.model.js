import mongoose from "mongoose";

const pendingBookingSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    turf: { type: mongoose.Schema.Types.ObjectId, ref: "Turf", required: true },
    startTime: { type: Date, required: true },
    endTime: { type: Date, required: true },
    selectedTurfDate: { type: String, required: true },
    sport: { type: String, enum: ["cricket", "football", "volleyball", "event"], default: "cricket" },
    eventName: { type: String, default: "" },
    totalPrice: { type: Number, required: true },
  },
  { timestamps: true }
);

pendingBookingSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 2 });

export default mongoose.model("PendingBooking", pendingBookingSchema);
