import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import Admin from "../models/Admin.js";

dotenv.config();

async function createAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const email = process.env.ADMIN_EMAIL?.toLowerCase();
    const password = process.env.ADMIN_PASSWORD;
    const name = process.env.ADMIN_NAME || "Portal Admin";
    if (!email || !password) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in server/.env");
    const existing = await Admin.findOne({ email });
    if (existing) {
      console.log("Admin already exists:", email);
    } else {
      const hashedPassword = await bcrypt.hash(password, 12);
      await Admin.create({ name, email, password: hashedPassword });
      console.log("Admin created:", email);
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}
createAdmin();
