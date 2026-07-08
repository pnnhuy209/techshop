import { randomUUID } from "crypto";
import { db } from "../db";
import type { UserRow, Role } from "../types";

export function createUser(input: { name: string; email: string; password: string; role?: Role }): UserRow {
  const id = randomUUID();
  db.prepare(
    `INSERT INTO users (id, name, email, password, role) VALUES (?, ?, ?, ?, ?)`
  ).run(id, input.name, input.email, input.password, input.role ?? "USER");
  return getUserById(id)!;
}

export function getUserByEmail(email: string): UserRow | undefined {
  return db.prepare(`SELECT * FROM users WHERE email = ?`).get(email) as UserRow | undefined;
}

export function getUserById(id: string): UserRow | undefined {
  return db.prepare(`SELECT * FROM users WHERE id = ?`).get(id) as UserRow | undefined;
}
