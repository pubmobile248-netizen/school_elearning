import { getPool } from "../config/db.js";

export async function listClasses(req, res) {
  try {
    const pool = getPool();
    const { level } = req.query;
    let sql = "SELECT * FROM classes";
    const params = [];
    if (level) {
      sql += " WHERE grade_level = ?";
      params.push(level);
    }
    sql += " ORDER BY name ASC";
    const [rows] = await pool.query(sql, params);
    return res.json(rows);
  } catch {
    return res.status(500).json({ message: "Failed to fetch classes" });
  }
}

export async function createClass(req, res) {
  try {
    const { name, gradeLevel, description } = req.body;
    if (!name || !gradeLevel) {
      return res.status(400).json({ message: "name and gradeLevel are required" });
    }
    const pool = getPool();
    const [result] = await pool.query(
      "INSERT INTO classes (name, grade_level, description) VALUES (?, ?, ?)",
      [name, gradeLevel, description || null]
    );
    return res.status(201).json({ id: result.insertId });
  } catch {
    return res.status(500).json({ message: "Failed to create class" });
  }
}

export async function updateClass(req, res) {
  try {
    const { id } = req.params;
    const { name, gradeLevel, description } = req.body;
    const pool = getPool();
    const [rows] = await pool.query(
      "SELECT * FROM classes WHERE id = ? LIMIT 1",
      [id]
    );
    if (!rows[0]) {
      return res.status(404).json({ message: "Class not found" });
    }
    const prev = rows[0];
    const nextName =
      name !== undefined && name !== "" ? name : prev.name;
    const nextLevel =
      gradeLevel !== undefined && gradeLevel !== ""
        ? gradeLevel
        : prev.grade_level;
    const nextDescription =
      description !== undefined ? description : prev.description;
    await pool.query(
      "UPDATE classes SET name = ?, grade_level = ?, description = ? WHERE id = ?",
      [nextName, nextLevel, nextDescription, id]
    );
    return res.json({ message: "Class updated" });
  } catch {
    return res.status(500).json({ message: "Failed to update class" });
  }
}

export async function deleteClass(req, res) {
  try {
    const { id } = req.params;
    const pool = getPool();
    await pool.query("DELETE FROM classes WHERE id = ?", [id]);
    return res.json({ message: "Class deleted" });
  } catch {
    return res.status(500).json({ message: "Failed to delete class" });
  }
}

