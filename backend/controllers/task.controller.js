// controllers/task.controller.js
import { prisma } from "../config/prismaClient.js";

export async function getAllTasks(req, res) {
  try {
    if (req.user.role !== "admin") {
      return res
        .status(403)
        .json({ message: "Solo el administrador puede ver todas las tareas" });
    }

    const tasks = await prisma.task.findMany({
      orderBy: { id: "asc" },
    });
    return res.json(tasks);
  } catch (error) {
    console.error("Error en getAllTasks:", error);
    return res.status(500).json({ message: "Error al obtener tareas" });
  }
}

export async function getTasksByUser(req, res) {
  try {
    const userId = Number(req.params.userId);

    if (Number.isNaN(userId)) {
      return res.status(400).json({ message: "userId inválido" });
    }

    if (req.user.role !== "admin" && req.user.id !== userId) {
      return res.status(403).json({
        message: "No estás autorizado a ver tareas de otro usuario",
      });
    }

    const tasks = await prisma.task.findMany({
      where: { userId },
      orderBy: { id: "asc" },
    });

    return res.json(tasks);
  } catch (error) {
    console.error("Error en getTasksByUser:", error);
    return res.status(500).json({ message: "Error al obtener tareas" });
  }
}

export async function createTask(req, res) {
  try {
    const { title, userId } = req.body;

    if (!title || !userId) {
      return res
        .status(400)
        .json({ message: "title y userId son obligatorios" });
    }

    const userIdNumber = Number(userId);
    if (Number.isNaN(userIdNumber)) {
      return res.status(400).json({ message: "userId inválido" });
    }

    if (req.user.role !== "admin" && req.user.id !== userIdNumber) {
      return res.status(403).json({
        message: "No estás autorizado a crear tareas para otro usuario",
      });
    }

    const newTask = await prisma.task.create({
      data: {
        title,
        userId: userIdNumber,
      },
    });

    return res.status(201).json(newTask);
  } catch (error) {
    console.error("Error en createTask:", error);
    return res.status(500).json({ message: "Error al crear tarea" });
  }
}

export async function updateTask(req, res) {
  try {
    const taskId = Number(req.params.taskId);

    if (Number.isNaN(taskId)) {
      return res.status(400).json({ message: "taskId inválido" });
    }

    const existing = await prisma.task.findUnique({
      where: { id: taskId },
    });

    if (!existing) {
      return res.status(404).json({ message: "Tarea no encontrada" });
    }

    if (req.user.role !== "admin" && existing.userId !== req.user.id) {
      return res.status(403).json({
        message: "No estás autorizado a modificar esta tarea",
      });
    }

    const { title, completed } = req.body;

    const dataToUpdate = {};
    if (typeof title === "string") dataToUpdate.title = title;
    if (typeof completed === "boolean") dataToUpdate.completed = completed;

    const updated = await prisma.task.update({
      where: { id: taskId },
      data: dataToUpdate,
    });

    return res.json(updated);
  } catch (error) {
    console.error("Error en updateTask:", error);
    return res.status(500).json({ message: "Error al actualizar tarea" });
  }
}

export async function deleteTask(req, res) {
  try {
    const taskId = Number(req.params.taskId);

    if (Number.isNaN(taskId)) {
      return res.status(400).json({ message: "taskId inválido" });
    }

    const existing = await prisma.task.findUnique({
      where: { id: taskId },
    });

    if (!existing) {
      return res.status(404).json({ message: "Tarea no encontrada" });
    }

    if (req.user.role !== "admin" && existing.userId !== req.user.id) {
      return res.status(403).json({
        message: "No estás autorizado a eliminar esta tarea",
      });
    }

    await prisma.task.delete({
      where: { id: taskId },
    });

    return res.json({ message: "Tarea eliminada" });
  } catch (error) {
    console.error("Error en deleteTask:", error);
    return res.status(500).json({ message: "Error al eliminar tarea" });
  }
}
