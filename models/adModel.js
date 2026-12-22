const { Schema, model } = require("mongoose");

const adSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    position: {
      type: String,
      required: true,
     enum: ["sidebar", "banner", "economy", "category"],
    },
    link: { type: String, default: "", trim: true },
    image: { type: String, required: true },
  },
  { timestamps: true },
);

module.exports = model("ads", adSchema);