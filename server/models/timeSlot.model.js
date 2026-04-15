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
 }, { timestamps: true });

export default mongoose.model("TimeSlot", timeSlotSchema);