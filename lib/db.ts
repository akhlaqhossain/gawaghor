import { createClient, type Client } from "@libsql/client/web";
import path from "path";

export interface WeightOption {
  id: number;
  weight_ltr: number;
  label_bn: string;
  label_en: string;
  price: number;
  is_active: number;
}

export interface SiteConfig {
  brand_name_bn: string;
  brand_name_en: string;
  item_name_bn: string;
  item_name_en: string;
  item_desc_bn: string;
  item_desc_en: string;
  hero_badge_bn: string;
  hero_badge_en: string;
  hero_title_bn: string;
  hero_title_en: string;
  hero_subtitle_bn: string;
  hero_subtitle_en: string;
  currency_code: string;
  currency_symbol: string;
  inside_dhaka_fee: number;
  outside_dhaka_fee: number;
  whatsapp_number: string;
  stock_litres: number;
  wholesale_min_litres: number;
  wholesale_discount_percent: number;
}

export interface OrderItem {
  weight_ltr: number;
  label: string;
  quantity: number;
  unit_price: number;
  line_total: number;
}

export interface Order {
  id: number;
  order_code: string;
  order_type: string;
  customer_name: string;
  business_name: string;
  phone: string;
  address: string;
  zone: string;
  items_json: string;
  total_litres: number;
  subtotal: number;
  discount_amount: number;
  delivery_fee: number;
  total_price: number;
  currency_code: string;
  note: string;
  status: string;
  created_at: string;
}

const DEFAULT_CONFIG: SiteConfig = {
  brand_name_bn: "গাওয়াঘর",
  brand_name_en: "GAWAGHOR",
  item_name_bn: "খাঁটি গাওয়া ঘি",
  item_name_en: "Pure Village Gawa Ghee",
  item_desc_bn:
    "বাথানের খাঁটি গরুর দুধ থেকে মাটির চুলায় তৈরি শতভাগ বিশুদ্ধ, সুঘ্রাণযুক্ত ও দানাদার গাওয়া ঘি।",
  item_desc_en:
    "100% pure, aromatic, grainy Danedar Gawa Ghee slow-crafted from farm-fresh cow milk over traditional clay stoves.",
  hero_badge_bn: "গ্রামের ঐতিহ্য • শতভাগ খাঁটি গাওয়া ঘি",
  hero_badge_en: "Village Tradition • 100% Pure Gawa Ghee",
  hero_title_bn: "ধীরে তৈরি। খাঁটি গ্রামীণ স্বাদ।",
  hero_title_en: "MADE SLOWLY. PURE VILLAGE SOUL.",
  hero_subtitle_bn:
    "মাটির চুলার ধীর আঁচে, কাঠের ঘুঁটনিতে মন্থন করা ননি থেকে তৈরি খাঁটি গাওয়া ঘি — এখন নিরাপদ ফুড-গ্রেড জারে আপনার ঘরে।",
  hero_subtitle_en:
    "From Bathan pastures to clay-stove simmering and muslin cloth straining — sealed fresh in food-grade jars for your kitchen.",
  currency_code: "BDT",
  currency_symbol: "৳",
  inside_dhaka_fee: 60,
  outside_dhaka_fee: 120,
  whatsapp_number: "+8801234567899",
  stock_litres: 150,
  wholesale_min_litres: 5,
  wholesale_discount_percent: 12,
};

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

async function rawExec(sql: string) {
  const conn = await getDb();
  if (conn.mode === "turso") {
    await conn.client.execute(sql);
  } else {
    conn.db.exec(sql);
  }
}

async function rawAll<T = Record<string, unknown>>(
  sql: string,
  args: (string | number | null)[] = []
): Promise<T[]> {
  const conn = await getDb();
  if (conn.mode === "turso") {
    const res = await conn.client.execute({ sql, args });
    return res.rows as unknown as T[];
  }
  return conn.db.prepare(sql).all(...args) as T[];
}

async function rawRun(sql: string, args: (string | number | null)[] = []) {
  const conn = await getDb();
  if (conn.mode === "turso") {
    const res = await conn.client.execute({ sql, args });
    return { lastInsertRowid: Number(res.lastInsertRowid ?? 0) };
  }
  const res = conn.db.prepare(sql).run(...args);
  return { lastInsertRowid: Number(res.lastInsertRowid ?? 0) };
}

export async function dbAll<T = Record<string, unknown>>(
  sql: string,
  args: (string | number | null)[] = []
): Promise<T[]> {
  await ensureInitialized();
  return rawAll<T>(sql, args);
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
  return rawRun(sql, args);
}

async function ensureInitialized() {
  if (initialized) return;
  initialized = true;

  await rawExec(`
    CREATE TABLE IF NOT EXISTS site_config (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  await rawExec(`
    CREATE TABLE IF NOT EXISTS weight_options (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      weight_ltr REAL NOT NULL UNIQUE,
      label_bn TEXT NOT NULL,
      label_en TEXT NOT NULL,
      price INTEGER NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1
    );
  `);

  await rawExec(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_code TEXT NOT NULL,
      order_type TEXT NOT NULL DEFAULT 'retail',
      customer_name TEXT NOT NULL,
      business_name TEXT DEFAULT '',
      phone TEXT NOT NULL,
      address TEXT NOT NULL,
      zone TEXT NOT NULL,
      items_json TEXT NOT NULL DEFAULT '[]',
      total_litres REAL NOT NULL DEFAULT 0,
      subtotal INTEGER NOT NULL DEFAULT 0,
      discount_amount INTEGER NOT NULL DEFAULT 0,
      delivery_fee INTEGER NOT NULL DEFAULT 0,
      total_price INTEGER NOT NULL,
      currency_code TEXT NOT NULL DEFAULT 'BDT',
      note TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Pending',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Safe migration if user already had an older orders table
  const cols = await rawAll<{ name: string }>("PRAGMA table_info(orders)");
  const colNames = new Set(cols.map((c) => c.name));
  const migrations: [string, string][] = [
    ["order_type", "TEXT NOT NULL DEFAULT 'retail'"],
    ["business_name", "TEXT DEFAULT ''"],
    ["items_json", "TEXT NOT NULL DEFAULT '[]'"],
    ["total_litres", "REAL NOT NULL DEFAULT 0"],
    ["subtotal", "INTEGER NOT NULL DEFAULT 0"],
    ["discount_amount", "INTEGER NOT NULL DEFAULT 0"],
    ["currency_code", "TEXT NOT NULL DEFAULT 'BDT'"],
  ];
  for (const [col, def] of migrations) {
    if (!colNames.has(col)) {
      await rawExec(`ALTER TABLE orders ADD COLUMN ${col} ${def};`);
    }
  }

  // Seed default site_config
  for (const [k, v] of Object.entries(DEFAULT_CONFIG)) {
    await rawRun(`INSERT OR IGNORE INTO site_config (key, value) VALUES (?, ?)`, [
      k,
      String(v),
    ]);
  }

  // Seed default weight options (.25L, .5L, 1L)
  const wCount = await rawAll<{ c: number }>("SELECT COUNT(*) as c FROM weight_options");
  if (Number(wCount[0]?.c ?? 0) === 0) {
    await rawRun(
      `INSERT INTO weight_options (weight_ltr, label_bn, label_en, price, is_active) VALUES (?, ?, ?, ?, 1)`,
      [0.25, "২৫০ মিলি (০.২৫ লিটার)", "250 ml (0.25 Ltr)", 420]
    );
    await rawRun(
      `INSERT INTO weight_options (weight_ltr, label_bn, label_en, price, is_active) VALUES (?, ?, ?, ?, 1)`,
      [0.5, "৫০০ মিলি (০.৫ লিটার)", "500 ml (0.5 Ltr)", 780]
    );
    await rawRun(
      `INSERT INTO weight_options (weight_ltr, label_bn, label_en, price, is_active) VALUES (?, ?, ?, ?, 1)`,
      [1, "১ লিটার (১০০০ মিলি)", "1 Litre (1000 ml)", 1500]
    );
  }
}

export async function getSiteConfig(): Promise<SiteConfig> {
  const rows = await dbAll<{ key: string; value: string }>("SELECT key, value FROM site_config");
  const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return {
    brand_name_bn: map.brand_name_bn ?? DEFAULT_CONFIG.brand_name_bn,
    brand_name_en: map.brand_name_en ?? DEFAULT_CONFIG.brand_name_en,
    item_name_bn: map.item_name_bn ?? DEFAULT_CONFIG.item_name_bn,
    item_name_en: map.item_name_en ?? DEFAULT_CONFIG.item_name_en,
    item_desc_bn: map.item_desc_bn ?? DEFAULT_CONFIG.item_desc_bn,
    item_desc_en: map.item_desc_en ?? DEFAULT_CONFIG.item_desc_en,
    hero_badge_bn: map.hero_badge_bn ?? DEFAULT_CONFIG.hero_badge_bn,
    hero_badge_en: map.hero_badge_en ?? DEFAULT_CONFIG.hero_badge_en,
    hero_title_bn: map.hero_title_bn ?? DEFAULT_CONFIG.hero_title_bn,
    hero_title_en: map.hero_title_en ?? DEFAULT_CONFIG.hero_title_en,
    hero_subtitle_bn: map.hero_subtitle_bn ?? DEFAULT_CONFIG.hero_subtitle_bn,
    hero_subtitle_en: map.hero_subtitle_en ?? DEFAULT_CONFIG.hero_subtitle_en,
    currency_code: map.currency_code ?? DEFAULT_CONFIG.currency_code,
    currency_symbol: map.currency_symbol ?? DEFAULT_CONFIG.currency_symbol,
    inside_dhaka_fee: Number(map.inside_dhaka_fee ?? DEFAULT_CONFIG.inside_dhaka_fee),
    outside_dhaka_fee: Number(map.outside_dhaka_fee ?? DEFAULT_CONFIG.outside_dhaka_fee),
    whatsapp_number: map.whatsapp_number ?? DEFAULT_CONFIG.whatsapp_number,
    stock_litres: Number(map.stock_litres ?? DEFAULT_CONFIG.stock_litres),
    wholesale_min_litres: Number(
      map.wholesale_min_litres ?? DEFAULT_CONFIG.wholesale_min_litres
    ),
    wholesale_discount_percent: Number(
      map.wholesale_discount_percent ?? DEFAULT_CONFIG.wholesale_discount_percent
    ),
  };
}

// Calculates unit price for any weight using configured weight tiers
export function calculateWeightPrice(weightLtr: number, tiers: WeightOption[]): number {
  const active = [...tiers]
    .filter((t) => t.is_active === 1)
    .sort((a, b) => b.weight_ltr - a.weight_ltr);

  const exact = active.find((t) => Math.abs(t.weight_ltr - weightLtr) < 0.001);
  if (exact) return exact.price;

  if (active.length === 0) return 0;

  let remaining = Math.round(weightLtr * 1000);
  let total = 0;

  for (const tier of active) {
    const ml = Math.round(tier.weight_ltr * 1000);
    if (ml <= 0) continue;
    while (remaining >= ml) {
      total += tier.price;
      remaining -= ml;
    }
  }

  if (remaining > 0) {
    const smallest = active[active.length - 1];
    const perMl = smallest.price / (smallest.weight_ltr * 1000);
    total += Math.round(remaining * perMl);
  }

  return total;
}