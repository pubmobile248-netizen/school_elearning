import { Router } from "express";
import {
  adminMiddleware,
  authMiddleware
} from "../middlewares/authMiddleware.js";
import {
  createHeroImage,
  deleteHeroImage,
  listHeroImages,
  updateHeroImage
} from "../controllers/heroController.js";
import { upload } from "../utils/upload.js";

const router = Router();

router.get("/", listHeroImages);
router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  upload.single("image"),
  createHeroImage
);
router.put(
  "/:id",
  authMiddleware,
  adminMiddleware,
  upload.single("image"),
  updateHeroImage
);
router.delete("/:id", authMiddleware, adminMiddleware, deleteHeroImage);

export default router;

