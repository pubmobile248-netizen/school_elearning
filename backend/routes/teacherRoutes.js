import { Router } from "express";
import {
  createTeacher,
  deleteTeacher,
  listTeachers,
  updateTeacher
} from "../controllers/teacherController.js";
import {
  adminMiddleware,
  authMiddleware
} from "../middlewares/authMiddleware.js";
import { upload } from "../utils/upload.js";

const router = Router();

router.get("/", listTeachers);
router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  upload.single("photo"),
  createTeacher
);
router.put(
  "/:id",
  authMiddleware,
  adminMiddleware,
  upload.single("photo"),
  updateTeacher
);
router.delete("/:id", authMiddleware, adminMiddleware, deleteTeacher);

export default router;

