import mongoose from "mongoose";

const homeSlideSchema = new mongoose.Schema(
  {
    image: { type: String, required: true },
    publicId: { type: String, default: "" },
    title: { type: String, default: "" },
    order: { type: Number, default: 0, index: true },
    active: { type: Boolean, default: true, index: true },
    createdBy: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("HomeSlide", homeSlideSchema);
