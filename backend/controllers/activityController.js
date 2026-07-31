const Activity = require("../models/Activity");
const { analyzeScreenshot } = require("./aiService");
const { deleteScreenshot } = require("../services/storageService");

// POST /api/activity  (FR-7, FR-8, FR-9, FR-16, FR-17)
async function createActivity(req, res, next) {
  try {
    const { url, title, timestamp, tabId } = req.body;

    if (!url) {
      return res.status(400).json({ success: false, error: "url is required" });
    }

    const activity = await Activity.create({
      url,
      title,
      tabId,
      timestamp: timestamp ? new Date(timestamp) : new Date(),
      screenshotPath: req.screenshotPath || null,
    });

    // Fire AI analysis async so upload response stays fast (<300ms target, FR-16 target <5s separately)
    if (activity.screenshotPath) {
      analyzeScreenshot(activity.screenshotPath, { url })
        .then(async ({ summary, confidence }) => {
          if (summary) {
            activity.aiSummary = summary;
            activity.aiConfidence = confidence;
            await activity.save();
          }
        })
        .catch((err) => console.error("AI analysis error:", err.message));
    }

    res.status(201).json({ success: true, activityId: activity._id });
  } catch (err) {
    next(err);
  }
}

// GET /api/activity  (FR-11, FR-13, FR-14)
async function getActivities(req, res, next) {
  try {
    const { search, startDate, endDate, page = 1, limit = 20 } = req.query;

    const query = {};

    if (search) {
      query.$or = [
        { url: { $regex: search, $options: "i" } },
        { title: { $regex: search, $options: "i" } },
      ];
    }

    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        if (typeof endDate === "string" && endDate.length <= 10) {
          end.setHours(23, 59, 59, 999);
        }
        query.timestamp.$lte = end;
      }
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [activities, total] = await Promise.all([
      Activity.find(query)
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Activity.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: activities,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        totalPages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/activity/:id
async function getActivityById(req, res, next) {
  try {
    const activity = await Activity.findById(req.params.id);
    if (!activity) {
      return res.status(404).json({ success: false, error: "Activity not found" });
    }
    res.json({ success: true, data: activity });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/activity/:id  (FR-15)
async function deleteActivity(req, res, next) {
  try {
    const activity = await Activity.findByIdAndDelete(req.params.id);
    if (!activity) {
      return res.status(404).json({ success: false, error: "Activity not found" });
    }

    // Delete associated screenshot file from local disk or cloud storage
    if (activity.screenshotPath) {
      await deleteScreenshot(activity.screenshotPath);
    }

    res.json({ success: true, message: "Activity deleted" });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createActivity,
  getActivities,
  getActivityById,
  deleteActivity,
};
