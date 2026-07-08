import { randomUUID } from "crypto";
import { db } from "../db";
import type { CategoryRow } from "../types";

export function getCategories(): CategoryRow[] {
  return db.prepare(`SELECT * FROM categories ORDER BY name`).all() as unknown as CategoryRow[];
}

export function getCategoryBySlug(slug: string): CategoryRow | undefined {
  return db.prepare(`SELECT * FROM categories WHERE slug = ?`).get(slug) as CategoryRow | undefined;
}

export function createCategory(input: { name: string; slug: string }): CategoryRow {
  const id = randomUUID();
  db.prepare(`INSERT INTO categories (id, name, slug) VALUES (?, ?, ?)`).run(id, input.name, input.slug);
  return { id, ...input };
}
