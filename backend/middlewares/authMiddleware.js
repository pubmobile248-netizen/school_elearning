import jwt from "jsonwebtoken";
import { findUserById } from "../models/userModel.js";

export async function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  const token = authHeader.split(" ")[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || "secret");
    const user = await findUserById(payload.id);
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }
    req.user = {
      id: user.id,
      email: user.email,
      role: user.role_name,
      classId: user.class_id || null
    };
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
}

export function adminMiddleware(req, res, next) {
  const role = String(req.user.role || "").toLowerCase();
  if (!["admin", "administrator", "superadmin"].includes(role)) {
    return res.status(403).json({ message: "Forbidden: requires Admin" });
  }
  next();
}

export function guruMiddleware(req, res, next) {
  const role = String(req.user.role || "").toLowerCase();
  // Allow Guru and Admin. Include common synonyms in case roles table uses English.
  if (!["guru", "admin", "teacher", "pengajar"].includes(role)) {
    return res.status(403).json({ message: "Forbidden: requires Guru or Admin" });
  }
  next();
}

export function muridMiddleware(req, res, next) {
  const role = String(req.user.role || "").toLowerCase();
  if (!["murid", "student", "siswa", "pelajar"].includes(role)) {
    return res.status(403).json({ message: "Forbidden: requires Murid" });
  }
  next();
}
