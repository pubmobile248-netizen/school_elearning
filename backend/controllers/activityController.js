import { getPool } from "../config/db.js";

export async function listActivities(req, res) {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      "SELECT * FROM activities ORDER BY date DESC, id DESC"
    );
    return res.json(rows);
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch activities" });
  }
}

export async function createActivity(req, res) {
  try {
    const { title, description, date, isPublished } = req.body;
    if (!title || !date) {
      return res.status(400).json({ message: "Title and date are required" });
    }
    const videoFile = req.files && req.files.video && req.files.video[0];
    const coverFile = req.files && req.files.cover && req.files.cover[0];
    const videoUrl = videoFile ? `uploads/${videoFile.filename}` : null;
    const coverUrl = coverFile ? `uploads/${coverFile.filename}` : null;
    const pool = getPool();
    const [result] = await pool.query(
      "INSERT INTO activities (title, description, image_url, cover_url, date, is_published) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id",
      [
        title,
        description || "",
        videoUrl,
        coverUrl,
        date,
        isPublished === "0" ? 0 : 1
      ]
    );
    return res.status(201).json({ id: result.insertId });
  } catch (err) {
    return res.status(500).json({ message: "Failed to create activity" });
  }
}

export async function updateActivity(req, res) {
  try {
    const { id } = req.params;
    const { title, description, date, isPublished } = req.body;
    const videoFile = req.files && req.files.video && req.files.video[0];
    const coverFile = req.files && req.files.cover && req.files.cover[0];
    const videoUrl = videoFile ? `uploads/${videoFile.filename}` : null;
    const coverUrl = coverFile ? `uploads/${coverFile.filename}` : null;
    const pool = getPool();

    const [rows] = await pool.query(
      "SELECT * FROM activities WHERE id = $1 LIMIT 1",
      [id]
    );
    if (!rows[0]) {
      return res.status(404).json({ message: "Activity not found" });
    }

    const prev = rows[0];
    const nextTitle = title !== undefined ? title : prev.title;
    const nextDescription =
      description !== undefined ? description : prev.description;
    const nextImageUrl = videoUrl || prev.image_url;
    const nextCoverUrl = coverUrl || prev.cover_url;
    const nextDate = date !== undefined ? date : prev.date;
    const nextIsPublished =
      isPublished !== undefined
        ? isPublished === "0"
          ? 0
          : 1
        : prev.is_published;

    await pool.query(
      "UPDATE activities SET title = $1, description = $2, image_url = $3, cover_url = $4, date = $5, is_published = $6 WHERE id = $7",
      [
        nextTitle,
        nextDescription,
        nextImageUrl,
        nextCoverUrl,
        nextDate,
        nextIsPublished,
        id
      ]
    );

    return res.json({ message: "Activity updated" });
  } catch (err) {
    return res.status(500).json({ message: "Failed to update activity" });
  }
}

export async function deleteActivity(req, res) {
  try {
    const { id } = req.params;
    const pool = getPool();
    await pool.query("DELETE FROM activities WHERE id = $1", [id]);
    return res.json({ message: "Activity deleted" });
  } catch (err) {
    return res.status(500).json({ message: "Failed to delete activity" });
  }
}
