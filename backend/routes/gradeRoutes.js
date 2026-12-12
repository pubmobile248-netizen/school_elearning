import { Router } from "express";
import { authMiddleware, guruMiddleware } from "../middlewares/authMiddleware.js";
import { getGradesByStudent, getReportByClass } from "../controllers/gradeController.js";

const router = Router();

router.get("/class/:classId", authMiddleware, guruMiddleware, getReportByClass);
router.get("/student/:studentId", authMiddleware, getGradesByStudent);

export default router;
