import { getPool } from "../config/db.js";

export async function createAssignment(req, res) {
  try {
    const b = req.body || {};
    const title = (b.title || "").toString().trim();
    const description = (b.description || "").toString();
    const classId =
      parseInt(
        (b.classId ?? b.class_id ?? b.selectedClassId ?? b.class ?? "").toString(),
        10
      ) || 0;
    const subjectId =
      parseInt(
        (b.subjectId ?? b.subject_id ?? b.selectedSubjectId ?? b.subject ?? "").toString(),
        10
      ) || 0;
    const type = (b.type || "").toString().trim() || "essay";
    const startDate = b.startDate ?? b.start_date ?? null;
    const dueDate = b.dueDate ?? b.due_date ?? null;
    const contentHtml = b.contentHtml ?? b.content_html ?? null;
    const durationMinutesRaw = b.durationMinutes ?? b.duration_minutes ?? null;
    const durationMinutes =
      durationMinutesRaw !== null && durationMinutesRaw !== undefined && String(durationMinutesRaw) !== ""
        ? Number(durationMinutesRaw)
        : null;
    const passScoreRaw = b.passScore ?? b.pass_score ?? null;
    const passScore =
      passScoreRaw !== null && passScoreRaw !== undefined && String(passScoreRaw) !== ""
        ? Math.max(0, Math.min(100, Number(passScoreRaw)))
        : null;

    const missing = [];
    if (!title) missing.push("title");
    if (!classId) missing.push("classId");
    if (!subjectId) missing.push("subjectId");
    if (!type) missing.push("type");
    if (missing.length > 0) {
      return res
        .status(400)
        .json({ message: `Missing required fields: ${missing.join(", ")}` });
    }

    const filePath = req.file ? `uploads/${req.file.filename}` : null;
    const groupKey = b.groupKey ?? b.group_key ?? null;
    const pool = getPool();
    const [result] = await pool.query(
      "INSERT INTO assignments (title, description, class_id, subject_id, type, start_date, due_date, teacher_id, file_path, content_html, duration_minutes, pass_score, group_key) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) RETURNING id",
      [
        title,
        description,
        classId,
        subjectId,
        type,
        startDate || null,
        dueDate || null,
        req.user.id,
        filePath,
        contentHtml || null,
        durationMinutes,
        passScore,
        groupKey
      ]
    );
    return res.status(201).json({ id: result.insertId });
  } catch (err) {
    return res.status(500).json({ message: "Failed to create assignment" });
  }
}

export async function deleteAssignment(req, res) {
  try {
    const { id } = req.params;
    const pool = getPool();
    const [rows] = await pool.query(
      "SELECT id, teacher_id FROM assignments WHERE id = $1 LIMIT 1",
      [id]
    );
    const asg = rows[0];
    if (!asg || asg.teacher_id !== req.user.id) {
      return res.status(404).json({ message: "Assignment not found" });
    }
    await pool.query("DELETE FROM answers WHERE assignment_id = $1", [id]);
    await pool.query("DELETE FROM questions WHERE assignment_id = $1", [id]);
    await pool.query("DELETE FROM assignments WHERE id = $1", [id]);
    return res.json({ message: "Assignment deleted" });
  } catch (err) {
    return res.status(500).json({ message: "Failed to delete assignment" });
  }
}

export async function updateAssignment(req, res) {
  try {
    const { id } = req.params;
    const b = req.body || {};
    const pool = getPool();
    const [rows] = await pool.query(
      "SELECT * FROM assignments WHERE id = $1 LIMIT 1",
      [id]
    );
    const prev = rows[0];
    if (!prev || prev.teacher_id !== req.user.id) {
      return res.status(404).json({ message: "Assignment not found" });
    }

    const applyToGroup = String(b.applyToGroup || "").toLowerCase() === "1";
    const title = b.title !== undefined ? String(b.title) : prev.title;
    const description =
      b.description !== undefined ? String(b.description) : prev.description;
    const subjectId =
      b.subjectId !== undefined && String(b.subjectId) !== ""
        ? Number(b.subjectId)
        : prev.subject_id;
    const type = b.type !== undefined ? String(b.type) : prev.type;
    const startDate =
      b.startDate !== undefined ? (b.startDate || null) : prev.start_date;
    const dueDate =
      b.dueDate !== undefined ? (b.dueDate || null) : prev.due_date;
    const contentHtml =
      b.contentHtml !== undefined ? b.contentHtml : prev.content_html;
    const durationMinutes =
      b.durationMinutes !== undefined && String(b.durationMinutes) !== ""
        ? Number(b.durationMinutes)
        : prev.duration_minutes;
    const passScore =
      b.passScore !== undefined && String(b.passScore) !== ""
        ? Math.max(0, Math.min(100, Number(b.passScore)))
        : prev.pass_score;
    const filePath = req.file ? `uploads/${req.file.filename}` : prev.file_path;

    const updateOne = async (assignId) =>
      pool.query(
      `UPDATE assignments
       SET title = $1,
           description = $2,
           subject_id = $3,
           type = $4,
           start_date = $5,
           due_date = $6,
           file_path = $7,
           content_html = $8,
           duration_minutes = $9,
           pass_score = $10
       WHERE id = $11`,
      [
        title,
        description,
        subjectId,
        type,
        startDate,
        dueDate,
        filePath,
        contentHtml,
        durationMinutes,
        passScore,
        assignId
      ]
    );
    if (applyToGroup && prev.group_key) {
      const [others] = await pool.query(
        "SELECT id FROM assignments WHERE group_key = $1 AND teacher_id = $2",
        [prev.group_key, req.user.id]
      );
      for (const row of others) {
        await updateOne(row.id);
      }
    } else {
      await updateOne(id);
    }

    return res.json({ message: "Assignment updated" });
  } catch (err) {
    return res.status(500).json({ message: "Failed to update assignment" });
  }
}
export async function listAssignments(req, res) {
  try {
    const pool = getPool();
    if (req.user && req.user.role === "Murid" && req.user.classId) {
      const [rows] = await pool.query(
        "SELECT a.*, c.name AS class_name, s.name AS subject_name FROM assignments a JOIN classes c ON a.class_id = c.id JOIN subjects s ON a.subject_id = s.id WHERE a.class_id = $1",
        [req.user.classId]
      );
      return res.json(rows);
    }
    let sql =
      "SELECT a.*, c.name AS class_name, s.name AS subject_name FROM assignments a JOIN classes c ON a.class_id = c.id JOIN subjects s ON a.subject_id = s.id";
    let params = [];
    // for guru/admin, add viewed flag if teacher context available
    if (req.user && (String(req.user.role).toLowerCase() === "guru" || String(req.user.role).toLowerCase() === "admin")) {
      sql =
        `SELECT a.*, c.name AS class_name, s.name AS subject_name,
                CASE WHEN v.teacher_id IS NULL THEN 0 ELSE 1 END AS viewed
         FROM assignments a
         JOIN classes c ON a.class_id = c.id
         JOIN subjects s ON a.subject_id = s.id
         LEFT JOIN assignment_teacher_views v
           ON v.assignment_id = a.id AND v.teacher_id = $1`;
      params = [req.user.id];
    }
    const [rows] = await pool.query(sql, params);
    return res.json(rows);
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch assignments" });
  }
}

export async function createQuestion(req, res) {
  try {
    const { assignmentId } = req.params;
    const {
      questionText,
      type,
      optionA,
      optionB,
      optionC,
      optionD,
      correctOption,
      sortOrder
    } = req.body;
    if (!assignmentId || !questionText || !type) {
      return res.status(400).json({ message: "Missing required fields" });
    }
    const pool = getPool();
    await pool.query(
      `INSERT INTO questions
       (assignment_id, question_text, type, option_a, option_b, option_c, option_d, correct_option, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        assignmentId,
        questionText,
        type,
        optionA || null,
        optionB || null,
        optionC || null,
        optionD || null,
        correctOption || null,
        sortOrder ? Number(sortOrder) : 0
      ]
    );
    return res.status(201).json({ message: "Question created" });
  } catch (err) {
    return res.status(500).json({ message: "Failed to create question" });
  }
}

export async function listQuestions(req, res) {
  try {
    const { assignmentId } = req.params;
    const pool = getPool();
    const [rows] = await pool.query(
      "SELECT * FROM questions WHERE assignment_id = $1 ORDER BY sort_order ASC, id ASC",
      [assignmentId]
    );
    return res.json(rows);
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch questions" });
  }
}

export async function updateQuestion(req, res) {
  try {
    const { id } = req.params;
    const {
      questionText,
      type,
      optionA,
      optionB,
      optionC,
      optionD,
      correctOption,
      sortOrder
    } = req.body;
    const pool = getPool();
    const [rows] = await pool.query("SELECT * FROM questions WHERE id = $1 LIMIT 1", [id]);
    if (!rows[0]) {
      return res.status(404).json({ message: "Question not found" });
    }
    const prev = rows[0];
    const nextText = questionText !== undefined ? questionText : prev.question_text;
    const nextType = type !== undefined ? type : prev.type;
    const nextA = optionA !== undefined ? optionA : prev.option_a;
    const nextB = optionB !== undefined ? optionB : prev.option_b;
    const nextC = optionC !== undefined ? optionC : prev.option_c;
    const nextD = optionD !== undefined ? optionD : prev.option_d;
    const nextKey = correctOption !== undefined ? correctOption : prev.correct_option;
    const nextSort = sortOrder !== undefined ? Number(sortOrder) : prev.sort_order;
    await pool.query(
      `UPDATE questions
       SET question_text = $1, type = $2, option_a = $3, option_b = $4, option_c = $5, option_d = $6, correct_option = $7, sort_order = $8
       WHERE id = $9`,
      [nextText, nextType, nextA, nextB, nextC, nextD, nextKey, nextSort, id]
    );
    return res.json({ message: "Question updated" });
  } catch (err) {
    return res.status(500).json({ message: "Failed to update question" });
  }
}

export async function deleteQuestion(req, res) {
  try {
    const { id } = req.params;
    const pool = getPool();
    await pool.query("DELETE FROM questions WHERE id = $1", [id]);
    return res.json({ message: "Question deleted" });
  } catch (err) {
    return res.status(500).json({ message: "Failed to delete question" });
  }
}

export async function createAnswer(req, res) {
  try {
    const { assignmentId } = req.params;
    const { questionId, answerText, selectedOption } = req.body;
    if (!questionId) {
      return res.status(400).json({ message: "questionId is required" });
    }
    const pool = getPool();
    // compute correctness for multiple choice
    let isCorrect = null;
    if (selectedOption) {
      const [qs] = await pool.query("SELECT type, correct_option FROM questions WHERE id = $1 LIMIT 1", [questionId]);
      const q = qs[0];
      if (q && q.type === "multiple_choice" && q.correct_option) {
        isCorrect = q.correct_option === selectedOption ? 1 : 0;
      }
    }
    await pool.query(
      "DELETE FROM answers WHERE assignment_id = $1 AND question_id = $2 AND student_id = $3",
      [assignmentId, questionId, req.user.id]
    );
    await pool.query(
      `INSERT INTO answers (assignment_id, question_id, student_id, answer_text, selected_option, is_correct)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        assignmentId,
        questionId,
        req.user.id,
        answerText || null,
        selectedOption || null,
        isCorrect
      ]
    );
    return res.status(201).json({ message: "Answer submitted" });
  } catch (err) {
    return res.status(500).json({ message: "Failed to submit answer" });
  }
}

export async function listAnswers(req, res) {
  try {
    const { assignmentId } = req.params;
    const pool = getPool();
    const [rows] = await pool.query(
      `SELECT a.id,
              a.assignment_id,
              a.question_id,
              a.student_id,
              a.answer_text,
              a.selected_option,
              a.created_at,
              u.name AS student_name,
              q.question_text,
              q.type AS question_type,
              a.is_correct,
              st.student_number,
              c.name AS class_name,
              s.name AS subject_name
       FROM answers a
       JOIN users u ON a.student_id = u.id
       JOIN questions q ON a.question_id = q.id
       JOIN assignments asg ON a.assignment_id = asg.id
       JOIN classes c ON asg.class_id = c.id
       JOIN subjects s ON asg.subject_id = s.id
       LEFT JOIN students st ON st.user_id = u.id
       WHERE a.assignment_id = $1
       ORDER BY a.created_at DESC, a.id DESC`,
      [assignmentId]
    );
    return res.json(rows);
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch answers" });
  }
}

export async function getStudentResult(req, res) {
  try {
    const { assignmentId } = req.params;
    const studentId = req.user.id;
    const pool = getPool();
    const [[asg]] = await pool.query(
      "SELECT id, teacher_id FROM assignments WHERE id = $1 LIMIT 1",
      [assignmentId]
    );
    if (!asg) {
      return res.status(404).json({ message: "Assignment not found" });
    }
    const [[answerMeta]] = await pool.query(
      "SELECT COUNT(*) AS cnt FROM answers WHERE assignment_id = $1 AND student_id = $2",
      [assignmentId, studentId]
    );
    const attempted = answerMeta?.cnt ? Number(answerMeta.cnt) > 0 : false;
    const [[meta]] = await pool.query(
      "SELECT COUNT(*) AS total, MAX(pass_score) AS pass_score FROM questions q JOIN assignments a ON q.assignment_id = a.id WHERE q.assignment_id = $1",
      [assignmentId]
    );
    const total = meta?.total ? Number(meta.total) : 0;
    const passScore = meta?.pass_score !== null && meta?.pass_score !== undefined ? Number(meta.pass_score) : null;
    const [[correctRow]] = await pool.query(
      `SELECT COUNT(*) AS correct
       FROM answers a
       JOIN questions q ON a.question_id = q.id
       WHERE a.assignment_id = $1 AND a.student_id = $2 AND q.type = 'multiple_choice' AND a.is_correct = 1`,
      [assignmentId, studentId]
    );
    const correct = correctRow?.correct ? Number(correctRow.correct) : 0;
    const score = total > 0 ? (100 / total) * correct : 0;
    const pass = passScore !== null ? score >= passScore : null;
    await pool.query(
      "DELETE FROM grades WHERE assignment_id = $1 AND student_id = $2",
      [assignmentId, studentId]
    );
    await pool.query(
      `INSERT INTO grades (assignment_id, student_id, score, graded_by)
       VALUES ($1, $2, $3, $4)
       `,
      [assignmentId, studentId, score, asg.teacher_id || null]
    );
    return res.json({ totalQuestions: total, correctAnswers: correct, score, pass, passScore, attempted });
  } catch (err) {
    return res.status(500).json({ message: "Failed to compute result" });
  }
}

export async function markViewed(req, res) {
  try {
    const { assignmentId } = req.params;
    const teacherId = req.user.id;
    const pool = getPool();
    await pool.query(
      "INSERT INTO assignment_teacher_views (assignment_id, teacher_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
      [assignmentId, teacherId]
    );
    return res.json({ message: "Viewed marked" });
  } catch (err) {
    return res.status(500).json({ message: "Failed to mark viewed" });
  }
}

export async function getGroupAssignments(req, res) {
  try {
    const { id } = req.params;
    const pool = getPool();
    const [rows] = await pool.query("SELECT * FROM assignments WHERE id = $1 LIMIT 1", [id]);
    const base = rows[0];
    if (!base || base.teacher_id !== req.user.id) {
      return res.status(404).json({ message: "Assignment not found" });
    }
    const key = base.group_key || null;
    if (!key) {
      return res.json([{ id: base.id, class_id: base.class_id }]);
    }
    const [grp] = await pool.query(
      `SELECT a.id, a.class_id, c.name AS class_name
       FROM assignments a
       JOIN classes c ON a.class_id = c.id
       WHERE a.group_key = $1 AND a.teacher_id = $2`,
      [key, req.user.id]
    );
    return res.json(grp);
  } catch (err) {
    return res.status(500).json({ message: "Failed to fetch group assignments" });
  }
}

export async function updateGroupClasses(req, res) {
  try {
    const { id } = req.params;
    const { classIds } = req.body || {};
    const targetIds = Array.isArray(classIds)
      ? classIds.map((x) => Number(x)).filter(Boolean)
      : [];
    const pool = getPool();
    const [rows] = await pool.query("SELECT * FROM assignments WHERE id = $1 LIMIT 1", [id]);
    const base = rows[0];
    if (!base || base.teacher_id !== req.user.id) {
      return res.status(404).json({ message: "Assignment not found" });
    }
    let key = base.group_key;
    if (!key) {
      key = `g${base.id}`;
      await pool.query("UPDATE assignments SET group_key = $1 WHERE id = $2", [key, base.id]);
    }
    const [current] = await pool.query(
      "SELECT * FROM assignments WHERE group_key = $1 AND teacher_id = $2",
      [key, req.user.id]
    );
    const currentByClass = new Map(current.map((a) => [a.class_id, a]));
    const currentClasses = new Set(current.map((a) => a.class_id));

    // add new classes
    for (const cid of targetIds) {
      if (!currentClasses.has(cid)) {
        const [ins] = await pool.query(
          `INSERT INTO assignments
           (title, description, class_id, subject_id, type, start_date, due_date, teacher_id, file_path, content_html, duration_minutes, pass_score, group_key)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) RETURNING id`,
          [
            base.title,
            base.description,
            cid,
            base.subject_id,
            base.type,
            base.start_date,
            base.due_date,
            base.teacher_id,
            base.file_path,
            base.content_html,
            base.duration_minutes,
            base.pass_score,
            key
          ]
        );
        // copy questions
        const newId = ins.insertId;
        const [qs] = await pool.query(
          "SELECT question_text, type, option_a, option_b, option_c, option_d, correct_option, sort_order FROM questions WHERE assignment_id = $1 ORDER BY sort_order, id",
          [base.id]
        );
        for (const q of qs) {
          await pool.query(
            `INSERT INTO questions
             (assignment_id, question_text, type, option_a, option_b, option_c, option_d, correct_option, sort_order)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
            [
              newId,
              q.question_text,
              q.type,
              q.option_a,
              q.option_b,
              q.option_c,
              q.option_d,
              q.correct_option,
              q.sort_order
            ]
          );
        }
      }
    }
    // remove classes not in target
    for (const [cid, a] of currentByClass.entries()) {
      if (!targetIds.includes(cid)) {
        await pool.query("DELETE FROM answers WHERE assignment_id = $1", [a.id]);
        await pool.query("DELETE FROM questions WHERE assignment_id = $1", [a.id]);
        await pool.query("DELETE FROM assignments WHERE id = $1", [a.id]);
      }
    }
    return res.json({ message: "Group classes updated" });
  } catch (err) {
    return res.status(500).json({ message: "Failed to update group classes" });
  }
}

export async function syncQuestionsToGroup(req, res) {
  try {
    const { id } = req.params;
    const pool = getPool();
    const [rows] = await pool.query("SELECT * FROM assignments WHERE id = $1 LIMIT 1", [id]);
    const base = rows[0];
    if (!base || base.teacher_id !== req.user.id) {
      return res.status(404).json({ message: "Assignment not found" });
    }
    if (!base.group_key) {
      return res.json({ message: "No group; nothing to sync" });
    }
    const [targets] = await pool.query(
      "SELECT id FROM assignments WHERE group_key = $1 AND teacher_id = $2 AND id <> $3",
      [base.group_key, req.user.id, base.id]
    );
    const [qs] = await pool.query(
      "SELECT question_text, type, option_a, option_b, option_c, option_d, correct_option, sort_order FROM questions WHERE assignment_id = $1 ORDER BY sort_order, id",
      [base.id]
    );
    for (const t of targets) {
      await pool.query("DELETE FROM answers WHERE assignment_id = $1", [t.id]);
      await pool.query("DELETE FROM questions WHERE assignment_id = $1", [t.id]);
      for (const q of qs) {
        await pool.query(
          `INSERT INTO questions
           (assignment_id, question_text, type, option_a, option_b, option_c, option_d, correct_option, sort_order)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
          [
            t.id,
            q.question_text,
            q.type,
            q.option_a,
            q.option_b,
            q.option_c,
            q.option_d,
            q.correct_option,
            q.sort_order
          ]
        );
      }
    }
    return res.json({ message: "Questions synced to group" });
  } catch (err) {
    return res.status(500).json({ message: "Failed to sync questions" });
  }
}
