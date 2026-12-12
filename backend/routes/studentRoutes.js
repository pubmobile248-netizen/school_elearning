import { Router } from "express";
import { authMiddleware, adminMiddleware, guruMiddleware } from "../middlewares/authMiddleware.js";
import { listStudents, createOrUpdateStudent } from "../controllers/studentController.js";

const router = Router();

router.get("/", authMiddleware, listStudents);
router.post("/", authMiddleware, (req, res, next) => {
  if (req.user.role === "Admin" || req.user.role === "Guru") return next();
  return res.status(403).json({ message: "Forbidden" });
}, createOrUpdateStudent);

export default router;
