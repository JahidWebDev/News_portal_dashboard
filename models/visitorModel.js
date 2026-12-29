
const mongoose = require("mongoose");

// Daily visitor statistics
const dailyActivitySchema = new mongoose.Schema(
  {
    date: {
      type: String,
      required: true,
    },

    visits: {
      type: Number,
      default: 0,
    },

    pageViews: {
      type: Number,
      default: 0,
    },
  },
  { _id: false }
);

// Main visitor schema
const visitorSchema = new mongoose.Schema(
  {
    visitorId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },

    firstSeen: {
      type: Date,
      default: Date.now,
    },

    lastSeen: {
      type: Date,
      default: Date.now,
    },

    totalVisits: {
      type: Number,
      default: 1,
    },

    totalPageViews: {
      type: Number,
      default: 1,
    },

    // Current page visited
    currentPage: {
      type: String,
      default: "/",
    },

    // Daily visitor activity
    dailyActivity: {
      type: [dailyActivitySchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

// Database indexes
visitorSchema.index({ lastSeen: -1 });

// Export model
const visitorModel = mongoose.model("Visitor", visitorSchema);

module.exports = visitorModel;
