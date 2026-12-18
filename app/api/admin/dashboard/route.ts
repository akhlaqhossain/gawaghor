import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { dbAll, dbRun, getSettings, type Order, type Product } from "@/lib/db";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const orders = await dbAll<Order>("SELECT * FROM orders ORDER BY id DESC");
  const products = await dbAll<Product>("SELECT * FROM products ORDER BY id ASC");
  const settings = await getSettings();
  return NextResponse.json(
    { orders, products, settings },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function PATCH(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();

  if (body.type === "product") {
    await dbRun("UPDATE products SET price = ?, stock = ?, is_active = ? WHERE id = ?", [
      Number(body.price),
      Number(body.stock),
      body.is_active ? 1 : 0,
      Number(body.id),
    ]);
    return NextResponse.json({ success: true });
  }

  if (body.type === "settings") {
    await dbRun("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)", [
      "inside_dhaka_fee",
      String(Number(body.inside_dhaka_fee)),
    ]);
    await dbRun("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)", [
      "outside_dhaka_fee",
      String(Number(body.outside_dhaka_fee)),
    ]);
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: "Invalid update type" }, { status: 400 });
}