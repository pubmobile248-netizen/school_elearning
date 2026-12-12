import bcrypt from "bcryptjs";
import { getPool } from "../config/db.js";

export async function findUserByEmail(email) {
  const pool = getPool();
  const [rows] = await pool.query(
    "SELECT u.*, r.name AS role_name FROM users u JOIN roles r ON u.role_id = r.id WHERE u.email = $1 LIMIT 1",
    [email]
  );
  return rows[0] || null;
}

export async function findUserById(id) {
  const pool = getPool();
  const [rows] = await pool.query(
    "SELECT u.*, r.name AS role_name FROM users u JOIN roles r ON u.role_id = r.id WHERE u.id = $1 LIMIT 1",
    [id]
  );
  return rows[0] || null;
}

export async function createUser({ name, email, password, roleId, classId }) {
  const pool = getPool();
  const hashed = await bcrypt.hash(password, 10);
  const [result] = await pool.query(
    "INSERT INTO users (name, email, password, role_id, class_id) VALUES ($1, $2, $3, $4, $5) RETURNING id",
    [name, email, hashed, roleId, classId || null]
  );
  return result.insertId;
}

export async function getAllUsers() {
  const pool = getPool();
  const [rows] = await pool.query(
    "SELECT u.id, u.name, u.email, r.name AS role, u.class_id, u.is_active FROM users u JOIN roles r ON u.role_id = r.id"
  );
  return rows;
}

export async function deleteUser(id) {
  const pool = getPool();
  await pool.query("DELETE FROM users WHERE id = $1", [id]);
}

export async function updateUserActive(id, isActive) {
  const pool = getPool();
  await pool.query("UPDATE users SET is_active = $1 WHERE id = $2", [
    isActive ? 1 : 0,
    id
  ]);
}
