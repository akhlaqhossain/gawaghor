import { NextRequest, NextResponse } from "next/server";
import { dbGet, dbRun, getSettings, type Product } from "@/lib/db";

export async function POST(req: NextRequest) {
    
  try {
    const body = await req.json();
    const customer_name = String(body.customer_name || "").trim();
    const phone = String(body.phone || "").trim();
    const address = String(body.address || "").trim();
    const zone = body.zone === "outside_dhaka" ? "Outside Dhaka" : "Inside Dhaka";
    const product_id = Number(body.product_id);
    const quantity = Math.max(1, Math.min(20, Number(body.quantity || 1)));
    const note = String(body.note || "").trim();

    if (!customer_name || customer_name.length < 2) {
      return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
    }
    if (!phone || phone.length < 10) {
      return NextResponse.json({ error: "Please enter a valid phone number." }, { status: 400 });
    }
    if (!address || address.length < 5) {
      return NextResponse.json({ error: "Please enter your full delivery address." }, { status: 400 });
    }

    const product = await dbGet<Product>("SELECT * FROM products WHERE id = ? AND is_active = 1", [
      product_id,
    ]);
    if (!product) {
      return NextResponse.json({ error: "Selected bottle not found." }, { status: 404 });
    }
    if (product.stock < quantity) {
      return NextResponse.json(
        { error: `Sorry, only ${product.stock} bottles left in stock.` },
        { status: 400 }
      );
    }

    const settings = await getSettings();
    const delivery_fee =
      zone === "Outside Dhaka" ? settings.outside_dhaka_fee : settings.inside_dhaka_fee;
    const total_price = product.price * quantity + delivery_fee;
    const order_code = `GW-${Math.floor(1000 + Math.random() * 9000)}`;

    const result = await dbRun(
      `INSERT INTO orders
        (order_code, customer_name, phone, address, zone, product_id, product_name, size_label, quantity, unit_price, delivery_fee, total_price, note, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Pending')`,
      [
        order_code,
        customer_name,
        phone,
        address,
        zone,
        product.id,
        product.name,
        product.size_label,
        quantity,
        product.price,
        delivery_fee,
        total_price,
        note,
      ]
    );

    // Deduct stock
    await dbRun("UPDATE products SET stock = stock - ? WHERE id = ?", [quantity, product.id]);

    return NextResponse.json({
      success: true,
      order: {
        id: result.lastInsertRowid,
        order_code,
        customer_name,
        phone,
        address,
        zone,
        product_name: product.name,
        size_label: product.size_label,
        quantity,
        unit_price: product.price,
        delivery_fee,
        total_price,
        payment_method: "Cash on Delivery (COD)",
      },
    });
  } catch (err) {
    console.error("POST /api/orders error:", err);
    return NextResponse.json({ error: "Could not place order. Please try again." }, { status: 500 });
  }
}