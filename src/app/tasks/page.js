"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { toast } from "react-toastify";

const API_TASKS = "http://localhost:3001/api/tasks";

export default function TasksPage() {
  const { user, token, isAuthenticated, logout } = useAuth();
  const router = useRouter();

  const [tasks, setTasks] = useState([]);
  const [newTitle, setNewTitle] = useState("");
  const [newUserIdForAdmin, setNewUserIdForAdmin] = useState("");

  useEffect(() => {
    if (!isAuthenticated || !user || !token) {
      return;
    }

    const fetchTasks = async () => {
      try {
        const url =
          user.role === "admin"
            ? API_TASKS
            : `${API_TASKS}/${user.id}`;

        const res = await fetch(url, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.status === 401) {
          toast.error("Sesión expirada. Iniciá sesión de nuevo.");
          logout();
          router.push("/");
          return;
        }

        if (!res.ok) {
          toast.error("Error al cargar tareas");
          return;
        }

        const data = await res.json();
        setTasks(data);
      } catch (err) {
        console.error(err);
        toast.error("Error al cargar tareas");
      }
    };

    fetchTasks();
  }, [isAuthenticated, user, token, router, logout]);

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    try {
      let body = { title: newTitle, userId: user.id };

      if (user.role === "admin" && newUserIdForAdmin.trim()) {
        body.userId = Number(newUserIdForAdmin);
      }

      const res = await fetch(API_TASKS, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      if (res.status === 401) {
        toast.error("Sesión expirada. Iniciá sesión de nuevo.");
        logout();
        router.push("/");
        return;
      }

      if (!res.ok) {
        toast.error("Error al crear tarea");
        return;
      }

      const created = await res.json();
      setTasks((prev) => [...prev, created]);
      setNewTitle("");
      setNewUserIdForAdmin("");
      toast.success("Tarea creada");
    } catch (err) {
      console.error(err);
      toast.error("Error al crear tarea");
    }
  };

  const toggleCompleted = async (task) => {
    try {
      const res = await fetch(`${API_TASKS}/${task.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ completed: !task.completed }),
      });

      if (res.status === 401) {
        toast.error("Sesión expirada. Iniciá sesión de nuevo.");
        logout();
        router.push("/");
        return;
      }

      if (!res.ok) {
        toast.error("Error al actualizar tarea");
        return;
      }

      const updated = await res.json();
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } catch (err) {
      console.error(err);
      toast.error("Error al actualizar tarea");
    }
  };

  const deleteTask = async (id) => {
    const confirmDelete = window.confirm(
      "¿Seguro que querés eliminar esta tarea?"
    );
    if (!confirmDelete) return;

    try {
      const res = await fetch(`${API_TASKS}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        toast.error("Sesión expirada. Iniciá sesión de nuevo.");
        logout();
        router.push("/");
        return;
      }

      if (!res.ok) {
        toast.error("Error al eliminar tarea");
        return;
      }

      setTasks((prev) => prev.filter((t) => t.id !== id));
      toast.success("Tarea eliminada");
    } catch (err) {
      console.error(err);
      toast.error("Error al eliminar tarea");
    }
  };

  if (!isAuthenticated || !user) return null;

  return (
    <div className="tasks-page">
      <header className="tasks-header">
        <div>
          <h1 className="tasks-title">Tareas</h1>
          <p className="tasks-subtitle">
            Hola <strong>{user.name}</strong> ({user.role})
          </p>
        </div>

        <button
          onClick={() => {
            logout();
            router.push("/");
          }}
          className="btn btn-danger btn-sm"
        >
          Cerrar sesión
        </button>
      </header>

      <form onSubmit={handleAddTask} className="tasks-form">
        <input
          className="form-input tasks-input"
          placeholder="Nueva tarea..."
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
        />

        {user.role === "admin" && (
          <input
            className="form-input tasks-input"
            placeholder="ID usuario (solo admin)"
            value={newUserIdForAdmin}
            onChange={(e) => setNewUserIdForAdmin(e.target.value)}
          />
        )}

        <button type="submit" className="btn btn-primary">
          Agregar
        </button>
      </form>

      {tasks.length === 0 ? (
        <p className="tasks-empty">No hay tareas aún.</p>
      ) : (
        <ul className="tasks-list">
          {tasks.map((task) => (
            <li key={task.id} className="task-item">
              <div className="task-main">
                <input
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => toggleCompleted(task)}
                />
                <span
                  className={
                    task.completed ? "task-title task-title-completed" : "task-title"
                  }
                >
                  {task.title}
                </span>
              </div>

              <button
                onClick={() => deleteTask(task.id)}
                className="btn btn-danger btn-xs"
              >
                Eliminar
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

