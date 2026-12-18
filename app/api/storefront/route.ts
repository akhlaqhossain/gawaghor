import { NextResponse } from "next/server";
import { dbAll, getSiteConfig, type WeightOption } from "@/lib/db";

export async function GET() {
  try {
    const config = await getSiteConfig();
    const weights = await dbAll<WeightOption>(
      "SELECT * FROM weight_options WHERE is_active = 1 ORDER BY weight_ltr ASC"
    );
    return NextResponse.json(
      { config, weights },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("GET /api/storefront error:", err);
    return NextResponse.json({ error: "Failed to load storefront data" }, { status: 500 });
  }
}
