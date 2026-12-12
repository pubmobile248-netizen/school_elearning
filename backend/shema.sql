-- =========================================
-- DATABASE
-- =========================================
CREATE DATABASE IF NOT EXISTS school_elearning
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE school_elearning;

-- =========================================
-- TABEL ROLE & USER
-- =========================================
CREATE TABLE IF NOT EXISTS roles (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(50) NOT NULL UNIQUE, -- Admin / Guru / Murid
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS classes (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,      -- misal: "X IPA 1"
  grade_level VARCHAR(20) NULL,           -- misal: "X", "XI", "XII"
  description TEXT NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS users (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(150) NOT NULL,
  email       VARCHAR(150) NOT NULL UNIQUE,
  password    VARCHAR(255) NOT NULL,
  role_id     INT UNSIGNED NOT NULL,
  class_id    INT UNSIGNED NULL,        -- kelas untuk murid, NULL untuk Admin/Guru
  is_active   TINYINT(1) NOT NULL DEFAULT 1,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_users_role
    FOREIGN KEY (role_id) REFERENCES roles(id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_users_class
    FOREIGN KEY (class_id) REFERENCES classes(id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- =========================================
-- TABEL GURU & STAFF (PROFIL UNTUK LANDING PAGE)
-- Guru di-link ke users (role = Guru), staff berdiri sendiri
-- =========================================
CREATE TABLE IF NOT EXISTS teachers (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id      INT UNSIGNED NOT NULL UNIQUE,
  full_name    VARCHAR(150) NOT NULL,
  specialization VARCHAR(150) NULL,       -- misal: "Matematika"
  nationality  VARCHAR(100) NULL,
  hobbies      VARCHAR(255) NULL,
  last_school  VARCHAR(200) NULL,
  achievements TEXT NULL,
  address      VARCHAR(255) NULL,
  phone_number VARCHAR(50) NULL,
  photo_url    VARCHAR(255) NULL,         -- bisa pakai /uploads/...
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_teachers_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS staff (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name         VARCHAR(150) NOT NULL,
  position     VARCHAR(150) NOT NULL,     -- misal: "Kepala Sekolah", "TU"
  photo_url    VARCHAR(255) NULL,
  sort_order   INT UNSIGNED NOT NULL DEFAULT 0,
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =========================================
-- TABEL MATA PELAJARAN
-- =========================================
CREATE TABLE IF NOT EXISTS subjects (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(150) NOT NULL,      -- misal: "Matematika"
  code        VARCHAR(50) NOT NULL UNIQUE, -- misal: "MAT-10"
  description TEXT NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =========================================
-- MATERI E-LEARNING
-- Digunakan di backend: materials.subject_id, class_id, type, file_path, teacher_id
-- =========================================
CREATE TABLE IF NOT EXISTS materials (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title        VARCHAR(200) NOT NULL,
  description  TEXT NULL,
  subject_id   INT UNSIGNED NOT NULL,
  class_id     INT UNSIGNED NOT NULL,
  teacher_id   INT UNSIGNED NULL,          -- user.id dengan role "Guru"
  type         ENUM('pdf','image','video','link') NOT NULL,
  file_path    VARCHAR(255) NULL,          -- path file di /uploads atau URL
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_materials_subject
    FOREIGN KEY (subject_id) REFERENCES subjects(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_materials_class
    FOREIGN KEY (class_id) REFERENCES classes(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_materials_teacher
    FOREIGN KEY (teacher_id) REFERENCES users(id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- =========================================
-- TUGAS (ASSIGNMENTS)
-- Digunakan di backend: assignments.class_id, subject_id, type, start_date, due_date, teacher_id
-- =========================================
CREATE TABLE IF NOT EXISTS assignments (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title        VARCHAR(200) NOT NULL,
  description  TEXT NULL,
  class_id     INT UNSIGNED NOT NULL,
  subject_id   INT UNSIGNED NOT NULL,
  teacher_id   INT UNSIGNED NULL,   -- user.id guru pembuat tugas
  type         ENUM('multiple_choice','essay','mixed') NOT NULL,
  start_date   DATETIME NULL,
  due_date     DATETIME NULL,
  max_score    DECIMAL(5,2) NOT NULL DEFAULT 100.00,
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_assignments_class
    FOREIGN KEY (class_id) REFERENCES classes(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_assignments_subject
    FOREIGN KEY (subject_id) REFERENCES subjects(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_assignments_teacher
    FOREIGN KEY (teacher_id) REFERENCES users(id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- =========================================
-- PERTANYAAN (QUESTIONS) PER TUGAS
-- =========================================
CREATE TABLE IF NOT EXISTS questions (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  assignment_id  INT UNSIGNED NOT NULL,
  question_text  TEXT NOT NULL,
  type           ENUM('multiple_choice','essay') NOT NULL,
  option_a       VARCHAR(255) NULL,
  option_b       VARCHAR(255) NULL,
  option_c       VARCHAR(255) NULL,
  option_d       VARCHAR(255) NULL,
  correct_option ENUM('A','B','C','D') NULL, -- NULL untuk essay
  score          DECIMAL(5,2) NOT NULL DEFAULT 1.00,
  sort_order     INT UNSIGNED NOT NULL DEFAULT 0,
  created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_questions_assignment
    FOREIGN KEY (assignment_id) REFERENCES assignments(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- =========================================
-- JAWABAN MURID (ANSWERS)
-- =========================================
CREATE TABLE IF NOT EXISTS answers (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  assignment_id  INT UNSIGNED NOT NULL,
  question_id    INT UNSIGNED NOT NULL,
  student_id     INT UNSIGNED NOT NULL,   -- user.id dengan role "Murid"
  answer_text    TEXT NULL,               -- untuk essay
  selected_option ENUM('A','B','C','D') NULL, -- untuk PG
  is_correct     TINYINT(1) NULL,
  created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_answers_assignment
    FOREIGN KEY (assignment_id) REFERENCES assignments(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_answers_question
    FOREIGN KEY (question_id) REFERENCES questions(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_answers_student
    FOREIGN KEY (student_id) REFERENCES users(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- =========================================
-- NILAI (GRADES)
-- Digunakan di backend: grades.assignment_id, grades.student_id
-- =========================================
CREATE TABLE IF NOT EXISTS grades (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  assignment_id INT UNSIGNED NOT NULL,
  student_id    INT UNSIGNED NOT NULL,
  score         DECIMAL(5,2) NOT NULL,
  feedback      TEXT NULL,
  graded_by     INT UNSIGNED NULL,      -- user.id guru yang menilai
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_grades_assignment
    FOREIGN KEY (assignment_id) REFERENCES assignments(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_grades_student
    FOREIGN KEY (student_id) REFERENCES users(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_grades_teacher
    FOREIGN KEY (graded_by) REFERENCES users(id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- =========================================
-- KEGIATAN SEKOLAH (ACTIVITIES)
-- Digunakan di backend: ORDER BY date DESC
-- =========================================
CREATE TABLE IF NOT EXISTS activities (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title        VARCHAR(200) NOT NULL,
  description  TEXT NULL,
  image_url    VARCHAR(255) NULL,
  cover_url    VARCHAR(255) NULL,
  date         DATE NOT NULL,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =========================================
-- HERO SLIDER (HERO_IMAGES)
-- =========================================
CREATE TABLE IF NOT EXISTS hero_images (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title        VARCHAR(200) NULL,
  subtitle     VARCHAR(255) NULL,
  image_url    VARCHAR(255) NOT NULL,
  is_active    TINYINT(1) NOT NULL DEFAULT 1,
  sort_order   INT UNSIGNED NOT NULL DEFAULT 0,
  duration_seconds INT UNSIGNED NOT NULL DEFAULT 5,
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS activity_gallery (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title        VARCHAR(200) NULL,
  description  TEXT NULL,
  image_url    VARCHAR(255) NOT NULL,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  sort_order   INT UNSIGNED NOT NULL DEFAULT 0,
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS settings (
  id                  INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  school_name         VARCHAR(200) NOT NULL,
  school_tagline      VARCHAR(255) NULL,
  logo_url            VARCHAR(255) NULL,
  profile_title       VARCHAR(200) NULL,
  profile_description TEXT NULL,
  profile_feature_1   VARCHAR(150) NULL,
  profile_feature_2   VARCHAR(150) NULL,
  profile_feature_3   VARCHAR(150) NULL,
  profile_feature_4   VARCHAR(150) NULL,
  created_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =========================================
-- DATA AWAL ROLES (Admin, Guru, Murid)
-- =========================================
INSERT IGNORE INTO roles (name) VALUES ('Admin'), ('Guru'), ('Murid');

-- =========================================
-- DATA AWAL USER (ADMIN, GURU, MURID)
-- Ganti nilai password_hash sesuai hash bcrypt yang kamu pakai
-- =========================================
SET @password_hash = '$2b$10$UYom1MmrA6v/ICGPXBXD1OM.Vg9a3iKCrlHVqj17MOB9SwbbUhiou';

-- Admin (tanpa class_id)
INSERT IGNORE INTO users (name, email, password, role_id, class_id)
VALUES ('Admin Sekolah', 'admin@sekolah.sch.id', @password_hash,
        (SELECT id FROM roles WHERE name = 'Admin'), NULL);

-- Guru (tanpa class_id, nanti relasi ke kelas & mapel lewat assignments/materials)
INSERT IGNORE INTO users (name, email, password, role_id, class_id)
VALUES ('Guru Matematika', 'guru@sekolah.sch.id', @password_hash,
        (SELECT id FROM roles WHERE name = 'Guru'), NULL);

-- Murid (punya class_id)
INSERT IGNORE INTO users (name, email, password, role_id, class_id)
VALUES ('Siswa Contoh', 'murid@sekolah.sch.id', @password_hash,
        (SELECT id FROM roles WHERE name = 'Murid'),
        (SELECT id FROM classes WHERE name = 'X IPA 1' LIMIT 1));

-- =========================================
-- DATA AWAL KELAS
-- =========================================
INSERT INTO classes (name, grade_level, description)
SELECT seed.name, seed.grade_level, seed.description
FROM (
  SELECT 'X IPA 1'  AS name, 'X'  AS grade_level, 'Kelas X IPA 1'  AS description
  UNION ALL SELECT 'X IPS 1',  'X',  'Kelas X IPS 1'
  UNION ALL SELECT 'XI IPA 1', 'XI', 'Kelas XI IPA 1'
) AS seed
WHERE NOT EXISTS (SELECT 1 FROM classes);

-- =========================================
-- DATA AWAL MATA PELAJARAN
-- =========================================
INSERT IGNORE INTO subjects (name, code, description) VALUES
  ('Matematika', 'MAT-10', 'Mata pelajaran Matematika'),
  ('Bahasa Indonesia', 'BIND-10', 'Mata pelajaran Bahasa Indonesia'),
  ('Bahasa Inggris', 'BING-10', 'Mata pelajaran Bahasa Inggris'),
  ('Fisika', 'FIS-10', 'Mata pelajaran Fisika');

  -- =========================================
-- DATA AWAL TEACHERS & STAFF
-- =========================================

-- Link ke user dengan role Guru di atas
INSERT IGNORE INTO teachers (user_id, full_name, specialization, photo_url)
VALUES (
  (SELECT id FROM users WHERE email = 'guru@sekolah.sch.id' LIMIT 1),
  'Guru Matematika',
  'Matematika',
  NULL
);

-- Staff (contoh kepala sekolah & TU)
INSERT INTO staff (name, position, photo_url, sort_order)
SELECT seed.name, seed.position, NULL, seed.sort_order
FROM (
  SELECT 'Kepala Sekolah'   AS name, 'Kepala Sekolah'   AS position, 1 AS sort_order
  UNION ALL SELECT 'Staf Tata Usaha', 'Tata Usaha', 2
) AS seed
WHERE NOT EXISTS (SELECT 1 FROM staff);

-- USE school_elearning;

-- ALTER TABLE' hero_images'
--   ADD COLUMN duration_seconds INT UNSIGNED NOT NULL DEFAULT 5;


--   ALTER TABLE 'settings'
--   ADD COLUMN logo_url VARCHAR(255) NULL;
