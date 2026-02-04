// data/tasks.db.js
export const tasks = [
  { id: 1, title: "Tarea de admin",   completed: false, userId: 1 },
  { id: 2, title: "Tarea de usuario", completed: true,  userId: 2 }
];

let nextTaskId = tasks.length + 1;

export function getNextTaskId() {
  return nextTaskId++;
}
