import { getPool } from "../config/db.js";

export async function listStudents(req, res) {
  try {
    const { classId } = req.query;
    const pool = getPool();
    const params = [];
    let sql = `
      SELECT s.*,
             u.name AS user_name,
             u.email AS user_email,
             u.class_id AS user_class_id,
             c.name AS class_name
      FROM students s
      JOIN users u ON s.user_id = u.id
      LEFT JOIN classes c ON u.class_id = c.id
    `;
    if (classId) {
      sql += " WHERE u.class_id = $1";
      params.push(Number(classId));
    }
    sql += " ORDER BY u.name ASC, s.id ASC";
    const [rows] = await pool.query(sql, params);
    return res.json(rows);
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch students" });
  }
}

export async function createOrUpdateStudent(req, res) {
  try {
    const {
      userId,
      fullName,
      nickName,
      studentNumber,
      birthPlace,
      birthDate,
      gender,
      religion,
      childOrder,
      parentName,
      parentAddress,
      parentPhone,
      classId
    } = req.body || {};

    if (!userId) {
      return res.status(400).json({ message: "userId is required" });
    }
    const pool = getPool();

    // ensure user exists
    const [users] = await pool.query(
      "SELECT id, class_id FROM users WHERE id = $1 LIMIT 1",
      [userId]
    );
    const user = users[0];
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const [existing] = await pool.query(
      "SELECT id FROM students WHERE user_id = $1 LIMIT 1",
      [userId]
    );

    if (studentNumber) {
      const [dup] = await pool.query(
        "SELECT id FROM students WHERE student_number = $1 AND user_id <> $2 LIMIT 1",
        [studentNumber, userId]
      );
      if (dup[0]) {
        return res
          .status(400)
          .json({ message: "Nomor Induk sudah digunakan oleh murid lain" });
      }
    }

    const data = {
      full_name: fullName || null,
      nick_name: nickName || null,
      student_number: studentNumber || null,
      birth_place: birthPlace || null,
      birth_date: birthDate || null,
      gender: gender || null,
      religion: religion || null,
      child_order: childOrder ? Number(childOrder) : null,
      parent_name: parentName || null,
      parent_address: parentAddress || null,
      parent_phone: parentPhone || null
    };

    if (existing[0]) {
      const id = existing[0].id;
      await pool.query(
        `UPDATE students
         SET full_name = $1, nick_name = $2, student_number = $3, birth_place = $4, birth_date = $5,
             gender = $6, religion = $7, child_order = $8, parent_name = $9, parent_address = $10, parent_phone = $11
         WHERE id = $12`,
        [
          data.full_name,
          data.nick_name,
          data.student_number,
          data.birth_place,
          data.birth_date,
          data.gender,
          data.religion,
          data.child_order,
          data.parent_name,
          data.parent_address,
          data.parent_phone,
          id
        ]
      );
      if (classId !== undefined) {
        await pool.query("UPDATE users SET class_id = $1 WHERE id = $2", [
          classId ? Number(classId) : null,
          userId
        ]);
      }
      return res.json({ message: "Student profile updated" });
    }

    const [result] = await pool.query(
      `INSERT INTO students
       (user_id, full_name, nick_name, student_number, birth_place, birth_date,
        gender, religion, child_order, parent_name, parent_address, parent_phone)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING id`,
      [
        userId,
        data.full_name,
        data.nick_name,
        data.student_number,
        data.birth_place,
        data.birth_date,
        data.gender,
        data.religion,
        data.child_order,
        data.parent_name,
        data.parent_address,
        data.parent_phone
      ]
    );
    if (classId !== undefined) {
      await pool.query("UPDATE users SET class_id = $1 WHERE id = $2", [
        classId ? Number(classId) : null,
        userId
      ]);
    }
    return res.status(201).json({ id: result.insertId });
  } catch (err) {
    return res.status(500).json({ message: "Failed to save student profile" });
  }
}
