import {
  createUser,
  deleteUser,
  getAllUsers,
  updateUserActive,
  findUserByEmail
} from "../models/userModel.js";
import { getPool } from "../config/db.js";
import xlsx from "xlsx";

// Helper untuk mengambil nilai kolom dari beberapa kemungkinan nama header
// - keys berisi daftar nama header yang mungkin dipakai di Excel
// - Fungsi ini menormalkan nama kolom (lowercase, buang spasi) dan
//   mengembalikan nilai pertama yang tidak kosong
function pickField(row, keys) {
  const targets = keys.map((k) =>
    String(k).toLowerCase().replace(/\s+/g, "").trim()
  );
  const entries = Object.entries(row || {});
  for (const [key, value] of entries) {
    if (value === undefined || value === null) continue;
    const normKey = String(key).toLowerCase().replace(/\s+/g, "").trim();
    if (!targets.includes(normKey)) continue;
    const str = String(value).trim();
    if (str !== "") return value;
  }
  return "";
}

export async function listUsers(req, res) {
  try {
    const users = await getAllUsers();
    return res.json(users);
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch users" });
  }
}

// Membuat satu user baru berdasarkan body request (bukan dari Excel)
export async function createUserController(req, res) {
  try {
    const { name, email, password, roleId, classId } = req.body;
    if (!name || !email || !password || !roleId) {
      return res.status(400).json({ message: "Missing required fields" });
    }
    const id = await createUser({ name, email, password, roleId, classId });
    return res.status(201).json({ id });
  } catch (err) {
    return res.status(500).json({ message: "Failed to create user" });
  }
}

// Menghapus user berdasarkan id
export async function deleteUserController(req, res) {
  try {
    const { id } = req.params;
    await deleteUser(id);
    return res.json({ message: "User deleted" });
  } catch (err) {
    return res.status(500).json({ message: "Failed to delete user" });
  }
}

// Mengubah status aktif/nonaktif user
export async function updateUserActiveController(req, res) {
  try {
    const { id } = req.params;
    const { isActive } = req.body || {};
    const active =
      isActive === true ||
      isActive === "true" ||
      isActive === 1 ||
      isActive === "1";
    const inactive =
      isActive === false ||
      isActive === "false" ||
      isActive === 0 ||
      isActive === "0";
    if (!active && !inactive) {
      return res
        .status(400)
        .json({ message: "Parameter isActive tidak valid" });
    }
    await updateUserActive(id, active);
    return res.json({ message: "User active status updated" });
  } catch (err) {
    return res.status(500).json({ message: "Failed to update user status" });
  }
}

// Mengimpor user dari file Excel, sekaligus membuat profil murid/guru
// Berdasarkan kolom role:
// - Admin: hanya buat record di tabel users
// - Murid: buat users + students
// - Guru : buat users + teachers
export async function importUsersExcelController(req, res) {
  try {
    const file = req.file;
    if (!file) {
      return res.status(400).json({ message: "File Excel wajib diunggah" });
    }

    // Baca workbook dan ambil sheet pertama
    const wb = xlsx.readFile(file.path);
    const sheetName = wb.SheetNames[0];
    if (!sheetName) {
      return res.status(400).json({ message: "Sheet Excel tidak ditemukan" });
    }
    const sheet = wb.Sheets[sheetName];
    const rows = xlsx.utils.sheet_to_json(sheet, { defval: "" });
    if (!Array.isArray(rows) || rows.length === 0) {
      return res
        .status(400)
        .json({ message: "Sheet Excel kosong atau tidak ada data" });
    }

    const pool = getPool();

    // Ambil semua role dan buat map:
    // - roleIdByName: nama role (lowercase) -> id
    // - roleNameById: id -> nama role (lowercase)
    const [roleRows] = await pool.query("SELECT id, name FROM roles");
    const roleIdByName = new Map(
      roleRows.map((r) => [String(r.name).toLowerCase(), r.id])
    );
    const roleNameById = new Map(
      roleRows.map((r) => [r.id, String(r.name).toLowerCase()])
    );

    // Ambil semua kelas dan buat map nama kelas -> id
    const [classRows] = await pool.query("SELECT id, name FROM classes");
    const classIdByName = new Map(
      classRows.map((c) => [String(c.name).toLowerCase(), c.id])
    );

    let created = 0;
    let skipped = 0;
    const errors = [];

    // Proses setiap baris data di Excel
    for (let idx = 0; idx < rows.length; idx++) {
      const r = rows[idx];
      const rowNumber = idx + 2;

      // Data akun umum (wajib)
      const name = pickField(r, ["Nama", "Name", "nama", "name"]);
      const email = pickField(r, ["Email", "email", "Mail", "mail"]);
      const password = pickField(r, ["Password", "password"]);
      const roleRaw = pickField(r, [
        "Role",
        "role",
        "RoleName",
        "roleName",
        "Role_Id",
        "role_id",
        "RoleId",
        "roleId"
      ]);
      const classRaw = pickField(r, [
        "Kelas",
        "kelas",
        "Class",
        "class",
        "ClassName",
        "className",
        "ClassId",
        "classId"
      ]);

      // Data profil murid (opsional, hanya dipakai jika role murid)
      const fullNameStudent = pickField(r, [
        "FullName",
        "fullName",
        "full_name",
        "Nama Lengkap",
        "nama lengkap",
        "Nama Lengkap Murid",
        "nama lengkap murid",
        "Nama Lengkap Siswa",
        "nama lengkap siswa",
        "Nama Murid",
        "nama murid",
        "Nama Siswa",
        "nama siswa"
      ]);
      const nickNameStudent = pickField(r, [
        "NickName",
        "Nick_Name",
        "nickName",
        "nick_name",
        "Nama Panggilan",
        "nama panggilan"
      ]);
      const studentNumber = pickField(r, [
        "StudentNumber",
        "Student_Number",
        "studentNumber",
        "student_number",
        "NIS",
        "nis",
        "NISN",
        "nisn",
        "No Induk Siswa",
        "no induk siswa",
        "No Induk",
        "no induk",
        "Nomor Induk",
        "nomor induk"
      ]);
      const birthPlaceStudent = pickField(r, [
        "BirthPlace",
        "Birth_Place",
        "birthPlace",
        "birth_place",
        "Tempat Lahir",
        "tempat lahir"
      ]);
      const birthDateStudent = pickField(r, [
        "BirthDate",
        "Birth_Date",
        "birthDate",
        "birth_date",
        "Tanggal Lahir",
        "tanggal lahir"
      ]);
      const genderStudent = pickField(r, [
        "Gender",
        "gender",
        "Jenis Kelamin",
        "jenis kelamin"
      ]);
      const religionStudent = pickField(r, [
        "Religion",
        "religion",
        "Agama",
        "agama"
      ]);
      const childOrderRaw = pickField(r, [
        "ChildOrder",
        "Child_Order",
        "childOrder",
        "child_order",
        "Anak Ke",
        "anak ke"
      ]);
      const parentName = pickField(r, [
        "ParentName",
        "Parent_Name",
        "parentName",
        "parent_name",
        "Nama Orang Tua",
        "Nama Orang Tua/Wali",
        "nama orang tua",
        "nama orang tua/wali",
        "Nama Ayah",
        "nama ayah",
        "Nama Ibu",
        "nama ibu"
      ]);
      const parentAddress = pickField(r, [
        "ParentAddress",
        "Parent_Address",
        "parentAddress",
        "parent_address",
        "Alamat Orang Tua",
        "alamat orang tua"
      ]);
      const parentPhone = pickField(r, [
        "ParentPhone",
        "Parent_Phone",
        "parentPhone",
        "parent_phone",
        "No HP Orang Tua",
        "no hp orang tua"
      ]);

      // Data profil guru (opsional, hanya dipakai jika role guru)
      const fullNameTeacher = pickField(r, [
        "FullNameGuru",
        "fullNameGuru",
        "Nama Lengkap Guru",
        "nama lengkap guru"
      ]);
      const nickNameTeacher = pickField(r, [
        "NickNameGuru",
        "nickNameGuru",
        "Nama Panggilan Guru",
        "nama panggilan guru"
      ]);
      const employeeNumber = pickField(r, [
        "EmployeeNumber",
        "Employee_Number",
        "employeeNumber",
        "employee_number",
        "NIP",
        "nip"
      ]);
      const birthPlaceTeacher = pickField(r, [
        "BirthPlaceGuru",
        "birthPlaceGuru",
        "Tempat Lahir Guru",
        "tempat lahir guru"
      ]);
      const birthDateTeacher = pickField(r, [
        "BirthDateGuru",
        "birthDateGuru",
        "Tanggal Lahir Guru",
        "tanggal lahir guru"
      ]);
      const genderTeacher = pickField(r, [
        "GenderGuru",
        "genderGuru",
        "Jenis Kelamin Guru",
        "jenis kelamin guru"
      ]);
      const religionTeacher = pickField(r, [
        "ReligionGuru",
        "religionGuru",
        "Agama Guru",
        "agama guru"
      ]);
      const phoneNumberTeacher = pickField(r, [
        "PhoneNumberGuru",
        "phoneNumberGuru",
        "No HP Guru",
        "no hp guru"
      ]);
      const addressTeacher = pickField(r, [
        "AddressGuru",
        "addressGuru",
        "Alamat Guru",
        "alamat guru"
      ]);

      // Validasi kolom wajib
      if (!name || !email || !password || !roleRaw) {
        skipped++;
        errors.push({
          row: rowNumber,
          message: "Kolom wajib (Nama, Email, Password, Role) tidak lengkap"
        });
        continue;
      }

      // Cek apakah email sudah pernah dipakai
      const existing = await findUserByEmail(email);
      if (existing) {
        skipped++;
        errors.push({
          row: rowNumber,
          message: "Email sudah terdaftar, dilewati"
        });
        continue;
      }

      // Tentukan roleId berdasarkan nilai role di Excel
      let roleId = null;
      if (typeof roleRaw === "number") {
        roleId = roleRaw;
      } else {
        const key = String(roleRaw).toLowerCase().trim();
        roleId = roleIdByName.get(key) ?? null;
      }
      if (!roleId) {
        skipped++;
        errors.push({
          row: rowNumber,
          message: "Role tidak dikenali"
        });
        continue;
      }

      // Tentukan classId (opsional, bisa dari nama kelas atau id)
      let classId = null;
      if (classRaw !== "" && classRaw !== null && classRaw !== undefined) {
        if (typeof classRaw === "number") {
          classId = classRaw;
        } else {
          const classKey = String(classRaw).toLowerCase().trim();
          classId = classIdByName.get(classKey) ?? null;
        }
      }

      let userId = null;

      try {
        // Buat record user utama terlebih dahulu
        userId = await createUser({
          name,
          email,
          password,
          roleId,
          classId
        });

        const roleNameLower = roleNameById.get(roleId) || "";

        // Jika role murid, buat / lengkapi profil di tabel students
        if (
          roleNameLower === "murid" ||
          roleNameLower === "student" ||
          roleNameLower === "siswa" ||
          roleNameLower === "pelajar"
        ) {
          const childOrder =
            childOrderRaw !== ""
              ? Number(childOrderRaw)
              : null;

          // Pastikan NIS tidak duplikat
          if (studentNumber) {
            const [dup] = await pool.query(
              "SELECT id FROM students WHERE student_number = $1 LIMIT 1",
              [studentNumber]
            );
            if (dup[0]) {
              throw new Error("Nomor Induk sudah digunakan oleh murid lain");
            }
          }

          await pool.query(
            `INSERT INTO students
             (user_id, full_name, nick_name, student_number, birth_place, birth_date,
              gender, religion, child_order, parent_name, parent_address, parent_phone)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
            [
              userId,
              fullNameStudent || name,
              nickNameStudent || null,
              studentNumber || null,
              birthPlaceStudent || null,
              birthDateStudent || null,
              genderStudent || null,
              religionStudent || null,
              childOrder,
              parentName || null,
              parentAddress || null,
              parentPhone || null
            ]
          );

          // Sinkronkan class_id di tabel users jika ada kelas
          if (classId !== null && classId !== undefined) {
            await pool.query("UPDATE users SET class_id = $1 WHERE id = $2", [
              classId ? Number(classId) : null,
              userId
            ]);
          }
        // Jika role guru, buat profil di tabel teachers
        } else if (
          roleNameLower === "guru" ||
          roleNameLower === "teacher" ||
          roleNameLower === "pengajar"
        ) {
          // Pastikan NIP tidak duplikat
          if (employeeNumber) {
            const [dup] = await pool.query(
              "SELECT id FROM teachers WHERE employee_number = $1 LIMIT 1",
              [employeeNumber]
            );
            if (dup[0]) {
              throw new Error(
                "Nomor Induk Pegawai sudah digunakan oleh guru lain"
              );
            }
          }

          await pool.query(
            `INSERT INTO teachers
             (user_id, full_name, nick_name, employee_number, birth_place, birth_date, gender, religion,
              specialization, nationality, hobbies, last_school, achievements, address, phone_number, photo_url)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)`,
            [
              userId,
              fullNameTeacher || name,
              nickNameTeacher || null,
              employeeNumber || null,
              birthPlaceTeacher || null,
              birthDateTeacher || null,
              genderTeacher || null,
              religionTeacher || null,
              null,
              null,
              null,
              null,
              null,
              addressTeacher || null,
              phoneNumberTeacher || null,
              null
            ]
          );
        }

        created++;
      } catch (e) {
        // Jika terjadi error pada baris ini, catat sebagai skipped
        skipped++;
        errors.push({
          row: rowNumber,
          message: e.message || "Gagal membuat user atau profil"
        });
        // Jika user sudah terlanjur dibuat tapi profil gagal,
        // hapus kembali agar data tidak menggantung
        if (userId) {
          try {
            await pool.query("DELETE FROM users WHERE id = $1", [userId]);
          } catch {
          }
        }
      }
    }

    return res.json({
      created,
      skipped,
      errors
    });
  } catch (err) {
    return res.status(500).json({ message: "Gagal impor user dari Excel" });
  }
}
