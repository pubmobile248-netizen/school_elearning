import { getPool } from "../config/db.js";

export async function listGallery(req, res) {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      "SELECT * FROM activity_gallery ORDER BY sort_order ASC, id DESC"
    );
    return res.json(rows);
  } catch {
    return res.status(500).json({ message: "Failed to fetch gallery" });
  }
}

export async function createGalleryItem(req, res) {
  try {
    const { title, description, isPublished, sortOrder } = req.body;
    const fileUrl = req.file ? `uploads/${req.file.filename}` : null;
    if (!fileUrl) {
      return res.status(400).json({ message: "Image file is required" });
    }
    const pool = getPool();
    const [result] = await pool.query(
      "INSERT INTO activity_gallery (title, description, image_url, is_published, sort_order) VALUES ($1, $2, $3, $4, $5) RETURNING id",
      [
        title || "",
        description || "",
        fileUrl,
        isPublished === "0" ? 0 : 1,
        sortOrder ? Number(sortOrder) : 0
      ]
    );
    return res.status(201).json({ id: result.insertId });
  } catch {
    return res.status(500).json({ message: "Failed to create gallery item" });
  }
}

export async function updateGalleryItem(req, res) {
  try {
    const { id } = req.params;
    const { title, description, isPublished, sortOrder } = req.body;
    const fileUrl = req.file ? `uploads/${req.file.filename}` : null;
    const pool = getPool();

    const [rows] = await pool.query(
      "SELECT * FROM activity_gallery WHERE id = $1 LIMIT 1",
      [id]
    );
    if (!rows[0]) {
      return res.status(404).json({ message: "Gallery item not found" });
    }

    const prev = rows[0];
    const nextTitle = title !== undefined ? title : prev.title;
    const nextDescription =
      description !== undefined ? description : prev.description;
    const nextImageUrl = fileUrl || prev.image_url;
    const nextIsPublished =
      isPublished !== undefined
        ? isPublished === "0"
          ? 0
          : 1
        : prev.is_published;
    const nextSortOrder =
      sortOrder !== undefined ? Number(sortOrder) : prev.sort_order;

    await pool.query(
      "UPDATE activity_gallery SET title = $1, description = $2, image_url = $3, is_published = $4, sort_order = $5 WHERE id = $6",
      [
        nextTitle,
        nextDescription,
        nextImageUrl,
        nextIsPublished,
        nextSortOrder,
        id
      ]
    );

    return res.json({ message: "Gallery item updated" });
  } catch {
    return res.status(500).json({ message: "Failed to update gallery item" });
  }
}

export async function deleteGalleryItem(req, res) {
  try {
    const { id } = req.params;
    const pool = getPool();
    await pool.query("DELETE FROM activity_gallery WHERE id = $1", [id]);
    return res.json({ message: "Gallery item deleted" });
  } catch {
    return res.status(500).json({ message: "Failed to delete gallery item" });
  }
}

