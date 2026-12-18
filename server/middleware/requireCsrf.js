import crypto from "node:crypto";
import { CSRF_COOKIE, getCookieOptions } from "../config/cookies.js";

export function issueCsrfToken(_req, res) {
  const csrfToken = crypto.randomBytes(32).toString("hex");
  res.cookie(CSRF_COOKIE, csrfToken, {
    ...getCookieOptions({ httpOnly: false, path: "/" }),
    maxAge: 60 * 60 * 1000
  });
  res.json({ success: true, csrfToken });
}

export default function requireCsrf(req, res, next) {
  const cookieToken = req.cookies?.[CSRF_COOKIE];
  const headerToken = req.get("X-CSRF-Token");
  if (!cookieToken || !headerToken) {
    return res.status(403).json({ success: false, message: "CSRF token required" });
  }

  const cookieBuffer = Buffer.from(cookieToken);
  const headerBuffer = Buffer.from(headerToken);
  if (cookieBuffer.length !== headerBuffer.length || !crypto.timingSafeEqual(cookieBuffer, headerBuffer)) {
    return res.status(403).json({ success: false, message: "Invalid CSRF token" });
  }
  next();
}
