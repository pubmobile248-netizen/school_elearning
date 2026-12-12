import { getPool } from "../config/db.js";

export async function listStaff(req, res) {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      "SELECT * FROM staff ORDER BY sort_order ASC, id ASC"
    );
    return res.json(rows);
  } catch {
    return res.status(500).json({ message: "Failed to fetch staff" });
  }
}

export async function createStaff(req, res) {
  try {
    const { name, position, sortOrder } = req.body;
    if (!name || !position) {
      return res
        .status(400)
        .json({ message: "Name and position are required" });
    }
    const file = req.file;
    const photoUrl = file ? `uploads/${file.filename}` : null;
    const pool = getPool();
    const [result] = await pool.query(
      "INSERT INTO staff (name, position, photo_url, sort_order) VALUES ($1, $2, $3, $4) RETURNING id",
      [name, position, photoUrl, sortOrder ? Number(sortOrder) : 0]
    );
    return res.status(201).json({ id: result.insertId });
  } catch {
    return res.status(500).json({ message: "Failed to create staff" });
  }
}

export async function updateStaff(req, res) {
  try {
    const { id } = req.params;
    const { name, position, sortOrder } = req.body;
    const file = req.file;
    const photoUrl = file ? `uploads/${file.filename}` : null;
    const pool = getPool();

    const [rows] = await pool.query(
      "SELECT * FROM staff WHERE id = $1 LIMIT 1",
      [id]
    );
    if (!rows[0]) {
      return res.status(404).json({ message: "Staff not found" });
    }

    const prev = rows[0];
    const nextName = name !== undefined && name !== "" ? name : prev.name;
    const nextPosition =
      position !== undefined && position !== ""
        ? position
        : prev.position;
    const nextPhoto = photoUrl || prev.photo_url;
    const nextSortOrder =
      sortOrder !== undefined && sortOrder !== ""
        ? Number(sortOrder)
        : prev.sort_order;

    await pool.query(
      "UPDATE staff SET name = $1, position = $2, photo_url = $3, sort_order = $4 WHERE id = $5",
      [nextName, nextPosition, nextPhoto, nextSortOrder, id]
    );

    return res.json({ message: "Staff updated" });
  } catch {
    return res.status(500).json({ message: "Failed to update staff" });
  }
}

export async function deleteStaff(req, res) {
  try {
    const { id } = req.params;
    const pool = getPool();
    await pool.query("DELETE FROM staff WHERE id = $1", [id]);
    return res.json({ message: "Staff deleted" });
  } catch {
    return res.status(500).json({ message: "Failed to delete staff" });
  }
}

