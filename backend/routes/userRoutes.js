import { Router } from "express";
import {
  createUserController,
  deleteUserController,
  listUsers,
  updateUserActiveController,
  importUsersExcelController
} from "../controllers/userController.js";
import {
  adminMiddleware,
  authMiddleware
} from "../middlewares/authMiddleware.js";
import { upload } from "../utils/upload.js";

const router = Router();

router.get("/", authMiddleware, adminMiddleware, listUsers);
router.post("/", authMiddleware, adminMiddleware, createUserController);
router.delete("/:id", authMiddleware, adminMiddleware, deleteUserController);
router.put("/:id/active", authMiddleware, adminMiddleware, updateUserActiveController);
router.post(
  "/import",
  authMiddleware,
  adminMiddleware,
  upload.single("file"),
  importUsersExcelController
);

export default router;
