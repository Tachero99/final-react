import { Router } from "express";
import {
  getAllTasks,
  getTasksByUser,
  createTask,
  updateTask,
  deleteTask,
} from "../controllers/task.controller.js";
import { authRequired } from "../middlewares/auth.middleware.js";

const router = Router();

router.get("/", authRequired, getAllTasks);
router.get("/:userId", authRequired, getTasksByUser);
router.post("/", authRequired, createTask);
router.put("/:taskId", authRequired, updateTask);
router.delete("/:taskId", authRequired, deleteTask);

export default router;


