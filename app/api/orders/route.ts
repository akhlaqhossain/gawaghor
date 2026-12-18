import { NextRequest, NextResponse } from "next/server";
import {
  calculateWeightPrice,
  dbAll,
  dbRun,
  getSiteConfig,
  type OrderItem,
  type WeightOption,
} from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const order_type = body.order_type === "wholesale" ? "wholesale" : "retail";
    const customer_name = String(body.customer_name || "").trim();
    const business_name = String(body.business_name || "").trim();
    const phone = String(body.phone || "").trim();
    const address = String(body.address || "").trim();
    const zone = body.zone === "outside_dhaka" ? "Outside Dhaka" : "Inside Dhaka";
    const note = String(body.note || "").trim();
    const rawItems = Array.isArray(body.items) ? body.items : [];

    if (!customer_name || customer_name.length < 2) {
      return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
    }
    if (!phone || phone.length < 10) {
      return NextResponse.json({ error: "Please enter a valid mobile number." }, { status: 400 });
    }
    if (!address || address.length < 5) {
      return NextResponse.json({ error: "Please enter your full address." }, { status: 400 });
    }
    if (rawItems.length === 0) {
      return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
    }

    const config = await getSiteConfig();
    const tiers = await dbAll<WeightOption>(
      "SELECT * FROM weight_options WHERE is_active = 1 ORDER BY weight_ltr ASC"
    );

    const validatedItems: OrderItem[] = [];
    let subtotal = 0;
    let total_litres = 0;

    for (const item of rawItems) {
      const weight_ltr = Math.max(0.25, Number(item.weight_ltr || 0));
      const quantity = Math.max(1, Math.min(500, Number(item.quantity || 1)));
      const unit_price = calculateWeightPrice(weight_ltr, tiers);
      const line_total = unit_price * quantity;
      subtotal += line_total;
      total_litres += weight_ltr * quantity;
      validatedItems.push({
        weight_ltr,
        label: `${weight_ltr} Ltr`,
        quantity,
        unit_price,
        line_total,
      });
    }

    total_litres = Math.round(total_litres * 1000) / 1000;

    if (order_type === "wholesale" && total_litres < config.wholesale_min_litres) {
      return NextResponse.json(
        {
          error: `Wholesale requires at least ${config.wholesale_min_litres} Litres.`,
        },
        { status: 400 }
      );
    }

    if (config.stock_litres < total_litres) {
      return NextResponse.json(
        { error: `Sorry, only ${config.stock_litres} Litres available in stock right now.` },
        { status: 400 }
      );
    }

    const qualifiesWholesale =
      order_type === "wholesale" || total_litres >= config.wholesale_min_litres;
    const discount_amount = qualifiesWholesale
      ? Math.round((subtotal * config.wholesale_discount_percent) / 100)
      : 0;

    const delivery_fee =
      zone === "Outside Dhaka" ? config.outside_dhaka_fee : config.inside_dhaka_fee;
    const total_price = Math.max(0, subtotal - discount_amount + delivery_fee);
    const order_code = `GW-${Math.floor(1000 + Math.random() * 9000)}`;

    const result = await dbRun(
      `INSERT INTO orders
        (order_code, order_type, customer_name, business_name, phone, address, zone, items_json, total_litres, subtotal, discount_amount, delivery_fee, total_price, currency_code, note, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')`,
      [
        order_code,
        qualifiesWholesale ? "wholesale" : "retail",
        customer_name,
        business_name,
        phone,
        address,
        zone,
        JSON.stringify(validatedItems),
        total_litres,
        subtotal,
        discount_amount,
        delivery_fee,
        total_price,
        config.currency_code,
        note,
      ]
    );

    // Deduct stock in litres
    const newStock = Math.max(0, Math.round((config.stock_litres - total_litres) * 100) / 100);
    await dbRun(`INSERT OR REPLACE INTO site_config (key, value) VALUES ('stock_litres', ?)`, [
      String(newStock),
    ]);

    return NextResponse.json({
      success: true,
      order: {
        id: result.lastInsertRowid,
        order_code,
        order_type: qualifiesWholesale ? "wholesale" : "retail",
        customer_name,
        phone,
        address,
        zone,
        items: validatedItems,
        total_litres,
        subtotal,
        discount_amount,
        delivery_fee,
        total_price,
        currency_symbol: config.currency_symbol,
      },
    });
  } catch (err) {
    console.error("POST /api/orders error:", err);
    return NextResponse.json({ error: "Could not place order." }, { status: 500 });
  }
}
