const express = require("express");
const router = express.Router();

const {
  createActivity,
  getActivities,
  getActivityById,
  deleteActivity,
} = require("../controllers/activityController");
const { saveBase64Screenshot } = require("../middleware/upload");
const { validateActivityInput } = require("../middleware/validator");

// POST /api/activity
router.post("/", validateActivityInput, saveBase64Screenshot, createActivity);

// GET /api/activity
router.get("/", getActivities);

// GET /api/activity/:id
router.get("/:id", getActivityById);

// DELETE /api/activity/:id
router.delete("/:id", deleteActivity);

module.exports = router;
