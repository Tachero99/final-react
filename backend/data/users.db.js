// data/users.db.js
export const users = [
  { id: 1, name: "Admin",   email: "admin@test.com",  password: "1234", role: "admin" },
  { id: 2, name: "Usuario", email: "user@test.com",   password: "1234", role: "user" }
];

let nextUserId = users.length + 1;

export function getNextUserId() {
  return nextUserId++;
}


