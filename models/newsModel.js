
const { Schema, model } = require("mongoose");

const newsSchema = new Schema(
  {
    writerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    writerName: {
      type: String,
      required: true,
      trim: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
    },

    image: {
      type: String,
      default: "",
    },

    // ছবির source
    imageSource: {
      type: String,
      default: "",
      trim: true,
    },

    // ছবির নিচের caption
    imageCaption: {
      type: String,
      default: "",
      trim: true,
    },

    reporter: {
      type: String,
      default: "",
      trim: true,
    },

    location: {
      type: String,
      default: "",
      trim: true,
    },

    category: {
      type: String,
      required: true,
    },

    date: {
      type: Date,
      default: Date.now,
    },

    status: {
      type: String,
      enum: ["pending", "active", "deactive"],
      default: "pending",
    },

    // ================= FEATURED NEWS PIN =================
    isPinned: {
      type: Boolean,
      default: false,
    },

    pinnedAt: {
      type: Date,
      default: null,
    },

    count: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Featured news query optimization
newsSchema.index({ isPinned: 1, status: 1, pinnedAt: -1 });

module.exports = model("News", newsSchema);
