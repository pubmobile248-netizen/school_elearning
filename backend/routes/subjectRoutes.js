import { Router } from "express";
import {
  authMiddleware,
  adminMiddleware
} from "../middlewares/authMiddleware.js";
import {
  createSubject,
  deleteSubject,
  listSubjects,
  updateSubject
} from "../controllers/subjectController.js";

const router = Router();

router.get("/", listSubjects);
router.post("/", authMiddleware, adminMiddleware, createSubject);
router.put("/:id", authMiddleware, adminMiddleware, updateSubject);
router.delete("/:id", authMiddleware, adminMiddleware, deleteSubject);

export default router;

