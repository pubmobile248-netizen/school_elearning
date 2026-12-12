import { Router } from "express";
import {
  authMiddleware,
  guruMiddleware,
  muridMiddleware
} from "../middlewares/authMiddleware.js";
import {
  createAssignment,
  deleteAssignment,
  updateAssignment,
  listAssignments,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  listQuestions,
  createAnswer,
  listAnswers,
  getStudentResult,
  markViewed,
  getGroupAssignments,
  updateGroupClasses,
  syncQuestionsToGroup
} from "../controllers/assignmentController.js";
import { upload } from "../utils/upload.js";

const router = Router();

router.get("/", authMiddleware, listAssignments);
router.post(
  "/",
  authMiddleware,
  guruMiddleware,
  upload.single("file"),
  createAssignment
);
router.delete(
  "/:id",
  authMiddleware,
  guruMiddleware,
  deleteAssignment
);
router.put(
  "/:id",
  authMiddleware,
  guruMiddleware,
  upload.single("file"),
  updateAssignment
);
router.get(
  "/:assignmentId/questions",
  authMiddleware,
  listQuestions
);
router.post(
  "/:assignmentId/questions",
  authMiddleware,
  guruMiddleware,
  createQuestion
);
router.put(
  "/:assignmentId/questions/:id",
  authMiddleware,
  guruMiddleware,
  updateQuestion
);
router.delete(
  "/:assignmentId/questions/:id",
  authMiddleware,
  guruMiddleware,
  deleteQuestion
);
router.post(
  "/:assignmentId/answers",
  authMiddleware,
  muridMiddleware,
  createAnswer
);
router.get(
  "/:assignmentId/answers",
  authMiddleware,
  guruMiddleware,
  listAnswers
);
router.get(
  "/:assignmentId/result",
  authMiddleware,
  muridMiddleware,
  getStudentResult
);
router.post(
  "/:assignmentId/mark-viewed",
  authMiddleware,
  guruMiddleware,
  markViewed
);
router.get(
  "/:id/group",
  authMiddleware,
  guruMiddleware,
  getGroupAssignments
);
router.put(
  "/:id/group-classes",
  authMiddleware,
  guruMiddleware,
  updateGroupClasses
);
router.post(
  "/:id/sync-questions",
  authMiddleware,
  guruMiddleware,
  syncQuestionsToGroup
);

export default router;
