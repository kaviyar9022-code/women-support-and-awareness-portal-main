import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import Admin from "../models/Admin.js";

dotenv.config();

async function resetAdminPassword() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!process.env.MONGO_URI) throw new Error("Set MONGO_URI in server/.env");
  if (!email || !password) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in server/.env");
  if (password.length < 12) throw new Error("ADMIN_PASSWORD must be at least 12 characters");

  try {
    await mongoose.connect(process.env.MONGO_URI);
    const admin = await Admin.findOne({ email });
    if (!admin) throw new Error("No existing admin matches ADMIN_EMAIL; no account was changed");

    admin.password = await bcrypt.hash(password, 12);
    await admin.save();
    console.log("Password updated for the existing admin account.");
  } finally {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  }
}

resetAdminPassword().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
