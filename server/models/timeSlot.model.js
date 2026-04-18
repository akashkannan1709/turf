import mongoose from "mongoose";

const timeSlotSchema = new mongoose.Schema({
    turf:{ type:mongoose.Schema.Types.ObjectId, ref:'Turf'},
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    startTime: {type:Date, required:true},
    endTime: {type:Date, required:true},
    isOffline: { type: Boolean, default: false },
    bookingId: { type: String, unique: true, sparse: true, uppercase: true },
    status: { type: String, enum: ['active', 'cancelled'], default: 'active' },
    customerName: { type: String, default: "" },
    customerContact: { type: String, default: "" },
    refunded: { type: Boolean, default: false },
    refundAmount: { type: Number, default: 0 },
    totalPrice: { type: Number, default: 0 },
 }, { timestamps: true });

timeSlotSchema.index(
  { turf: 1, startTime: 1, endTime: 1 },
  {
    unique: true,
    partialFilterExpression: { status: "active" },
  }
);

export default mongoose.model("TimeSlot", timeSlotSchema);
