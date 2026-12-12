import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { createUser, findUserByEmail } from "../models/userModel.js";

function generateToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role_name
    },
    process.env.JWT_SECRET || "secret",
    { expiresIn: "1d" }
  );
}

export async function register(req, res) {
  try {
    const { name, email, password, roleId, classId } = req.body;
    if (!name || !email || !password || !roleId) {
      return res.status(400).json({ message: "Missing required fields" });
    }
    const existing = await findUserByEmail(email);
    if (existing) {
      return res.status(400).json({ message: "Email already in use" });
    }
    const id = await createUser({ name, email, password, roleId, classId });
    return res.status(201).json({ id });
  } catch (err) {
    return res.status(500).json({ message: "Failed to register user" });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }
    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    if (user.is_active === false || user.is_active === 0) {
      return res.status(403).json({ message: "Akun tidak aktif" });
    }
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ message: "Invalid credentials" });
    }
    const token = generateToken(user);
    return res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      role: user.role_name,
      class_id: user.class_id || null
      }
    });
  } catch (err) {
    return res.status(500).json({ message: "Failed to login" });
  }
}
