import express from "express";
import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
  addComment,
} from "../controllers/taskController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.use(protect);

router.route("/project/:projectId").get(getTasks).post(createTask);
router.route("/:taskId").put(updateTask).delete(deleteTask);
router.post("/:taskId/comments", addComment);

export default router;
