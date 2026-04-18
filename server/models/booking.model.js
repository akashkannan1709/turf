import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    bookingId: { type: String, unique: true, uppercase: true, required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    turf: { type: mongoose.Schema.Types.ObjectId, ref: "Turf" },
    timeSlot: { type: mongoose.Schema.Types.ObjectId, ref: "TimeSlot" },
    sport: { type: String },
    totalPrice: { type: Number, required: true },
    qrCode: { type: String, required: true },
    payment: {
      orderId: { type: String, required: true },
      paymentId: { type: String, required: true },
    },
    status: { type: String, enum: ['active', 'cancelled'], default: 'active' },
    refunded: { type: Boolean, default: false },
    refundAmount: { type: Number, default: 0 },
    refundReason: { type: String, default: null },
  },
  { timestamps: true }
);

export default mongoose.model("Booking", bookingSchema);
