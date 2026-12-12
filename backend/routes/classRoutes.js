import { Router } from "express";
import {
  authMiddleware,
  adminMiddleware
} from "../middlewares/authMiddleware.js";
import {
  createClass,
  deleteClass,
  listClasses,
  updateClass
} from "../controllers/classController.js";

const router = Router();

router.get("/", listClasses);
router.post("/", authMiddleware, adminMiddleware, createClass);
router.put("/:id", authMiddleware, adminMiddleware, updateClass);
router.delete("/:id", authMiddleware, adminMiddleware, deleteClass);

export default router;

