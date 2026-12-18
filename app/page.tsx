"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  MessageCircle,
  PackageCheck,
  Phone,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
} from "lucide-react";
import BottleIllustration from "@/components/BottleIllustration";
import GawaghorLogo from "@/components/GawaghorLogo";

interface Product {
  id: number;
  slug: string;
  name: string;
  bn_name: string;
  size_label: string;
  price: number;
  stock: number;
}

interface Settings {
  inside_dhaka_fee: number;
  outside_dhaka_fee: number;
  whatsapp_number: string;
}

interface OrderConfirmation {
  order_code: string;
  customer_name: string;
  phone: string;
  address: string;
  zone: string;
  size_label: string;
  quantity: number;
  total_price: number;
}

const WHATSAPP_NUMBER = "8801234567899";

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([
    {
      id: 1,
      slug: "half-litre",
      name: "Gawaghor Pure Butter",
      bn_name: "গাওয়াঘর খাঁটি বাটার",
      size_label: "500 ml (Half Litre)",
      price: 650,
      stock: 50,
    },
    {
      id: 2,
      slug: "one-litre",
      name: "Gawaghor Pure Butter",
      bn_name: "গাওয়াঘর খাঁটি বাটার",
      size_label: "1 Litre (1000 ml)",
      price: 1250,
      stock: 40,
    },
  ]);

  const [settings, setSettings] = useState<Settings>({
    inside_dhaka_fee: 60,
    outside_dhaka_fee: 120,
    whatsapp_number: "+8801234567899",
  });

  // Order form state
  const [selectedProductId, setSelectedProductId] = useState<number>(1);
  const [quantity, setQuantity] = useState<number>(1);
  const [zone, setZone] = useState<"inside_dhaka" | "outside_dhaka">("inside_dhaka");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState<OrderConfirmation | null>(null);

  useEffect(() => {
    fetch("/api/products")
      .then((res) => res.json())
      .then((data) => {
        if (data.products?.length) {
          setProducts(data.products);
          setSelectedProductId(data.products[0].id);
        }
        if (data.settings) setSettings(data.settings);
      })
      .catch(() => {});
  }, []);

  const selectedProduct =
    products.find((p) => p.id === selectedProductId) || products[0];
  const deliveryFee =
    zone === "outside_dhaka" ? settings.outside_dhaka_fee : settings.inside_dhaka_fee;
  const subtotal = (selectedProduct?.price || 0) * quantity;
  const total = subtotal + deliveryFee;

  function chooseProductAndScroll(productId: number) {
    setSelectedProductId(productId);
    setConfirmedOrder(null);
    document.getElementById("order-now")?.scrollIntoView({ behavior: "smooth" });
  }

  async function handleOrderSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: customerName,
          phone,
          address,
          zone,
          product_id: selectedProductId,
          quantity,
          note,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to place order.");
      } else {
        setConfirmedOrder(data.order);
        setCustomerName("");
        setPhone("");
        setAddress("");
        setNote("");
      }
    } catch {
      setErrorMsg("Network error. Please check your connection or order via WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  }

  const whatsappDirectUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    "Assalamu Alaikum! I want to order Gawaghor Pure Butter."
  )}`;

  const whatsappOrderUrl = confirmedOrder
    ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
        `Assalamu Alaikum! I placed a COD order on Gawaghor:\nOrder ID: ${confirmedOrder.order_code}\nBottle: ${confirmedOrder.size_label} x ${confirmedOrder.quantity}\nTotal (COD): ৳${confirmedOrder.total_price}\nName: ${confirmedOrder.customer_name}\nPhone: ${confirmedOrder.phone}\nAddress: ${confirmedOrder.address}`
      )}`
    : whatsappDirectUrl;

  return (
    <div className="min-h-screen bg-[#FDF7E7] text-[#4A2511] selection:bg-[#E59A15] selection:text-white">
      {/* Header / Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#4A2511]/10 bg-[#FDF7E7]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <a href="#" className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <GawaghorLogo className="h-11 w-11 rounded-xl shadow-sm ring-1 ring-[#4A2511]/15" />
            <div>
              <span className="block text-xl font-extrabold leading-tight tracking-tight text-[#4A2511]">
                গাওয়াঘর
              </span>
              <span className="block text-[10px] font-bold tracking-[0.22em] text-[#C9820B]">
                GAWAGHOR
              </span>
            </div>
          </a>

          <nav className="hidden items-center gap-7 text-sm font-semibold md:flex">
            <a href="#bottles" className="transition hover:text-[#C9820B]">
              Bottle Sizes
            </a>
            <a href="#why-us" className="transition hover:text-[#C9820B]">
              Why Pure
            </a>
            <a href="#order-now" className="transition hover:text-[#C9820B]">
              Order (COD)
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <a
              href={whatsappDirectUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#16A34A] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#15803D] sm:text-sm"
            >
              <MessageCircle className="h-4 w-4" />
              <span className="hidden sm:inline">WhatsApp</span>
            </a>
            <a
              href="#order-now"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#4A2511] px-4 py-2 text-xs font-bold text-[#FDF7E7] shadow-sm transition hover:bg-[#361A0B] sm:text-sm"
            >
              <ShoppingBag className="h-4 w-4 text-[#F5B427]" />
              Order COD
            </a>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#4A2511]/10 bg-gradient-to-b from-[#FAF0D7] to-[#FDF7E7] py-12 sm:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E59A15]/40 bg-[#FFFDF5] px-4 py-1.5 text-xs font-bold text-[#9A5B04] shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-[#E59A15]" />
              100% Pure &amp; Farm-Fresh • Sealed Plastic Bottles
            </div>

            <h1 className="text-4xl font-extrabold leading-[1.15] tracking-tight text-[#4A2511] sm:text-5xl">
              শতভাগ খাঁটি <span className="text-[#D48806]">গাওয়াঘর</span> বাটার,
              নিরাপদ বোতলে আপনার ঘরে।
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#6B4226] sm:text-lg">
              Rich, aromatic, preservative-free pure butter carefully packed in
              food-grade <strong>500ml (Half Litre)</strong> and{" "}
              <strong>1 Litre</strong> plastic bottles so every drop reaches your
              kitchen fresh and spill-free.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="#order-now"
                className="inline-flex items-center gap-2 rounded-full bg-[#E59A15] px-7 py-3.5 text-sm font-extrabold text-white shadow-md transition hover:bg-[#C9820B]"
              >
                <ShoppingBag className="h-4 w-4" />
                Order Now — Cash on Delivery
              </a>
              <a
                href={whatsappDirectUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border-2 border-[#16A34A] bg-white px-6 py-3 text-sm font-bold text-[#15803D] transition hover:bg-[#16A34A] hover:text-white"
              >
                <MessageCircle className="h-4 w-4" />
                +880 1234-567899
              </a>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-[#4A2511]/10 pt-6 text-xs font-semibold text-[#6B4226] sm:text-sm">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 shrink-0 text-[#D48806]" />
                <span>Cash on Delivery</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#D48806]" />
                <span>Food-Grade Bottle</span>
              </div>
              <div className="flex items-center gap-2">
                <PackageCheck className="h-4 w-4 shrink-0 text-[#D48806]" />
                <span>500ml &amp; 1 Litre</span>
              </div>
            </div>
          </div>

          {/* Bottle Showcase */}
          <div className="relative flex items-end justify-center rounded-3xl border border-[#4A2511]/10 bg-[#FFFDF7] p-6 shadow-xl sm:p-10">
            <div className="flex items-end justify-center gap-2 sm:gap-6">
              <div className="flex flex-col items-center">
                <BottleIllustration
                  variant="half-litre"
                  className="h-56 w-40 transition-transform duration-300 hover:-translate-y-2 sm:h-64 sm:w-44"
                />
                <span className="mt-2 rounded-full bg-[#FAF0D7] px-3 py-1 text-xs font-bold text-[#4A2511]">
                  500 ml (Half Litre)
                </span>
              </div>
              <div className="flex flex-col items-center">
                <BottleIllustration
                  variant="one-litre"
                  className="h-64 w-44 transition-transform duration-300 hover:-translate-y-2 sm:h-72 sm:w-48"
                />
                <span className="mt-2 rounded-full bg-[#E59A15] px-3 py-1 text-xs font-bold text-white">
                  1 Litre (Best Value)
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Products Section (Half Litre & One Litre Bottles) */}
      <section id="bottles" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mb-10 text-center">
          <span className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#C9820B]">
            Choose Your Bottle Size
          </span>
          <h2 className="mt-2 text-3xl font-extrabold text-[#4A2511] sm:text-4xl">
            Sealed Plastic Bottles with Gawaghor Guarantee
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-[#6B4226] sm:text-base">
            Available in convenient Half Litre and Family 1 Litre leak-proof plastic
            bottles. Pay only when the bottle arrives at your doorstep.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          {products.map((product) => {
            const isOneLitre =
              product.slug === "one-litre" ||
              product.size_label.toLowerCase().includes("1 litre");
            return (
              <div
                key={product.id}
                className={`relative flex flex-col justify-between rounded-3xl border bg-[#FFFDF7] p-6 shadow-md transition hover:shadow-xl sm:p-8 ${
                  isOneLitre
                    ? "border-[#E59A15] ring-2 ring-[#E59A15]/25"
                    : "border-[#4A2511]/15"
                }`}
              >
                {isOneLitre && (
                  <span className="absolute right-6 top-6 rounded-full bg-[#E59A15] px-3 py-1 text-xs font-extrabold text-white">
                    MOST POPULAR
                  </span>
                )}

                <div className="flex flex-col items-center gap-6 sm:flex-row">
                  <div className="shrink-0 rounded-2xl bg-[#FAF0D7] p-4">
                    <BottleIllustration
                      variant={isOneLitre ? "one-litre" : "half-litre"}
                      className="h-52 w-36"
                    />
                  </div>

                  <div className="space-y-2 text-center sm:text-left">
                    <span className="inline-block rounded-md bg-[#4A2511] px-2.5 py-1 text-xs font-bold text-[#FDF7E7]">
                      {product.size_label}
                    </span>
                    <h3 className="text-2xl font-extrabold text-[#4A2511]">
                      {product.bn_name}
                    </h3>
                    <p className="text-sm font-medium text-[#6B4226]">
                      {product.name} • Leak-proof PET Plastic Bottle
                    </p>
                    <div className="pt-2">
                      <span className="text-3xl font-black text-[#D48806]">
                        ৳{product.price}
                      </span>
                      <span className="ml-2 text-xs font-semibold text-[#6B4226]">
                        (Cash on Delivery)
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-[#16A34A]">
                      {product.stock > 0
                        ? `In Stock (${product.stock} bottles ready)`
                        : "Temporarily Out of Stock"}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    disabled={product.stock <= 0}
                    onClick={() => chooseProductAndScroll(product.id)}
                    className="flex-1 rounded-full bg-[#4A2511] px-5 py-3 text-sm font-bold text-[#FDF7E7] transition hover:bg-[#361A0B] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Order {product.size_label} (COD)
                  </button>
                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                      `Hello! I want to order Gawaghor Butter (${product.size_label} - ৳${product.price}).`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-[#16A34A] px-5 py-3 text-sm font-bold text-[#15803D] transition hover:bg-[#16A34A] hover:text-white"
                  >
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Why Gawaghor */}
      <section id="why-us" className="border-y border-[#4A2511]/10 bg-[#FAF0D7]/60 py-14">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          {[
            {
              title: "100% Pure & Natural",
              desc: "Made from fresh milk cream with zero artificial color or preservatives.",
            },
            {
              title: "Sturdy Plastic Bottle",
              desc: "Tamper-evident cap & food-grade PET bottle — zero glass breakage in courier.",
            },
            {
              title: "Cash on Delivery",
              desc: "Check your sealed bottle when delivered, then pay cash to the rider.",
            },
            {
              title: "Direct WhatsApp Help",
              desc: "Need fast delivery or bulk order? Message us at +8801234567899 anytime.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-[#4A2511]/10 bg-[#FFFDF7] p-5 shadow-sm"
            >
              <h3 className="text-base font-extrabold text-[#4A2511]">{item.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#6B4226]">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* COD Order Form Section */}
      <section id="order-now" className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <div className="rounded-3xl border border-[#4A2511]/15 bg-[#FFFDF7] p-6 shadow-xl sm:p-10">
          <div className="mb-8 text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF0D7] px-3.5 py-1 text-xs font-extrabold text-[#9A5B04]">
              <Truck className="h-3.5 w-3.5" />
              CASH ON DELIVERY (COD)
            </span>
            <h2 className="mt-3 text-3xl font-extrabold text-[#4A2511]">
              Place Your Order in 30 Seconds
            </h2>
            <p className="mt-1 text-sm text-[#6B4226]">
              No advance payment needed. Pay cash when you receive your bottle.
            </p>
          </div>

          {confirmedOrder ? (
            <div className="mx-auto max-w-xl rounded-2xl border border-[#16A34A]/30 bg-[#F0FDF4] p-6 text-center">
              <CheckCircle2 className="mx-auto h-12 w-12 text-[#16A34A]" />
              <h3 className="mt-3 text-2xl font-extrabold text-[#14532D]">
                Order Confirmed! ({confirmedOrder.order_code})
              </h3>
              <p className="mt-2 text-sm text-[#166534]">
                Thank you <strong>{confirmedOrder.customer_name}</strong>! Your{" "}
                <strong>
                  {confirmedOrder.size_label} x {confirmedOrder.quantity}
                </strong>{" "}
                order (Total COD: <strong>৳{confirmedOrder.total_price}</strong>) has
                been saved. We will call <strong>{confirmedOrder.phone}</strong>{" "}
                shortly.
              </p>

              <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
                <a
                  href={whatsappOrderUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#16A34A] px-6 py-3 text-sm font-bold text-white shadow hover:bg-[#15803D]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Send Order on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => setConfirmedOrder(null)}
                  className="rounded-full border border-[#4A2511]/25 px-6 py-3 text-sm font-bold text-[#4A2511] hover:bg-[#FAF0D7]"
                >
                  Order Another Bottle
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleOrderSubmit} className="grid gap-8 lg:grid-cols-5">
              {/* Left: Bottle & Quantity Selection */}
              <div className="space-y-5 lg:col-span-2">
                <div>
                  <label className="mb-2 block text-xs font-extrabold uppercase tracking-wider text-[#4A2511]">
                    1. Select Bottle Size
                  </label>
                  <div className="space-y-2.5">
                    {products.map((p) => (
                      <button
                        type="button"
                        key={p.id}
                        onClick={() => setSelectedProductId(p.id)}
                        className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-left transition ${
                          selectedProductId === p.id
                            ? "border-[#E59A15] bg-[#FAF0D7] ring-2 ring-[#E59A15]/30"
                            : "border-[#4A2511]/15 bg-white hover:bg-[#FDF7E7]"
                        }`}
                      >
                        <div>
                          <p className="text-sm font-extrabold text-[#4A2511]">
                            {p.size_label}
                          </p>
                          <p className="text-xs text-[#6B4226]">Plastic Bottle</p>
                        </div>
                        <span className="text-base font-black text-[#D48806]">
                          ৳{p.price}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-extrabold uppercase tracking-wider text-[#4A2511]">
                    2. Quantity
                  </label>
                  <div className="inline-flex items-center rounded-xl border border-[#4A2511]/20 bg-white">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="px-4 py-2 text-lg font-bold text-[#4A2511] hover:bg-[#FAF0D7]"
                    >
                      −
                    </button>
                    <span className="w-12 text-center text-sm font-extrabold">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                      className="px-4 py-2 text-lg font-bold text-[#4A2511] hover:bg-[#FAF0D7]"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-extrabold uppercase tracking-wider text-[#4A2511]">
                    3. Delivery Area
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setZone("inside_dhaka")}
                      className={`rounded-xl border p-2.5 text-center text-xs font-bold transition ${
                        zone === "inside_dhaka"
                          ? "border-[#4A2511] bg-[#4A2511] text-white"
                          : "border-[#4A2511]/20 bg-white text-[#4A2511]"
                      }`}
                    >
                      Inside Dhaka (৳{settings.inside_dhaka_fee})
                    </button>
                    <button
                      type="button"
                      onClick={() => setZone("outside_dhaka")}
                      className={`rounded-xl border p-2.5 text-center text-xs font-bold transition ${
                        zone === "outside_dhaka"
                          ? "border-[#4A2511] bg-[#4A2511] text-white"
                          : "border-[#4A2511]/20 bg-white text-[#4A2511]"
                      }`}
                    >
                      Outside Dhaka (৳{settings.outside_dhaka_fee})
                    </button>
                  </div>
                </div>

                {/* Price Summary */}
                <div className="space-y-1.5 rounded-2xl bg-[#FAF0D7] p-4 text-sm">
                  <div className="flex justify-between text-[#6B4226]">
                    <span>
                      Subtotal ({quantity} bottle{quantity > 1 ? "s" : ""})
                    </span>
                    <span className="font-bold">৳{subtotal}</span>
                  </div>
                  <div className="flex justify-between text-[#6B4226]">
                    <span>Delivery Charge</span>
                    <span className="font-bold">৳{deliveryFee}</span>
                  </div>
                  <div className="flex justify-between border-t border-[#4A2511]/15 pt-2 text-base font-black text-[#4A2511]">
                    <span>Total (Cash on Delivery)</span>
                    <span className="text-[#D48806]">৳{total}</span>
                  </div>
                </div>
              </div>

              {/* Right: Customer Address Details */}
              <div className="space-y-4 lg:col-span-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-[#4A2511]">
                    Full Name *
                  </label>
                  <input
                    required
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Md. Rahim Uddin"
                    className="w-full rounded-xl border border-[#4A2511]/20 bg-white px-4 py-3 text-sm outline-none focus:border-[#E59A15] focus:ring-2 focus:ring-[#E59A15]/25"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#4A2511]">
                    Mobile Number *
                  </label>
                  <input
                    required
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 017XXXXXXXX"
                    className="w-full rounded-xl border border-[#4A2511]/20 bg-white px-4 py-3 text-sm outline-none focus:border-[#E59A15] focus:ring-2 focus:ring-[#E59A15]/25"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#4A2511]">
                    Full Delivery Address *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House, Road, Area, Thana, District..."
                    className="w-full rounded-xl border border-[#4A2511]/20 bg-white px-4 py-3 text-sm outline-none focus:border-[#E59A15] focus:ring-2 focus:ring-[#E59A15]/25"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-[#4A2511]">
                    Note (Optional)
                  </label>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="e.g. Call before delivery"
                    className="w-full rounded-xl border border-[#4A2511]/20 bg-white px-4 py-3 text-sm outline-none focus:border-[#E59A15] focus:ring-2 focus:ring-[#E59A15]/25"
                  />
                </div>

                <div className="flex items-center gap-2 rounded-xl border border-[#16A34A]/25 bg-[#F0FDF4] px-4 py-2.5 text-xs font-bold text-[#15803D]">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  Payment Method: Cash on Delivery (Pay cash to rider)
                </div>

                {errorMsg && (
                  <p className="rounded-xl bg-red-50 px-4 py-2.5 text-xs font-bold text-red-700">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-full bg-[#E59A15] py-4 text-base font-extrabold text-white shadow-lg transition hover:bg-[#C9820B] disabled:opacity-60"
                >
                  {submitting
                    ? "Placing Order..."
                    : `Confirm COD Order • ৳${total}`}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#4A2511]/15 bg-[#4A2511] py-10 text-[#FDF7E7]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-4 text-center sm:flex-row sm:px-6 sm:text-left">
          <div>
            <p className="text-lg font-extrabold">গাওয়াঘর • GAWAGHOR</p>
            <p className="mt-1 text-xs text-[#FDF7E7]/75">
              Pure Butter in Sealed 500ml &amp; 1 Litre Plastic Bottles
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 text-xs font-semibold">
            <a
              href={whatsappDirectUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-[#86EFAC] hover:underline"
            >
              <Phone className="h-3.5 w-3.5" />
              WhatsApp: +8801234567899
            </a>
            <Link
              href="/admin"
              className="rounded-full border border-[#FDF7E7]/25 px-3.5 py-1.5 text-[#FDF7E7]/85 hover:bg-[#FDF7E7]/10"
            >
              Control Panel
            </Link>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Button */}
      <a
        href={whatsappDirectUrl}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full bg-[#16A34A] px-4 py-3 text-sm font-bold text-white shadow-xl transition hover:scale-105 hover:bg-[#15803D]"
      >
        <MessageCircle className="h-5 w-5" />
        <span className="hidden sm:inline">Chat on WhatsApp</span>
      </a>
    </div>
  );
}