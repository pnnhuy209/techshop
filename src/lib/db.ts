import { DatabaseSync } from "node:sqlite";
import path from "path";
import fs from "fs";

// Use Node's built-in SQLite (node:sqlite) so no native/binary downloads are
// required. Requires Node >= 22.5 run with the --experimental-sqlite flag
// (already wired into the npm scripts / next.config).
const DB_PATH = process.env.DATABASE_PATH || path.join(process.cwd(), "data", "dev.db");

const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

declare global {
  // eslint-disable-next-line no-var
  var __techshopDb: DatabaseSync | undefined;
}

function createConnection() {
  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  return db;
}

export const db = global.__techshopDb ?? createConnection();
if (process.env.NODE_ENV !== "production") global.__techshopDb = db;

export function initSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'USER',
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL,
      price INTEGER NOT NULL,
      imageUrl TEXT NOT NULL,
      stock INTEGER NOT NULL DEFAULT 0,
      brand TEXT NOT NULL,
      specs TEXT NOT NULL DEFAULT '{}',
      categoryId TEXT NOT NULL REFERENCES categories(id),
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL REFERENCES users(id),
      status TEXT NOT NULL DEFAULT 'PENDING',
      total INTEGER NOT NULL,
      discountAmount INTEGER NOT NULL DEFAULT 0,
      couponCode TEXT,
      fullName TEXT NOT NULL,
      phone TEXT NOT NULL,
      address TEXT NOT NULL,
      paymentMethod TEXT NOT NULL DEFAULT 'COD',
      vnpTxnRef TEXT UNIQUE,
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id TEXT PRIMARY KEY,
      orderId TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      productId TEXT NOT NULL REFERENCES products(id),
      quantity INTEGER NOT NULL,
      price INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL REFERENCES users(id),
      productId TEXT NOT NULL REFERENCES products(id),
      rating INTEGER NOT NULL,
      comment TEXT NOT NULL,
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS wishlists (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      productId TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      createdAt TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(userId, productId)
    );

    CREATE TABLE IF NOT EXISTS coupons (
      id TEXT PRIMARY KEY,
      code TEXT NOT NULL UNIQUE,
      type TEXT NOT NULL DEFAULT 'PERCENT',
      value INTEGER NOT NULL,
      minOrderValue INTEGER NOT NULL DEFAULT 0,
      maxUses INTEGER,
      usedCount INTEGER NOT NULL DEFAULT 0,
      expiresAt TEXT,
      active INTEGER NOT NULL DEFAULT 1,
      createdAt TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // orders table predates discountAmount/couponCode — add them if migrating an existing db.
  const orderColumns = (db.prepare(`PRAGMA table_info(orders)`).all() as { name: string }[]).map((c) => c.name);
  if (!orderColumns.includes("discountAmount")) {
    db.exec(`ALTER TABLE orders ADD COLUMN discountAmount INTEGER NOT NULL DEFAULT 0`);
  }
  if (!orderColumns.includes("couponCode")) {
    db.exec(`ALTER TABLE orders ADD COLUMN couponCode TEXT`);
  }
}

initSchema();
