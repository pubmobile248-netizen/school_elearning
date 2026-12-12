import { getPool } from "../config/db.js";

export async function listTeachers(req, res) {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      `SELECT
         t.id,
         t.user_id,
         t.full_name,
         t.nick_name,
         t.employee_number,
         t.birth_place,
         t.birth_date,
         t.gender,
         t.religion,
         t.specialization,
         t.nationality,
         t.hobbies,
         t.last_school,
         t.achievements,
         t.address,
         t.phone_number,
         t.photo_url,
         u.name AS user_name,
         u.email,
         r.name AS role
       FROM teachers t
       JOIN users u ON t.user_id = u.id
       JOIN roles r ON u.role_id = r.id
       ORDER BY t.id ASC`
    );
    return res.json(rows);
  } catch {
    return res.status(500).json({ message: "Failed to fetch teachers" });
  }
}

export async function createTeacher(req, res) {
  try {
    const {
      userId,
      fullName,
      nickName,
      employeeNumber,
      birthPlace,
      birthDate,
      gender,
      religion,
      specialization,
      nationality,
      hobbies,
      lastSchool,
      achievements,
      address,
      phoneNumber
    } = req.body;
    if (!userId) {
      return res.status(400).json({ message: "userId is required" });
    }

    const pool = getPool();
    const [userRows] = await pool.query(
      `SELECT u.id, u.name, r.name AS role
       FROM users u
       JOIN roles r ON u.role_id = r.id
       WHERE u.id = $1
       LIMIT 1`,
      [userId]
    );
    const user = userRows[0];
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    if (user.role !== "Guru") {
      return res
        .status(400)
        .json({ message: "Only users with role Guru can be teachers" });
    }

    const file = req.file;
    const photoUrl = file ? `uploads/${file.filename}` : null;

    const [existing] = await pool.query(
      "SELECT id FROM teachers WHERE user_id = $1 LIMIT 1",
      [userId]
    );
    if (existing[0]) {
      return res
        .status(400)
        .json({ message: "Teacher profile for this user already exists" });
    }

    if (employeeNumber) {
      const [dup] = await pool.query(
        "SELECT id FROM teachers WHERE employee_number = $1 LIMIT 1",
        [employeeNumber]
      );
      if (dup[0]) {
        return res
          .status(400)
          .json({ message: "Nomor Induk Pegawai sudah digunakan oleh guru lain" });
      }
    }

    const [result] = await pool.query(
      `INSERT INTO teachers
       (user_id, full_name, nick_name, employee_number, birth_place, birth_date, gender, religion,
        specialization, nationality, hobbies, last_school, achievements, address, phone_number, photo_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16) RETURNING id`,
      [
        userId,
        fullName || user.name,
        nickName || null,
        employeeNumber || null,
        birthPlace || null,
        birthDate || null,
        gender || null,
        religion || null,
        specialization || null,
        nationality || null,
        hobbies || null,
        lastSchool || null,
        achievements || null,
        address || null,
        phoneNumber || null,
        photoUrl
      ]
    );
    return res.status(201).json({ id: result.insertId });
  } catch {
    return res.status(500).json({ message: "Failed to create teacher" });
  }
}

export async function updateTeacher(req, res) {
  try {
    const { id } = req.params;
    const {
      fullName,
      nickName,
      employeeNumber,
      birthPlace,
      birthDate,
      gender,
      religion,
      specialization,
      nationality,
      hobbies,
      lastSchool,
      achievements,
      address,
      phoneNumber
    } = req.body;
    const file = req.file;
    const photoUrl = file ? `uploads/${file.filename}` : null;
    const pool = getPool();

    const [rows] = await pool.query(
      "SELECT * FROM teachers WHERE id = $1 LIMIT 1",
      [id]
    );
    if (!rows[0]) {
      return res.status(404).json({ message: "Teacher not found" });
    }

    const prev = rows[0];
    const nextFullName =
      fullName !== undefined && fullName !== "" ? fullName : prev.full_name;
    const nextNick =
      nickName !== undefined ? nickName : prev.nick_name;
    const nextEmp =
      employeeNumber !== undefined ? employeeNumber : prev.employee_number;
    const nextBirthPlace =
      birthPlace !== undefined ? birthPlace : prev.birth_place;
    const nextBirthDate =
      birthDate !== undefined ? birthDate : prev.birth_date;
    const nextGender =
      gender !== undefined ? gender : prev.gender;
    const nextReligion =
      religion !== undefined ? religion : prev.religion;
    const nextSpec =
      specialization !== undefined
        ? specialization
        : prev.specialization;
    const nextNationality =
      nationality !== undefined ? nationality : prev.nationality;
    const nextHobbies = hobbies !== undefined ? hobbies : prev.hobbies;
    const nextLastSchool =
      lastSchool !== undefined ? lastSchool : prev.last_school;
    const nextAchievements =
      achievements !== undefined ? achievements : prev.achievements;
    const nextAddress = address !== undefined ? address : prev.address;
    const nextPhone =
      phoneNumber !== undefined ? phoneNumber : prev.phone_number;
    const nextPhoto = photoUrl || prev.photo_url;

    if (nextEmp) {
      const [dup] = await pool.query(
        "SELECT id FROM teachers WHERE employee_number = $1 AND id <> $2 LIMIT 1",
        [nextEmp, id]
      );
      if (dup[0]) {
        return res
          .status(400)
          .json({ message: "Nomor Induk Pegawai sudah digunakan oleh guru lain" });
      }
    }

    await pool.query(
      `UPDATE teachers
       SET full_name = $1,
           nick_name = $2,
           employee_number = $3,
           birth_place = $4,
           birth_date = $5,
           gender = $6,
           religion = $7,
           specialization = $8,
           nationality = $9,
           hobbies = $10,
           last_school = $11,
           achievements = $12,
           address = $13,
           phone_number = $14,
           photo_url = $15
       WHERE id = $16`,
      [
        nextFullName,
        nextNick,
        nextEmp,
        nextBirthPlace,
        nextBirthDate,
        nextGender,
        nextReligion,
        nextSpec,
        nextNationality,
        nextHobbies,
        nextLastSchool,
        nextAchievements,
        nextAddress,
        nextPhone,
        nextPhoto,
        id
      ]
    );

    return res.json({ message: "Teacher updated" });
  } catch {
    return res.status(500).json({ message: "Failed to update teacher" });
  }
}

export async function deleteTeacher(req, res) {
  try {
    const { id } = req.params;
    const pool = getPool();
    await pool.query("DELETE FROM teachers WHERE id = $1", [id]);
    return res.json({ message: "Teacher deleted" });
  } catch {
    return res.status(500).json({ message: "Failed to delete teacher" });
  }
}
