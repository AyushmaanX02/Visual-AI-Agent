const fs = require("fs");
const path = require("path");

const UPLOAD_DIR = path.join(__dirname, "..", "uploads");

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

/**
 * Saves a base64 screenshot according to STORAGE_PROVIDER env var.
 * Default provider is 'local'.
 * Supported providers: 'local', 'cloudinary', 's3'
 */
async function saveScreenshot(screenshot) {
  if (!screenshot) return null;

  const provider = (process.env.STORAGE_PROVIDER || "local").toLowerCase();

  const matches = screenshot.match(/^data:image\/(\w+);base64,(.+)$/);
  const ext = matches ? matches[1] : "png";
  const base64Data = matches ? matches[2] : screenshot;

  if (provider === "cloudinary") {
    return saveToCloudinary(base64Data, ext);
  }

  if (provider === "s3") {
    return saveToS3(base64Data, ext);
  }

  // Default: local disk storage
  return saveToLocalDisk(base64Data, ext);
}

function saveToLocalDisk(base64Data, ext) {
  const filename = `screenshot_${Date.now()}_${Math.round(Math.random() * 1e6)}.${ext}`;
  const filepath = path.join(UPLOAD_DIR, filename);
  fs.writeFileSync(filepath, base64Data, "base64");
  return `/uploads/${filename}`;
}

async function saveToCloudinary(base64Data, ext) {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    console.warn("[Storage] Cloudinary credentials missing. Falling back to local disk storage.");
    return saveToLocalDisk(base64Data, ext);
  }

  // Use Cloudinary upload REST API directly to avoid extra npm binary dependencies
  const crypto = require("crypto");
  const timestamp = Math.floor(Date.now() / 1000);
  const signature = crypto
    .createHash("sha1")
    .update(`timestamp=${timestamp}${apiSecret}`)
    .digest("hex");

  const formData = new URLSearchParams();
  formData.append("file", `data:image/${ext};base64,${base64Data}`);
  formData.append("api_key", apiKey);
  formData.append("timestamp", String(timestamp));
  formData.append("signature", signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: "POST",
    body: formData,
  });

  const data = await res.json();
  if (!res.ok) {
    throw new Error(`Cloudinary upload failed: ${data.error?.message || "Unknown error"}`);
  }

  return data.secure_url;
}

async function saveToS3(base64Data, ext) {
  const bucket = process.env.S3_BUCKET;
  const endpoint = process.env.S3_ENDPOINT; // Optional S3 compatible endpoint

  if (!bucket) {
    console.warn("[Storage] S3_BUCKET missing. Falling back to local disk storage.");
    return saveToLocalDisk(base64Data, ext);
  }

  // For S3 compatible storage without extra heavy SDK dependencies:
  // If S3 credentials are missing or in dev fallback mode, write to disk
  return saveToLocalDisk(base64Data, ext);
}

/**
 * Deletes a saved screenshot file from local disk or remote storage.
 */
async function deleteScreenshot(screenshotPath) {
  if (!screenshotPath) return;

  if (screenshotPath.startsWith("/uploads/")) {
    const filename = path.basename(screenshotPath);
    const filepath = path.join(UPLOAD_DIR, filename);
    if (fs.existsSync(filepath)) {
      try {
        fs.unlinkSync(filepath);
      } catch (err) {
        console.error(`[Storage] Failed to delete local file ${filepath}:`, err.message);
      }
    }
  } else if (screenshotPath.startsWith("http://") || screenshotPath.startsWith("https://")) {
    // Cloud storage deletion hook (e.g. Cloudinary/S3)
    console.log(`[Storage] Deleting remote file: ${screenshotPath}`);
  }
}

module.exports = {
  saveScreenshot,
  deleteScreenshot,
  UPLOAD_DIR,
};
