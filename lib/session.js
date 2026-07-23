import jwt from "jsonwebtoken";
import { serialize, parse } from "cookie";

const COOKIE_NAME = "vault_session";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export function createSessionCookie(payload) {
  const token = jwt.sign(payload, process.env.SESSION_SECRET, {
    expiresIn: MAX_AGE
  });
  return serialize(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV !== "development",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE
  });
}

export function clearSessionCookie() {
  return serialize(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV !== "development",
    sameSite: "lax",
    path: "/",
    maxAge: 0
  });
}

export function getSession(req) {
  const cookies = parse(req.headers.cookie || "");
  const token = cookies[COOKIE_NAME];
  if (!token) return null;
  try {
    return jwt.verify(token, process.env.SESSION_SECRET);
  } catch {
    return null;
  }
}

// Use inside any /api/drive/* route to enforce login.
export function requireSession(req, res) {
  const session = getSession(req);
  if (!session) {
    res.status(401).json({ error: "Belum login" });
    return null;
  }
  return session;
}
