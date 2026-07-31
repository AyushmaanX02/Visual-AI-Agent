require("dotenv").config();
const mongoose = require("mongoose");
const app = require("./app");

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/visual-ai-agent";

async function startServer() {
  let uri = MONGO_URI;

  if (uri === "memory" || process.env.USE_MEMORY_DB === "true") {
    try {
      const { MongoMemoryServer } = require("mongodb-memory-server");
      console.log("Starting in-memory MongoDB instance...");
      const mongoServer = await MongoMemoryServer.create();
      uri = mongoServer.getUri();
      console.log("In-memory MongoDB ready at:", uri);
    } catch (e) {
      console.warn("Failed to launch in-memory MongoDB server:", e.message);
    }
  }

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
    console.log("MongoDB connected successfully");
  } catch (err) {
    console.warn(`MongoDB connection to '${uri}' failed: ${err.message}`);
    console.log("Attempting fallback to in-memory MongoDB server...");
    try {
      const { MongoMemoryServer } = require("mongodb-memory-server");
      const mongoServer = await MongoMemoryServer.create();
      uri = mongoServer.getUri();
      await mongoose.connect(uri);
      console.log("In-memory MongoDB connected successfully at:", uri);
    } catch (memoryErr) {
      console.error("Fatal: Could not connect to MongoDB or start in-memory database:", memoryErr.message);
      process.exit(1);
    }
  }

  app.listen(PORT, () => {
    console.log(`Visual AI Agent Backend running on http://localhost:${PORT}`);
  });
}

startServer();
