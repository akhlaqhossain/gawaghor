import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { dbAll, dbRun, getSiteConfig, type Order, type WeightOption } from "@/lib/db";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const orders = await dbAll<Order>("SELECT * FROM orders ORDER BY id DESC");
  const weights = await dbAll<WeightOption>(
    "SELECT * FROM weight_options ORDER BY weight_ltr ASC"
  );
  const config = await getSiteConfig();
  return NextResponse.json(
    { orders, weights, config },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function PATCH(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();

  if (body.type === "config" && body.config) {
    for (const [key, val] of Object.entries(body.config)) {
      await dbRun(`INSERT OR REPLACE INTO site_config (key, value) VALUES (?, ?)`, [
        key,
        String(val ?? ""),
      ]);
    }
    return NextResponse.json({ success: true });
  }

  if (body.type === "weight") {
    await dbRun(
      `UPDATE weight_options SET weight_ltr = ?, label_bn = ?, label_en = ?, price = ?, is_active = ? WHERE id = ?`,
      [
        Number(body.weight_ltr),
        String(body.label_bn),
        String(body.label_en),
        Number(body.price),
        body.is_active ? 1 : 0,
        Number(body.id),
      ]
    );
    return NextResponse.json({ success: true });
  }

  if (body.type === "add_weight") {
    await dbRun(
      `INSERT INTO weight_options (weight_ltr, label_bn, label_en, price, is_active) VALUES (?, ?, ?, ?, 1)`,
      [
        Number(body.weight_ltr),
        String(body.label_bn),
        String(body.label_en),
        Number(body.price),
      ]
    );
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: "Invalid update type" }, { status: 400 });
}
