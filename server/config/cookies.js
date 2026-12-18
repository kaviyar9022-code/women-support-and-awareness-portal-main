export const ADMIN_COOKIE = "adminToken";
export const CSRF_COOKIE = "csrfToken";

export function getCookieOptions({ httpOnly, path }) {
  const sameSite = (process.env.COOKIE_SAME_SITE || "lax").toLowerCase();
  if (!["lax", "strict", "none"].includes(sameSite)) {
    throw new Error("COOKIE_SAME_SITE must be lax, strict, or none");
  }

  return {
    httpOnly,
    secure: process.env.NODE_ENV === "production" || sameSite === "none",
    sameSite,
    path
  };
}
