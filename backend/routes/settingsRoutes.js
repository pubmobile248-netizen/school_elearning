import { Router } from "express";
import {
  adminMiddleware,
  authMiddleware
} from "../middlewares/authMiddleware.js";
import {
  getSettings,
  updateSettings
} from "../controllers/settingsController.js";
import { upload } from "../utils/upload.js";

const router = Router();

router.get("/", getSettings);
router.put(
  "/",
  authMiddleware,
  adminMiddleware,
  upload.fields([
    { name: "logo", maxCount: 1 },
    { name: "dashboardBg", maxCount: 1 },
    { name: "profileExtraMedia", maxCount: 1 }
  ]),
  updateSettings
);

export default router;
