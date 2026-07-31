require("dotenv").config();

const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const path = require("path");

const activityRoutes = require("./routes/activityRoutes");
const errorHandler = require("./middleware/errorHandler");

const app = express();

// Disable caching for API responses
app.disable("etag");

// Middleware — allow all origins so Chrome extension can POST screenshots
app.use(cors({
  origin: true, // reflect the request origin, allows chrome-extension://*
  credentials: true,
}));
app.use(express.json({ limit: "20mb" })); // large limit for base64 screenshots from extension
app.use(morgan("dev"));

app.use((req, res, next) => {
  res.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
  next();
});

// Serve stored screenshots (FR-8, FR-12)
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Health check
app.get("/health", (req, res) => res.json({ status: "ok" }));

// Routes
app.use("/api/activity", activityRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, error: "Route not found" });
});

// Error handler (must be last)
app.use(errorHandler);

module.exports = app;
