const { test, before, after, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const path = require("path");
const fs = require("fs");

const app = require("../app");
const Activity = require("../models/Activity");
const { UPLOAD_DIR } = require("../services/storageService");

let mongoServer;

before(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
});

after(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

beforeEach(async () => {
  await Activity.deleteMany({});
});

test("GET /health should return status ok", async () => {
  const res = await request(app).get("/health");
  assert.equal(res.status, 200);
  assert.equal(res.body.status, "ok");
});

test("POST /api/activity - validation errors", async () => {
  // Missing URL
  const res1 = await request(app).post("/api/activity").send({});
  assert.equal(res1.status, 400);
  assert.equal(res1.body.success, false);

  // Invalid URL scheme
  const res2 = await request(app).post("/api/activity").send({ url: "ftp://invalid-url.com" });
  assert.equal(res2.status, 400);
  assert.equal(res2.body.success, false);
});

test("POST /api/activity - successful creation with base64 screenshot", async () => {
  const sampleBase64 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

  const payload = {
    url: "https://github.com/ayushmaankapoor",
    title: "GitHub Profile",
    tabId: "101",
    timestamp: new Date().toISOString(),
    screenshot: sampleBase64,
  };

  const res = await request(app).post("/api/activity").send(payload);
  assert.equal(res.status, 201);
  assert.equal(res.body.success, true);
  assert.ok(res.body.activityId);

  // Verify in MongoDB
  const doc = await Activity.findById(res.body.activityId);
  assert.ok(doc);
  assert.equal(doc.url, payload.url);
  assert.equal(doc.title, payload.title);
  assert.ok(doc.screenshotPath.startsWith("/uploads/"));

  // Verify screenshot file exists on disk
  const filename = path.basename(doc.screenshotPath);
  const filepath = path.join(UPLOAD_DIR, filename);
  assert.ok(fs.existsSync(filepath), "Screenshot file should exist on disk");
});

test("GET /api/activity - pagination, search, and date filter", async () => {
  await Activity.create([
    { url: "https://google.com", title: "Google Search", timestamp: new Date("2026-07-01") },
    { url: "https://github.com", title: "GitHub Repo", timestamp: new Date("2026-07-15") },
    { url: "https://stackoverflow.com", title: "Stack Overflow", timestamp: new Date("2026-07-30") },
  ]);

  // List all
  const res1 = await request(app).get("/api/activity");
  assert.equal(res1.status, 200);
  assert.equal(res1.body.success, true);
  assert.equal(res1.body.data.length, 3);
  assert.equal(res1.body.pagination.total, 3);

  // Search filter
  const res2 = await request(app).get("/api/activity?search=github");
  assert.equal(res2.status, 200);
  assert.equal(res2.body.data.length, 1);
  assert.equal(res2.body.data[0].title, "GitHub Repo");

  // Date filter
  const res3 = await request(app).get("/api/activity?startDate=2026-07-10&endDate=2026-07-20");
  assert.equal(res3.status, 200);
  assert.equal(res3.body.data.length, 1);
  assert.equal(res3.body.data[0].title, "GitHub Repo");
});

test("GET /api/activity/:id - get single activity and 404 handler", async () => {
  const doc = await Activity.create({
    url: "https://news.ycombinator.com",
    title: "Hacker News",
  });

  const res1 = await request(app).get(`/api/activity/${doc._id}`);
  assert.equal(res1.status, 200);
  assert.equal(res1.body.data.title, "Hacker News");

  const nonExistentId = new mongoose.Types.ObjectId();
  const res2 = await request(app).get(`/api/activity/${nonExistentId}`);
  assert.equal(res2.status, 404);
  assert.equal(res2.body.success, false);
});

test("DELETE /api/activity/:id - removes document and screenshot file", async () => {
  const sampleBase64 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

  const createRes = await request(app).post("/api/activity").send({
    url: "https://example.com",
    title: "Example Domain",
    screenshot: sampleBase64,
  });

  const activityId = createRes.body.activityId;
  const doc = await Activity.findById(activityId);
  const screenshotPath = doc.screenshotPath;
  const filepath = path.join(UPLOAD_DIR, path.basename(screenshotPath));
  assert.ok(fs.existsSync(filepath));

  // Delete activity
  const deleteRes = await request(app).delete(`/api/activity/${activityId}`);
  assert.equal(deleteRes.status, 200);
  assert.equal(deleteRes.body.success, true);

  // Document should no longer exist
  const deletedDoc = await Activity.findById(activityId);
  assert.equal(deletedDoc, null);

  // Screenshot file should be removed from disk
  assert.equal(fs.existsSync(filepath), false, "Screenshot file should be deleted from disk");
});
