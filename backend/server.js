import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { createPool, getPool } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import materialRoutes from "./routes/materialRoutes.js";
import assignmentRoutes from "./routes/assignmentRoutes.js";
import gradeRoutes from "./routes/gradeRoutes.js";
import activityRoutes from "./routes/activityRoutes.js";
import heroRoutes from "./routes/heroRoutes.js";
import activityGalleryRoutes from "./routes/activityGalleryRoutes.js";
import teacherRoutes from "./routes/teacherRoutes.js";
import staffRoutes from "./routes/staffRoutes.js";
import classRoutes from "./routes/classRoutes.js";
import subjectRoutes from "./routes/subjectRoutes.js";
import settingsRoutes from "./routes/settingsRoutes.js";
import studentRoutes from "./routes/studentRoutes.js";

dotenv.config();

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const allowedOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);
app.use(
  cors(
    allowedOrigins.length > 0
      ? { origin: allowedOrigins }
      : undefined
  )
);
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

createPool();

async function ensureTeacherColumns() {
  try {
    const pool = getPool();
    const [cols] = await pool.query("SHOW COLUMNS FROM teachers");
    const names = new Set(cols.map((c) => c.Field));
    const missing = [];
    if (!names.has("nationality")) missing.push("ADD COLUMN nationality VARCHAR(100) NULL");
    if (!names.has("hobbies")) missing.push("ADD COLUMN hobbies VARCHAR(255) NULL");
    if (!names.has("last_school")) missing.push("ADD COLUMN last_school VARCHAR(200) NULL");
    if (!names.has("achievements")) missing.push("ADD COLUMN achievements TEXT NULL");
    if (!names.has("address")) missing.push("ADD COLUMN address VARCHAR(255) NULL");
    if (!names.has("phone_number")) missing.push("ADD COLUMN phone_number VARCHAR(50) NULL");
    if (!names.has("nick_name")) missing.push("ADD COLUMN nick_name VARCHAR(100) NULL");
    if (!names.has("employee_number")) missing.push("ADD COLUMN employee_number VARCHAR(100) NULL");
    if (!names.has("birth_place")) missing.push("ADD COLUMN birth_place VARCHAR(100) NULL");
    if (!names.has("birth_date")) missing.push("ADD COLUMN birth_date DATE NULL");
    if (!names.has("gender")) missing.push("ADD COLUMN gender VARCHAR(20) NULL");
    if (!names.has("religion")) missing.push("ADD COLUMN religion VARCHAR(50) NULL");
    if (missing.length > 0) {
      const sql = `ALTER TABLE teachers ${missing.join(", ")}`;
      await pool.query(sql);
      console.log("[DB] teachers table migrated to include profile columns");
    }
  } catch (err) {
    console.error("[DB] Failed to ensure teachers columns:", err.message);
  }
}

async function ensureMaterialsType() {
  try {
    const pool = getPool();
    const [rows] = await pool.query("SHOW COLUMNS FROM materials LIKE 'type'");
    if (!rows[0]) return;
    const typeDef = rows[0].Type || "";
    if (typeDef.toLowerCase().includes("enum")) {
      await pool.query("ALTER TABLE materials MODIFY COLUMN type VARCHAR(20) NOT NULL");
      console.log("[DB] materials.type converted to VARCHAR(20)");
    }
  } catch (err) {
    console.error("[DB] Failed to ensure materials.type:", err.message);
  }
}

async function ensureAssignmentsColumns() {
  try {
    const pool = getPool();
    const [cols] = await pool.query("SHOW COLUMNS FROM assignments");
    const names = new Set(cols.map((c) => c.Field));
    const missing = [];
    if (!names.has("file_path")) missing.push("ADD COLUMN file_path VARCHAR(255) NULL");
    if (!names.has("content_html")) missing.push("ADD COLUMN content_html TEXT NULL");
    if (!names.has("duration_minutes")) missing.push("ADD COLUMN duration_minutes INT NULL");
    if (!names.has("pass_score")) missing.push("ADD COLUMN pass_score INT NULL");
    if (!names.has("group_key")) missing.push("ADD COLUMN group_key VARCHAR(64) NULL");
    if (missing.length > 0) {
      await pool.query(`ALTER TABLE assignments ${missing.join(", ")}`);
      console.log("[DB] assignments table migrated to include extra columns");
    }
  } catch (err) {
    console.error("[DB] Failed to ensure assignments columns:", err.message);
  }
}

async function ensureAssignmentViewsTable() {
  try {
    const pool = getPool();
    await pool.query(`
      CREATE TABLE IF NOT EXISTS assignment_teacher_views (
        assignment_id INT UNSIGNED NOT NULL,
        teacher_id INT UNSIGNED NOT NULL,
        viewed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (assignment_id, teacher_id),
        CONSTRAINT fk_atv_assignment
          FOREIGN KEY (assignment_id) REFERENCES assignments(id)
          ON DELETE CASCADE ON UPDATE CASCADE,
        CONSTRAINT fk_atv_teacher
          FOREIGN KEY (teacher_id) REFERENCES users(id)
          ON DELETE CASCADE ON UPDATE CASCADE
      ) ENGINE=InnoDB;
    `);
    console.log("[DB] assignment_teacher_views table ensured");
  } catch (err) {
    console.error("[DB] Failed to ensure assignment_teacher_views table:", err.message);
  }
}
async function ensureSettingsTable() {
  try {
    const pool = getPool();
    await pool.query(`
      CREATE TABLE IF NOT EXISTS settings (
        id                  INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        school_name         VARCHAR(200) NOT NULL DEFAULT '',
        school_tagline      VARCHAR(255) NULL,
        logo_url            VARCHAR(255) NULL,
        dashboard_bg_url    VARCHAR(255) NULL,
        profile_title       VARCHAR(200) NULL,
        profile_description TEXT NULL,
        profile_feature_1   VARCHAR(150) NULL,
        profile_feature_2   VARCHAR(150) NULL,
        profile_feature_3   VARCHAR(150) NULL,
        profile_feature_4   VARCHAR(150) NULL,
        profile_extra_title VARCHAR(255) NULL,
        profile_extra_content TEXT NULL,
        profile_extra_media_url VARCHAR(255) NULL,
        profile_extra_media_type VARCHAR(50) NULL,
        created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);
    const [cols] = await pool.query("SHOW COLUMNS FROM settings");
    const names = new Set((cols || []).map((c) => c.Field));
    const missing = [];
    if (!names.has("school_name")) missing.push("ADD COLUMN school_name VARCHAR(255) NULL");
    if (!names.has("school_tagline")) missing.push("ADD COLUMN school_tagline VARCHAR(255) NULL");
    if (!names.has("logo_url")) missing.push("ADD COLUMN logo_url VARCHAR(255) NULL");
    if (!names.has("dashboard_bg_url")) missing.push("ADD COLUMN dashboard_bg_url VARCHAR(255) NULL");
    if (!names.has("profile_title")) missing.push("ADD COLUMN profile_title VARCHAR(255) NULL");
    if (!names.has("profile_description")) missing.push("ADD COLUMN profile_description TEXT NULL");
    if (!names.has("profile_feature_1")) missing.push("ADD COLUMN profile_feature_1 VARCHAR(255) NULL");
    if (!names.has("profile_feature_2")) missing.push("ADD COLUMN profile_feature_2 VARCHAR(255) NULL");
    if (!names.has("profile_feature_3")) missing.push("ADD COLUMN profile_feature_3 VARCHAR(255) NULL");
    if (!names.has("profile_feature_4")) missing.push("ADD COLUMN profile_feature_4 VARCHAR(255) NULL");
    if (!names.has("profile_extra_title")) missing.push("ADD COLUMN profile_extra_title VARCHAR(255) NULL");
    if (!names.has("profile_extra_content")) missing.push("ADD COLUMN profile_extra_content TEXT NULL");
    if (!names.has("profile_extra_media_url")) missing.push("ADD COLUMN profile_extra_media_url VARCHAR(255) NULL");
    if (!names.has("profile_extra_media_type")) missing.push("ADD COLUMN profile_extra_media_type VARCHAR(50) NULL");
    if (missing.length > 0) {
      await pool.query(`ALTER TABLE settings ${missing.join(", ")}`);
      console.log("[DB] settings table migrated to include profile columns");
    }
  } catch (err) {
    console.error("[DB] Failed to ensure settings columns:", err.message);
  }
}
async function ensureHeroImagesColumns() {
  try {
    const pool = getPool();
    const [cols] = await pool.query("SHOW COLUMNS FROM hero_images");
    const names = new Set((cols || []).map((c) => c.Field));
    const missing = [];
    if (!names.has("duration_seconds"))
      missing.push("ADD COLUMN duration_seconds INT UNSIGNED NOT NULL DEFAULT 5");
    if (missing.length > 0) {
      await pool.query(`ALTER TABLE hero_images ${missing.join(", ")}`);
      console.log("[DB] hero_images table migrated to include duration_seconds");
    }
  } catch (err) {
    console.error("[DB] Failed to ensure hero_images columns:", err.message);
  }
}
async function ensureStudentsTable() {
  try {
    const pool = getPool();
    await pool.query(`
      CREATE TABLE IF NOT EXISTS students (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        user_id INT UNSIGNED NOT NULL UNIQUE,
        full_name VARCHAR(150) NULL,
        nick_name VARCHAR(100) NULL,
        student_number VARCHAR(100) NULL,
        birth_place VARCHAR(100) NULL,
        birth_date DATE NULL,
        gender VARCHAR(20) NULL,
        religion VARCHAR(50) NULL,
        child_order INT NULL,
        parent_name VARCHAR(150) NULL,
        parent_address VARCHAR(255) NULL,
        parent_phone VARCHAR(50) NULL,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT fk_students_user
          FOREIGN KEY (user_id) REFERENCES users(id)
          ON DELETE CASCADE ON UPDATE CASCADE
      ) ENGINE=InnoDB;
    `);
    console.log("[DB] students table ensured");
  } catch (err) {
    console.error("[DB] Failed to ensure students table:", err.message);
  }
}

async function ensureSchema() {
  try {
    const pool = getPool();
    const schemaPath = path.join(__dirname, "shema.sql");
    const schemaSql = fs.readFileSync(schemaPath, "utf8");
    await pool.query(schemaSql);
    console.log("[DB] schema ensured");
  } catch (err) {
    console.error("[DB] Failed to ensure schema:", err.message);
  }
}

// run schema ensure asynchronously
(async () => {
  await ensureSchema();
  await ensureTeacherColumns();
  await ensureMaterialsType();
  await ensureAssignmentsColumns();
  await ensureStudentsTable();
  await ensureAssignmentViewsTable();
  await ensureSettingsTable();
  await ensureHeroImagesColumns();
})();

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/materials", materialRoutes);
app.use("/api/assignments", assignmentRoutes);
app.use("/api/grades", gradeRoutes);
app.use("/api/activities", activityRoutes);
app.use("/api/hero-images", heroRoutes);
app.use("/api/activity-gallery", activityGalleryRoutes);
app.use("/api/teachers", teacherRoutes);
app.use("/api/staff", staffRoutes);
app.use("/api/classes", classRoutes);
app.use("/api/subjects", subjectRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/students", studentRoutes);

app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
