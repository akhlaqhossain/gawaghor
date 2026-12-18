import { NextResponse } from "next/server";
import { dbAll, getSettings, type Product } from "@/lib/db";

export async function GET() {
  try {
    const products = await dbAll<Product>(
      "SELECT * FROM products WHERE is_active = 1 ORDER BY price ASC"
    );
    const settings = await getSettings();
    return NextResponse.json(
      { products, settings },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("GET /api/products error:", err);
    return NextResponse.json({ error: "Failed to load products" }, { status: 500 });
  }
}