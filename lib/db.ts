import { createClient, type Client } from "@libsql/client/web";
import path from "path";

export interface Product {
  id: number;
  slug: string;
  name: string;
  bn_name: string;
  size_label: string;
  price: number;
  stock: number;
  is_active: number;
}

export interface Order {
  id: number;
  order_code: string;
  customer_name: string;
  phone: string;
  address: string;
  zone: string;
  product_id: number;
  product_name: string;
  size_label: string;
  quantity: number;
  unit_price: number;
  delivery_fee: number;
  total_price: number;
  note: string;
  status: string;
  created_at: string;
}

export interface Settings {
  inside_dhaka_fee: number;
  outside_dhaka_fee: number;
  whatsapp_number: string;
}

let tursoClient: Client | null = null;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let localDb: any = null;
let initialized = false;

async function getDb() {
  if (process.env.TURSO_DATABASE_URL) {
    if (!tursoClient) {
      tursoClient = createClient({
        url: process.env.TURSO_DATABASE_URL,
        authToken: process.env.TURSO_AUTH_TOKEN,
      });
    }
    return { mode: "turso" as const, client: tursoClient };
  }

  if (!localDb) {
    const sqliteModule = "node:" + "sqlite";
    const { DatabaseSync } = await import(/* webpackIgnore: true */ sqliteModule);
    const dbPath = path.join(process.cwd(), "gawaghor.db");
    localDb = new DatabaseSync(dbPath);
  }
  return { mode: "local" as const, db: localDb };
}

export async function dbAll<T = Record<string, unknown>>(
  sql: string,
  args: (string | number | null)[] = []
): Promise<T[]> {
  await ensureInitialized();
  const conn = await getDb();
  if (conn.mode === "turso") {
    const res = await conn.client.execute({ sql, args });
    return res.rows as unknown as T[];
  }
  return conn.db.prepare(sql).all(...args) as T[];
}

export async function dbGet<T = Record<string, unknown>>(
  sql: string,
  args: (string | number | null)[] = []
): Promise<T | null> {
  const rows = await dbAll<T>(sql, args);
  return rows[0] ?? null;
}

export async function dbRun(
  sql: string,
  args: (string | number | null)[] = []
): Promise<{ lastInsertRowid: number }> {
  await ensureInitialized();
  const conn = await getDb();
  if (conn.mode === "turso") {
    const res = await conn.client.execute({ sql, args });
    return { lastInsertRowid: Number(res.lastInsertRowid ?? 0) };
  }
  const res = conn.db.prepare(sql).run(...args);
  return { lastInsertRowid: Number(res.lastInsertRowid ?? 0) };
}

async function rawExec(sql: string) {
  const conn = await getDb();
  if (conn.mode === "turso") {
    await conn.client.execute(sql);
  } else {
    conn.db.exec(sql);
  }
}

async function rawRun(sql: string, args: (string | number | null)[] = []) {
  const conn = await getDb();
  if (conn.mode === "turso") {
    await conn.client.execute({ sql, args });
  } else {
    conn.db.prepare(sql).run(...args);
  }
}

async function ensureInitialized() {
  if (initialized) return;
  initialized = true;

  await rawExec(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      bn_name TEXT NOT NULL,
      size_label TEXT NOT NULL,
      price INTEGER NOT NULL,
      stock INTEGER NOT NULL DEFAULT 100,
      is_active INTEGER NOT NULL DEFAULT 1
    );
  `);

  await rawExec(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_code TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      address TEXT NOT NULL,
      zone TEXT NOT NULL,
      product_id INTEGER NOT NULL,
      product_name TEXT NOT NULL,
      size_label TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      unit_price INTEGER NOT NULL,
      delivery_fee INTEGER NOT NULL,
      total_price INTEGER NOT NULL,
      note TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Pending',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  await rawExec(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  // Seed default 500ml & 1L plastic bottle products if empty
  const conn = await getDb();
  let count = 0;
  if (conn.mode === "turso") {
    const r = await conn.client.execute("SELECT COUNT(*) as c FROM products");
    count = Number(r.rows[0]?.c ?? 0);
  } else {
    const r = conn.db.prepare("SELECT COUNT(*) as c FROM products").get() as { c: number };
    count = Number(r?.c ?? 0);
  }

  if (count === 0) {
    await rawRun(
      `INSERT INTO products (slug, name, bn_name, size_label, price, stock, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      ["half-litre", "Gawaghor Pure Butter", "গাওয়াঘর খাঁটি বাটার", "500 ml (Half Litre)", 650, 50, 1]
    );
    await rawRun(
      `INSERT INTO products (slug, name, bn_name, size_label, price, stock, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      ["one-litre", "Gawaghor Pure Butter", "গাওয়াঘর খাঁটি বাটার", "1 Litre (1000 ml)", 1250, 40, 1]
    );
  }

  // Seed default settings
  await rawRun(`INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)`, ["inside_dhaka_fee", "60"]);
  await rawRun(`INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)`, ["outside_dhaka_fee", "120"]);
  await rawRun(`INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)`, ["whatsapp_number", "+8801234567899"]);
}

export async function getSettings(): Promise<Settings> {
  const rows = await dbAll<{ key: string; value: string }>("SELECT key, value FROM settings");
  const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return {
    inside_dhaka_fee: Number(map.inside_dhaka_fee ?? 60),
    outside_dhaka_fee: Number(map.outside_dhaka_fee ?? 120),
    whatsapp_number: map.whatsapp_number ?? "+8801234567899",
  };
}