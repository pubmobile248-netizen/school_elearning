import { getPool } from "../config/db.js";

export async function listHeroImages(req, res) {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      "SELECT * FROM hero_images ORDER BY sort_order ASC, id ASC"
    );
    return res.json(rows);
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch hero images" });
  }
}

export async function createHeroImage(req, res) {
  try {
    const { title, subtitle, isActive, sortOrder, durationSeconds } = req.body;
    const fileUrl = req.file ? `uploads/${req.file.filename}` : null;
    if (!fileUrl) {
      return res.status(400).json({ message: "Image file is required" });
    }
    const pool = getPool();
    const [result] = await pool.query(
      "INSERT INTO hero_images (title, subtitle, image_url, is_active, sort_order, duration_seconds) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id",
      [
        title || "",
        subtitle || "",
        fileUrl,
        isActive === "0" ? 0 : 1,
        sortOrder ? Number(sortOrder) : 0,
        durationSeconds ? Number(durationSeconds) : 5
      ]
    );
    return res.status(201).json({ id: result.insertId });
  } catch (err) {
    return res
      .status(500)
      .json({ message: "Failed to create hero image", error: err.message });
  }
}

export async function updateHeroImage(req, res) {
  try {
    const { id } = req.params;
    const { title, subtitle, isActive, sortOrder, durationSeconds } = req.body;
    const fileUrl = req.file ? `uploads/${req.file.filename}` : null;
    const pool = getPool();

    const [rows] = await pool.query(
      "SELECT * FROM hero_images WHERE id = $1 LIMIT 1",
      [id]
    );
    if (!rows[0]) {
      return res.status(404).json({ message: "Hero image not found" });
    }

    const prev = rows[0];
    const nextTitle = title !== undefined ? title : prev.title;
    const nextSubtitle = subtitle !== undefined ? subtitle : prev.subtitle;
    const nextImageUrl = fileUrl || prev.image_url;
    const nextIsActive =
      isActive !== undefined ? (isActive === "0" ? 0 : 1) : prev.is_active;
    const nextSortOrder =
      sortOrder !== undefined ? Number(sortOrder) : prev.sort_order;
    const nextDurationSeconds =
      durationSeconds !== undefined
        ? Number(durationSeconds)
        : prev.duration_seconds;

    await pool.query(
      "UPDATE hero_images SET title = $1, subtitle = $2, image_url = $3, is_active = $4, sort_order = $5, duration_seconds = $6 WHERE id = $7",
      [
        nextTitle,
        nextSubtitle,
        nextImageUrl,
        nextIsActive,
        nextSortOrder,
        nextDurationSeconds,
        id
      ]
    );

    return res.json({ message: "Hero image updated" });
  } catch (err) {
    return res
      .status(500)
      .json({ message: "Failed to update hero image", error: err.message });
  }
}

export async function deleteHeroImage(req, res) {
  try {
    const { id } = req.params;
    const pool = getPool();
    await pool.query("DELETE FROM hero_images WHERE id = $1", [id]);
    return res.json({ message: "Hero image deleted" });
  } catch (err) {
    return res
      .status(500)
      .json({ message: "Failed to delete hero image", error: err.message });
  }
}
