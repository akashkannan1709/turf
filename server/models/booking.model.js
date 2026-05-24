import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    bookingId: { type: String, unique: true, uppercase: true, required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    turf: { type: mongoose.Schema.Types.ObjectId, ref: "Turf" },
    timeSlot: { type: mongoose.Schema.Types.ObjectId, ref: "TimeSlot" },
    sport: { type: String, enum: ["cricket", "football", "volleyball", "event"] },
    eventName: { type: String, default: "" },
    totalPrice: { type: Number, required: true },
    qrCode: { type: String, default: "" },
    payment: {
      orderId: { type: String, default: null },
      paymentId: { type: String, default: null },
    },
    paymentStatus: {
      type: String,
      enum: ["paid", "pending", "failed"],
      default: "pending",
      index: true,
    },
    paymentMode: {
      type: String,
      enum: ["cash", "upi", "netbanking"],
      default: "cash",
    },
    status: {
      type: String,
      enum: ["active", "confirmed", "completed", "cancelled", "refunded", "rescheduled"],
      default: "confirmed",
      index: true,
    },
    isManualBooking: { type: Boolean, default: false, index: true },
    originalSlot: {
      timeSlot: { type: mongoose.Schema.Types.ObjectId, ref: "TimeSlot", default: null },
      startTime: { type: Date, default: null },
      endTime: { type: Date, default: null },
    },
    rescheduledTo: {
      timeSlot: { type: mongoose.Schema.Types.ObjectId, ref: "TimeSlot", default: null },
      startTime: { type: Date, default: null },
      endTime: { type: Date, default: null },
    },
    refunded: { type: Boolean, default: false },
    refundAmount: { type: Number, default: 0 },
    refundReason: { type: String, default: null },
  },
  { timestamps: true }
);

bookingSchema.index({ paymentStatus: 1, status: 1, isManualBooking: 1 });

export default mongoose.model("Booking", bookingSchema);
