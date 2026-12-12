import { getPool } from "../config/db.js";

export async function getGradesByStudent(req, res) {
  try {
    const { studentId } = req.params;
    const pool = getPool();
    const [rows] = await pool.query(
      "SELECT g.*, a.title AS assignment_title, s.id AS subject_id, s.name AS subject_name FROM grades g JOIN assignments a ON g.assignment_id = a.id JOIN subjects s ON a.subject_id = s.id WHERE g.student_id = $1",
      [studentId]
    );
    return res.json(rows);
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch grades" });
  }
}

export async function getReportByClass(req, res) {
  try {
    const { classId } = req.params;
    const pool = getPool();
    const [rows] = await pool.query(
      `SELECT
         u.id AS student_id,
         u.name AS student_name,
         st.student_number,
         c.id AS class_id,
         c.name AS class_name,
         s.id AS subject_id,
         s.name AS subject_name,
         a.id AS assignment_id,
         a.title AS assignment_title,
         g.score
       FROM users u
       JOIN roles r ON u.role_id = r.id AND r.name = 'Murid'
       LEFT JOIN students st ON st.user_id = u.id
       LEFT JOIN classes c ON u.class_id = c.id
       LEFT JOIN grades g ON g.student_id = u.id
       LEFT JOIN assignments a ON g.assignment_id = a.id
       LEFT JOIN subjects s ON a.subject_id = s.id
       WHERE u.class_id = $1
       ORDER BY u.name ASC, s.name ASC, a.title ASC`,
      [classId]
    );
    return res.json(rows);
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch report data" });
  }
}
