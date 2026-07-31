/**
 * Middleware for validating and sanitizing POST /api/activity payload.
 */
function validateActivityInput(req, res, next) {
  const { url, title, screenshot, timestamp } = req.body;

  // 1. URL validation
  if (!url || typeof url !== "string" || !url.trim()) {
    return res.status(400).json({
      success: false,
      error: "Validation error: 'url' field is required and must be a non-empty string.",
    });
  }

  const trimmedUrl = url.trim();
  if (trimmedUrl.length > 2048) {
    return res.status(400).json({
      success: false,
      error: "Validation error: 'url' exceeds maximum allowed length of 2048 characters.",
    });
  }

  // Basic URL scheme check
  if (!/^https?:\/\//i.test(trimmedUrl) && !/^chrome-extension:\/\//i.test(trimmedUrl)) {
    return res.status(400).json({
      success: false,
      error: "Validation error: 'url' must start with http://, https://, or valid extension protocol.",
    });
  }

  // 2. Title sanitization / length check
  if (title && typeof title === "string") {
    req.body.title = title.trim().substring(0, 500);
  } else {
    req.body.title = "";
  }

  // 3. Screenshot base64 validation & size cap
  if (screenshot) {
    if (typeof screenshot !== "string") {
      return res.status(400).json({
        success: false,
        error: "Validation error: 'screenshot' must be a base64 string.",
      });
    }

    // ~27MB base64 string limit corresponds to ~20MB image size limit
    if (screenshot.length > 27 * 1024 * 1024) {
      return res.status(400).json({
        success: false,
        error: "Validation error: Screenshot size exceeds maximum limit of 20MB.",
      });
    }
  }

  // 4. Timestamp validation
  if (timestamp) {
    const parsedDate = Date.parse(timestamp);
    if (isNaN(parsedDate)) {
      return res.status(400).json({
        success: false,
        error: "Validation error: 'timestamp' must be a valid date string or timestamp.",
      });
    }
  }

  req.body.url = trimmedUrl;
  next();
}

module.exports = { validateActivityInput };
