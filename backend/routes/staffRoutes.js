import { Router } from "express";
import {
  createStaff,
  deleteStaff,
  listStaff,
  updateStaff
} from "../controllers/staffController.js";
import {
  adminMiddleware,
  authMiddleware
} from "../middlewares/authMiddleware.js";
import { upload } from "../utils/upload.js";

const router = Router();

router.get("/", listStaff);
router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  upload.single("photo"),
  createStaff
);
router.put(
  "/:id",
  authMiddleware,
  adminMiddleware,
  upload.single("photo"),
  updateStaff
);
router.delete("/:id", authMiddleware, adminMiddleware, deleteStaff);

export default router;

