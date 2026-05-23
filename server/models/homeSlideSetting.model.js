import mongoose from "mongoose";

const homeSlideSettingSchema = new mongoose.Schema(
  {
    key: { type: String, default: "home", unique: true, index: true },
    durationSeconds: { type: Number, default: 10, min: 3, max: 60 },
    hiddenDefaultSlideIds: { type: [String], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model("HomeSlideSetting", homeSlideSettingSchema);
