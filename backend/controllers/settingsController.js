import { getPool } from "../config/db.js";

export async function getSettings(req, res) {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      "SELECT * FROM settings ORDER BY id ASC LIMIT 1"
    );
    if (!rows[0]) {
      return res.json({
        school_name: "DARUL ULUM KUMPAY",
        school_tagline: "Web Profil & E-Learning",
        logo_url: null,
        dashboard_bg_url: null
      });
    }
    return res.json(rows[0]);
  } catch (err) {
    return res
      .status(500)
      .json({ message: "Failed to fetch settings", error: err.message });
  }
}

export async function updateSettings(req, res) {
  try {
    const {
      schoolName,
      schoolTagline,
      profileTitle,
      profileDescription,
      profileFeature1,
      profileFeature2,
      profileFeature3,
      profileFeature4,
      profileExtraTitle,
      profileExtraContent,
      profileExtraMediaRemove
    } = req.body;
    const logoFile = req.files?.logo?.[0] || null;
    const bgFile = req.files?.dashboardBg?.[0] || null;
    const extraFile = req.files?.profileExtraMedia?.[0] || null;
    const fileUrl = logoFile ? `uploads/${logoFile.filename}` : null;
    const bgUrl = bgFile ? `uploads/${bgFile.filename}` : null;
    const extraUrl = extraFile ? `uploads/${extraFile.filename}` : null;
    const mime = extraFile?.mimetype || "";
    let extraType = null;
    if (mime.startsWith("image/")) extraType = "image";
    else if (mime.startsWith("video/")) extraType = "video";
    else if (extraUrl) extraType = "file";
    const pool = getPool();
    try {
      const [cols] = await pool.query("SHOW COLUMNS FROM settings");
      const names = new Set((cols || []).map((c) => c.Field));
      const missing = [];
      if (!names.has("profile_extra_title"))
        missing.push("ADD COLUMN profile_extra_title VARCHAR(255) NULL");
      if (!names.has("profile_extra_content"))
        missing.push("ADD COLUMN profile_extra_content TEXT NULL");
      if (!names.has("dashboard_bg_url"))
        missing.push("ADD COLUMN dashboard_bg_url VARCHAR(255) NULL");
      if (!names.has("profile_extra_media_url"))
        missing.push("ADD COLUMN profile_extra_media_url VARCHAR(255) NULL");
      if (!names.has("profile_extra_media_type"))
        missing.push("ADD COLUMN profile_extra_media_type VARCHAR(50) NULL");
      if (missing.length > 0) {
        await pool.query(`ALTER TABLE settings ${missing.join(", ")}`);
      }
    } catch {}
    const [rows] = await pool.query(
      "SELECT * FROM settings ORDER BY id ASC LIMIT 1"
    );
    const existing = rows[0];

    if (!existing) {
      const [result] = await pool.query(
        `INSERT INTO settings
           (school_name, school_tagline, logo_url, dashboard_bg_url,
            profile_title, profile_description,
            profile_feature_1, profile_feature_2, profile_feature_3, profile_feature_4,
            profile_extra_title, profile_extra_content,
            profile_extra_media_url, profile_extra_media_type)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          schoolName || "",
          schoolTagline || "",
          fileUrl,
          bgUrl,
          profileTitle || null,
          profileDescription || null,
          profileFeature1 || null,
          profileFeature2 || null,
          profileFeature3 || null,
          profileFeature4 || null,
          profileExtraTitle || null,
          profileExtraContent || null,
          extraUrl || null,
          extraType
        ]
      );
      return res.status(201).json({ id: result.insertId });
    }

    const nextName =
      schoolName !== undefined ? schoolName : existing.school_name;
    const nextTagline =
      schoolTagline !== undefined ? schoolTagline : existing.school_tagline;
    const nextLogoUrl = fileUrl || existing.logo_url;
    const nextBgUrl = bgUrl || existing.dashboard_bg_url || null;
    const nextProfileTitle =
      profileTitle !== undefined ? profileTitle : existing.profile_title;
    const nextProfileDescription =
      profileDescription !== undefined
        ? profileDescription
        : existing.profile_description;
    const nextFeature1 =
      profileFeature1 !== undefined
        ? profileFeature1
        : existing.profile_feature_1;
    const nextFeature2 =
      profileFeature2 !== undefined
        ? profileFeature2
        : existing.profile_feature_2;
    const nextFeature3 =
      profileFeature3 !== undefined
        ? profileFeature3
        : existing.profile_feature_3;
    const nextFeature4 =
      profileFeature4 !== undefined
        ? profileFeature4
        : existing.profile_feature_4;
    const nextExtraTitle =
      profileExtraTitle !== undefined
        ? profileExtraTitle
        : existing.profile_extra_title;
    const nextExtraContent =
      profileExtraContent !== undefined
        ? profileExtraContent
        : existing.profile_extra_content;
    const removeMedia =
      profileExtraMediaRemove === "true" || profileExtraMediaRemove === true;
    const nextExtraMediaUrl = removeMedia
      ? null
      : extraUrl !== null && extraUrl !== undefined
      ? extraUrl
      : existing.profile_extra_media_url || null;
    const nextExtraMediaType = removeMedia
      ? null
      : extraType !== null && extraType !== undefined
      ? extraType
      : existing.profile_extra_media_type || null;

    await pool.query(
      `UPDATE settings
       SET school_name = ?,
           school_tagline = ?,
           logo_url = ?,
           dashboard_bg_url = ?,
           profile_title = ?,
           profile_description = ?,
           profile_feature_1 = ?,
           profile_feature_2 = ?,
           profile_feature_3 = ?,
           profile_feature_4 = ?,
           profile_extra_title = ?,
           profile_extra_content = ?,
           profile_extra_media_url = ?,
           profile_extra_media_type = ?
       WHERE id = ?`,
      [
        nextName,
        nextTagline,
        nextLogoUrl,
        nextBgUrl,
        nextProfileTitle,
        nextProfileDescription,
        nextFeature1,
        nextFeature2,
        nextFeature3,
        nextFeature4,
        nextExtraTitle,
        nextExtraContent,
        nextExtraMediaUrl,
        nextExtraMediaType,
        existing.id
      ]
    );

    return res.json({ message: "Settings updated" });
  } catch (err) {
    return res
      .status(500)
      .json({ message: "Failed to update settings", error: err.message });
  }
}
