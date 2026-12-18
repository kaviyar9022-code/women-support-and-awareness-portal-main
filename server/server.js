import dotenv from "dotenv";
import mongoose from "mongoose";
import { createApp } from "./app.js";

dotenv.config();
const app = createApp();
const PORT = process.env.PORT || 5000;
const jwtSecret = process.env.JWT_SECRET;

if (!process.env.MONGO_URI) {
  console.error("MongoDB connection failed: MONGO_URI is not configured");
  process.exit(1);
}
if (!jwtSecret || jwtSecret.length < 32 || jwtSecret.includes("replace_this")) {
  console.error("Authentication configuration failed: set a strong JWT_SECRET of at least 32 characters");
  process.exit(1);
}

try {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("MongoDB connected");
  app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
} catch (error) {
  console.error("MongoDB connection failed:", error.message);
  process.exit(1);
}
