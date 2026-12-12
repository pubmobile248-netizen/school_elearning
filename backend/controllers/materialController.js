import { getPool } from "../config/db.js";

export async function listMaterials(req, res) {
  try {
    const pool = getPool();
    if (req.user && req.user.role === "Murid" && req.user.classId) {
      const [rows] = await pool.query(
        "SELECT m.*, s.name AS subject_name, c.name AS class_name FROM materials m JOIN subjects s ON m.subject_id = s.id JOIN classes c ON m.class_id = c.id WHERE m.class_id = $1",
        [req.user.classId]
      );
      return res.json(rows);
    }
    const [rows] = await pool.query(
      "SELECT m.*, s.name AS subject_name, c.name AS class_name FROM materials m JOIN subjects s ON m.subject_id = s.id JOIN classes c ON m.class_id = c.id"
    );
    return res.json(rows);
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch materials" });
  }
}

export async function createMaterial(req, res) {
  try {
    const { title, description, subjectId, classId, type } = req.body;
    const filePath = req.file ? `uploads/${req.file.filename}` : null;
    if (!title || !subjectId || !classId || !type) {
      return res.status(400).json({ message: "Missing required fields" });
    }
    const pool = getPool();
    const [result] = await pool.query(
      "INSERT INTO materials (title, description, subject_id, class_id, type, file_path, teacher_id) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id",
      [title, description || "", subjectId, classId, type, filePath, req.user.id]
    );
    return res.status(201).json({ id: result.insertId });
  } catch (err) {
    return res.status(500).json({ message: "Failed to create material" });
  }
}

export async function deleteMaterial(req, res) {
  try {
    const { id } = req.params;
    const pool = getPool();
    const [rows] = await pool.query(
      "SELECT id FROM materials WHERE id = $1 AND teacher_id = $2 LIMIT 1",
      [id, req.user.id]
    );
    if (!rows[0]) {
      return res.status(404).json({ message: "Material not found" });
    }
    await pool.query("DELETE FROM materials WHERE id = $1", [id]);
    return res.json({ message: "Material deleted" });
  } catch (err) {
    return res.status(500).json({ message: "Failed to delete material" });
  }
}
