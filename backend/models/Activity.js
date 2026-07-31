const mongoose = require("mongoose");

const ActivitySchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true,
      trim: true,
    },
    title: {
      type: String,
      trim: true,
      default: "",
    },
    tabId: {
      type: String,
      default: null,
    },
    screenshotPath: {
      type: String,
      default: null,
    },
    timestamp: {
      type: Date,
      required: true,
      default: Date.now,
    },
    aiSummary: {
      type: String,
      default: null,
    },
    aiConfidence: {
      type: Number,
      default: null,
    },
  },
  {
    timestamps: { createdAt: "createdAt", updatedAt: false },
  }
);

// Indexes to support FR-13 (search by website) and FR-14 (filter by date)
ActivitySchema.index({ url: 1 });
ActivitySchema.index({ timestamp: -1 });

module.exports = mongoose.model("Activity", ActivitySchema);
