import { Router } from "express";
import {
  authMiddleware,
  guruMiddleware
} from "../middlewares/authMiddleware.js";
import {
  createMaterial,
  listMaterials,
  deleteMaterial
} from "../controllers/materialController.js";
import { upload } from "../utils/upload.js";

const router = Router();

router.get("/", authMiddleware, listMaterials);
router.post(
  "/",
  authMiddleware,
  guruMiddleware,
  upload.single("file"),
  createMaterial
);
router.delete(
  "/:id",
  authMiddleware,
  guruMiddleware,
  deleteMaterial
);

export default router;
