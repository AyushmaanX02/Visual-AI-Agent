const { saveScreenshot } = require("../services/storageService");

/**
 * Decodes a base64 screenshot string sent in req.body and saves it
 * via the configured storage provider (local, Cloudinary, S3).
 * Attaches the resulting relative or absolute path to req.screenshotPath.
 */
async function saveBase64Screenshot(req, res, next) {
  try {
    const { screenshot } = req.body;

    if (!screenshot) {
      req.screenshotPath = null;
      return next();
    }

    const savedPath = await saveScreenshot(screenshot);
    req.screenshotPath = savedPath;
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = { saveBase64Screenshot };
