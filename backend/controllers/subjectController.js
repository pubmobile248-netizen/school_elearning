import { getPool } from "../config/db.js";

export async function listSubjects(req, res) {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      "SELECT * FROM subjects ORDER BY name ASC"
    );
    return res.json(rows);
  } catch {
    return res.status(500).json({ message: "Failed to fetch subjects" });
  }
}

export async function createSubject(req, res) {
  try {
    const { name, code, description } = req.body;
    if (!name || !code) {
      return res.status(400).json({ message: "name and code are required" });
    }
    const pool = getPool();
    const [result] = await pool.query(
      "INSERT INTO subjects (name, code, description) VALUES ($1, $2, $3) RETURNING id",
      [name, code, description || null]
    );
    return res.status(201).json({ id: result.insertId });
  } catch {
    return res.status(500).json({ message: "Failed to create subject" });
  }
}

export async function updateSubject(req, res) {
  try {
    const { id } = req.params;
    const { name, code, description } = req.body;
    const pool = getPool();
    const [rows] = await pool.query(
      "SELECT * FROM subjects WHERE id = $1 LIMIT 1",
      [id]
    );
    if (!rows[0]) {
      return res.status(404).json({ message: "Subject not found" });
    }
    const prev = rows[0];
    const nextName =
      name !== undefined && name !== "" ? name : prev.name;
    const nextCode =
      code !== undefined && code !== "" ? code : prev.code;
    const nextDescription =
      description !== undefined ? description : prev.description;
    await pool.query(
      "UPDATE subjects SET name = $1, code = $2, description = $3 WHERE id = $4",
      [nextName, nextCode, nextDescription, id]
    );
    return res.json({ message: "Subject updated" });
  } catch {
    return res.status(500).json({ message: "Failed to update subject" });
  }
}

export async function deleteSubject(req, res) {
  try {
    const { id } = req.params;
    const pool = getPool();
    await pool.query("DELETE FROM subjects WHERE id = $1", [id]);
    return res.json({ message: "Subject deleted" });
  } catch {
    return res.status(500).json({ message: "Failed to delete subject" });
  }
}

