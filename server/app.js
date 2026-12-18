import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import authRoutes from "./routes/authRoutes.js";
import resourceRoutes from "./routes/resourceRoutes.js";

export function createApp() {
  const app = express();
  const configuredOrigins = [process.env.CLIENT_URLS, process.env.CLIENT_URL]
    .filter(Boolean)
    .join(",");
  const defaultOrigins = process.env.NODE_ENV === "production"
    ? []
    : ["http://localhost:5173", "http://127.0.0.1:5173"];
  const allowedOrigins = new Set(
    [...defaultOrigins, ...configuredOrigins.split(",")]
      .filter(Boolean)
      .map((origin) => origin.trim())
      .filter(Boolean)
  );

  if (process.env.NODE_ENV === "production" && !process.env.CLIENT_URLS && !process.env.CLIENT_URL) {
    throw new Error("Set CLIENT_URL or CLIENT_URLS before starting in production");
  }

  app.use(helmet());
  app.use(cors({
    origin(origin, callback) {
      callback(null, !origin || allowedOrigins.has(origin));
    },
    credentials: true
  }));
  app.use(express.json({ limit: "10kb" }));
  app.use(cookieParser());

  app.get("/api/health", (_req, res) => {
    res.json({
      success: true,
      message: "Women Support Portal API is running",
      database: mongoose.connection.readyState === 1 ? "connected" : "disconnected"
    });
  });
  app.use("/api/auth", authRoutes);
  app.use("/api/resources", resourceRoutes);

  app.use((_req, res) => {
    res.status(404).json({ success: false, message: "Route not found" });
  });

  app.use((err, _req, res, _next) => {
    if (err.type === "entity.too.large") {
      return res.status(413).json({ success: false, message: "Request body is too large" });
    }
    if (err instanceof SyntaxError && Object.prototype.hasOwnProperty.call(err, "body")) {
      return res.status(400).json({ success: false, message: "Request body must be valid JSON" });
    }
    if (err.name === "ValidationError") {
      return res.status(400).json({ success: false, message: err.message });
    }
    if (err.name === "CastError") {
      return res.status(400).json({ success: false, message: "Invalid resource identifier" });
    }
    if (err.code === 11000) {
      return res.status(409).json({ success: false, message: "A resource with these details already exists" });
    }
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  });

  return app;
}
