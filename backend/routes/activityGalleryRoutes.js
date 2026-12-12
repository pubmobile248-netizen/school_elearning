import { Router } from "express";
import {
  adminMiddleware,
  authMiddleware
} from "../middlewares/authMiddleware.js";
import {
  createGalleryItem,
  deleteGalleryItem,
  listGallery,
  updateGalleryItem
} from "../controllers/activityGalleryController.js";
import { upload } from "../utils/upload.js";

const router = Router();

router.get("/", listGallery);
router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  upload.single("image"),
  createGalleryItem
);
router.put(
  "/:id",
  authMiddleware,
  adminMiddleware,
  upload.single("image"),
  updateGalleryItem
);
router.delete("/:id", authMiddleware, adminMiddleware, deleteGalleryItem);

export default router;

