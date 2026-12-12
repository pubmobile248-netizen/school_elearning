import { Router } from "express";
import {
  createActivity,
  deleteActivity,
  listActivities,
  updateActivity
} from "../controllers/activityController.js";
import {
  adminMiddleware,
  authMiddleware
} from "../middlewares/authMiddleware.js";
import { upload } from "../utils/upload.js";

const router = Router();

router.get("/", listActivities);
router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  upload.fields([
    { name: "video", maxCount: 1 },
    { name: "cover", maxCount: 1 }
  ]),
  createActivity
);
router.put(
  "/:id",
  authMiddleware,
  adminMiddleware,
  upload.fields([
    { name: "video", maxCount: 1 },
    { name: "cover", maxCount: 1 }
  ]),
  updateActivity
);
router.delete("/:id", authMiddleware, adminMiddleware, deleteActivity);

export default router;
