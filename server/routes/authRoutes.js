import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import rateLimit from "express-rate-limit";
import Admin from "../models/Admin.js";
import requireAdmin from "../middleware/requireAdmin.js";
import requireCsrf, { issueCsrfToken } from "../middleware/requireCsrf.js";
import { ADMIN_COOKIE, CSRF_COOKIE, getCookieOptions } from "../config/cookies.js";

const router = Router();
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many login attempts. Try again later." }
});

router.get("/csrf", issueCsrfToken);

router.post("/login", loginLimiter, requireCsrf, async (req, res, next) => {
  try {
    const { email, password } = req.body || {};
    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" });
    }
    const admin = await Admin.findOne({ email: email.trim().toLowerCase() });
    if (!admin || !(await bcrypt.compare(password, admin.password))) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }
    const token = jwt.sign(
      { id: admin._id, role: admin.role, name: admin.name, email: admin.email },
      process.env.JWT_SECRET,
      {
        algorithm: "HS256",
        expiresIn: "1h",
        issuer: "hersupport-api",
        audience: "hersupport-client"
      }
    );
    res.cookie(ADMIN_COOKIE, token, {
      ...getCookieOptions({ httpOnly: true, path: "/api" }),
      maxAge: 60 * 60 * 1000
    });
    res.json({ success: true, admin: { name: admin.name, email: admin.email } });
  } catch (error) { next(error); }
});

router.get("/me", requireAdmin, (req, res) => {
  res.json({ success: true, admin: { name: req.admin.name, email: req.admin.email } });
});

router.post("/logout", requireCsrf, (_req, res) => {
  res.clearCookie(ADMIN_COOKIE, getCookieOptions({ httpOnly: true, path: "/api" }));
  res.clearCookie(CSRF_COOKIE, getCookieOptions({ httpOnly: false, path: "/" }));
  res.json({ success: true, message: "Logged out" });
});

export default router;
