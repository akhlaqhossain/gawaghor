"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckCircle2,
  Globe,
  MessageCircle,
  Minus,
  Package,
  Plus,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import GawaghorLogo from "@/components/GawaghorLogo";
import JarIllustration from "@/components/JarIllustration";
import VillageProcessStory from "@/components/VillageProcessStory";
import { UI_TEXT, type Lang } from "@/lib/i18n";

interface WeightOption {
  id: number;
  weight_ltr: number;
  label_bn: string;
  label_en: string;
  price: number;
  is_active: number;
}

interface SiteConfig {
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

interface CartItem {
  weight_ltr: number;
  quantity: number;
}

interface ConfirmedOrder {
  order_code: string;
  order_type: string;
  customer_name: string;
  phone: string;
  total_litres: number;
  total_price: number;
  currency_symbol: string;
}

function calcClientPrice(weightLtr: number, tiers: WeightOption[]): number {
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
    total += Math.round((remaining * smallest.price) / (smallest.weight_ltr * 1000));
  }
  return total;
}

export default function HomePage() {
  const [lang, setLang] = useState<Lang>("bn"); // Bangla default
  const t = UI_TEXT[lang];

  const [config, setConfig] = useState<SiteConfig | null>(null);
  const [weights, setWeights] = useState<WeightOption[]>([]);

  // Order builder state
  const [mode, setMode] = useState<"retail" | "wholesale">("retail");
  const [selectedWeight, setSelectedWeight] = useState<number>(1);
  const [qty, setQty] = useState<number>(1);
  const [wholesaleLitres, setWholesaleLitres] = useState<number>(5);

  // Cart & Drawer
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  // Checkout state
  const [zone, setZone] = useState<"inside_dhaka" | "outside_dhaka">("inside_dhaka");
  const [customerName, setCustomerName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [confirmed, setConfirmed] = useState<ConfirmedOrder | null>(null);

  useEffect(() => {
    fetch("/api/storefront")
      .then((r) => r.json())
      .then((data) => {
        if (data.config) {
          setConfig(data.config);
          setWholesaleLitres(data.config.wholesale_min_litres || 5);
        }
        if (data.weights?.length) {
          setWeights(data.weights);
        }
      })
      .catch(() => {});
  }, []);

  if (!config) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FDF7E7] text-[#4A2511]">
        <motion.div
          animate={{ scale: [0.95, 1.05, 0.95] }}
          transition={{ duration: 1.4, repeat: Infinity }}
          className="flex flex-col items-center gap-3"
        >
          <GawaghorLogo className="h-16 w-16 rounded-2xl shadow-md" />
          <span className="text-sm font-bold">লোড হচ্ছে...</span>
        </motion.div>
      </div>
    );
  }

  const sym = config.currency_symbol;
  const currentUnitPrice = calcClientPrice(selectedWeight, weights);
  const wholesaleUnitPrice = calcClientPrice(wholesaleLitres, weights);
  const wholesaleDiscount = Math.round(
    (wholesaleUnitPrice * config.wholesale_discount_percent) / 100
  );

  // Cart calculations
  const cartTotalCount = cart.reduce((s, i) => s + i.quantity, 0);
  const cartTotalLitres =
    Math.round(cart.reduce((s, i) => s + i.weight_ltr * i.quantity, 0) * 1000) / 1000;
  const cartSubtotal = cart.reduce(
    (s, i) => s + calcClientPrice(i.weight_ltr, weights) * i.quantity,
    0
  );
  const qualifiesWholesale = cartTotalLitres >= config.wholesale_min_litres;
  const cartDiscount = qualifiesWholesale
    ? Math.round((cartSubtotal * config.wholesale_discount_percent) / 100)
    : 0;
  const deliveryFee =
    zone === "outside_dhaka" ? config.outside_dhaka_fee : config.inside_dhaka_fee;
  const finalTotal = Math.max(0, cartSubtotal - cartDiscount + deliveryFee);

  function addRetailToCart() {
    setCart((prev) => {
      const idx = prev.findIndex((i) => Math.abs(i.weight_ltr - selectedWeight) < 0.001);
      if (idx > -1) {
        return prev.map((item, i) =>
          i === idx ? { ...item, quantity: item.quantity + qty } : item
        );
      }
      return [...prev, { weight_ltr: selectedWeight, quantity: qty }];
    });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
    setCartOpen(true);
  }

  function addWholesaleToCart() {
    setCart((prev) => [...prev, { weight_ltr: wholesaleLitres, quantity: 1 }]);
    setCartOpen(true);
  }

  function updateCartQty(idx: number, delta: number) {
    setCart((prev) =>
      prev
        .map((item, i) =>
          i === idx ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  async function submitCodOrder(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          order_type: qualifiesWholesale ? "wholesale" : "retail",
          customer_name: customerName,
          business_name: businessName,
          phone,
          address,
          zone,
          note,
          items: cart,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Failed to place order");
      } else {
        setConfirmed(data.order);
        setCart([]);
        setCustomerName("");
        setBusinessName("");
        setPhone("");
        setAddress("");
        setNote("");
      }
    } catch {
      setErrorMsg("Network error. Please try WhatsApp.");
    } finally {
      setSubmitting(false);
    }
  }

  const cleanWa = config.whatsapp_number.replace(/[^0-9]/g, "");
  const whatsappDirectUrl = `https://wa.me/${cleanWa}?text=${encodeURIComponent(
    lang === "bn"
      ? `আসসালামু আলাইকুম! আমি ${config.brand_name_bn} থেকে ${config.item_name_bn} অর্ডার করতে চাই।`
      : `Hello! I would like to order ${config.item_name_en} from ${config.brand_name_en}.`
  )}`;

  const whatsappOrderUrl = confirmed
    ? `https://wa.me/${cleanWa}?text=${encodeURIComponent(
        `Order Confirmed (${confirmed.order_code})\nType: ${confirmed.order_type.toUpperCase()}\nTotal Volume: ${confirmed.total_litres} Ltr\nTotal COD: ${confirmed.currency_symbol}${confirmed.total_price}\nName: ${confirmed.customer_name}\nPhone: ${confirmed.phone}`
      )}`
    : whatsappDirectUrl;

  return (
    <div className="min-h-screen bg-[#FDF7E7] text-[#4A2511] selection:bg-[#E59A15] selection:text-white">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[#4A2511]/10 bg-[#FDF7E7]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <a href="#" className="flex items-center gap-3">
            <GawaghorLogo className="h-11 w-11 rounded-xl shadow-sm ring-1 ring-[#4A2511]/15" />
            <div>
              <span className="block text-xl font-extrabold leading-tight text-[#4A2511]">
                {config.brand_name_bn}
              </span>
              <span className="block text-[10px] font-bold tracking-[0.22em] text-[#C9820B]">
                {config.brand_name_en}
              </span>
            </div>
          </a>

          <nav className="hidden items-center gap-6 text-sm font-bold md:flex">
            <a href="#process" className="hover:text-[#C9820B]">
              {t.navProcess}
            </a>
            <a href="#order-ghee" className="hover:text-[#C9820B]">
              {t.navOrder}
            </a>
            <a
              href="#order-ghee"
              onClick={() => setMode("wholesale")}
              className="hover:text-[#C9820B]"
            >
              {t.navWholesale}
            </a>
          </nav>

          <div className="flex items-center gap-2">
            {/* Bangla / English Toggle */}
            <button
              type="button"
              onClick={() => setLang((l) => (l === "bn" ? "en" : "bn"))}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#4A2511]/20 bg-white px-3 py-1.5 text-xs font-extrabold text-[#4A2511] transition hover:bg-[#FAF0D7]"
            >
              <Globe className="h-3.5 w-3.5 text-[#C9820B]" />
              {lang === "bn" ? "EN" : "বাং"}
            </button>

            {/* Cart Button */}
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative inline-flex items-center gap-1.5 rounded-full bg-[#4A2511] px-4 py-2 text-xs font-bold text-[#FDF7E7] shadow-sm transition hover:bg-[#361A0B]"
            >
              <ShoppingCart className="h-4 w-4 text-[#F5B427]" />
              <span className="hidden sm:inline">{t.cart}</span>
              {cartTotalCount > 0 && (
                <span className="ml-0.5 rounded-full bg-[#E59A15] px-1.5 py-0.5 text-[10px] font-black text-white">
                  {cartTotalCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section (Casa Brulee editorial luxury animation) */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#FAF0D7] to-[#FDF7E7] py-14 sm:py-24">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#E59A15]/40 bg-[#FFFDF5] px-4 py-1.5 text-xs font-bold text-[#9A5B04] shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-[#E59A15]" />
              {lang === "bn" ? config.hero_badge_bn : config.hero_badge_en}
            </div>

            <h1 className="text-4xl font-extrabold leading-[1.12] tracking-tight text-[#4A2511] sm:text-6xl">
              {lang === "bn" ? config.hero_title_bn : config.hero_title_en}
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#6B4226] sm:text-lg">
              {lang === "bn" ? config.hero_subtitle_bn : config.hero_subtitle_en}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#order-ghee"
                className="inline-flex items-center gap-2 rounded-full bg-[#E59A15] px-7 py-3.5 text-sm font-extrabold text-white shadow-md transition hover:bg-[#C9820B]"
              >
                <ShoppingBag className="h-4 w-4" />
                {t.orderNow}
              </a>
              <a
                href={whatsappDirectUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border-2 border-[#16A34A] bg-white px-6 py-3 text-sm font-bold text-[#15803D] transition hover:bg-[#16A34A] hover:text-white"
              >
                <MessageCircle className="h-4 w-4" />
                {config.whatsapp_number}
              </a>
            </div>

            <p className="text-xs font-semibold text-[#9A5B04]">↓ {t.scrollHint}</p>
          </motion.div>

          {/* Animated Clear Plastic Jar Showcase */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="relative flex flex-col items-center justify-center rounded-3xl border border-[#4A2511]/10 bg-[#FFFDF7] p-8 shadow-2xl"
          >
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              <JarIllustration className="h-72 w-72 sm:h-80 sm:w-80" />
            </motion.div>
            <div className="mt-2 text-center">
              <p className="text-lg font-extrabold text-[#4A2511]">
                {lang === "bn" ? config.item_name_bn : config.item_name_en}
              </p>
              <p className="text-xs font-semibold text-[#6B4226]">{t.jarLabel}</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Scroll-Animated 10-Stage Village Ghee Process */}
      <VillageProcessStory
        lang={lang}
        eyebrow={t.processEyebrow}
        heading={t.processHeading}
      />

      {/* Single Item Dynamic Weight Builder + Retail & Wholesale */}
      <section id="order-ghee" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="grid items-center gap-10 rounded-3xl border border-[#4A2511]/15 bg-[#FFFDF7] p-6 shadow-xl sm:p-12 lg:grid-cols-12">
          {/* Left: Clear Jar Visual */}
          <div className="flex flex-col items-center rounded-3xl bg-[#FAF0D7]/70 p-8 lg:col-span-5">
            <JarIllustration className="h-64 w-64 sm:h-72 sm:w-72" />
            <span className="mt-3 rounded-full bg-[#DCFCE7] px-3.5 py-1 text-xs font-bold text-[#166534]">
              {t.inStock}: {config.stock_litres} {t.litresUnit}
            </span>
          </div>

          {/* Right: Retail & Wholesale Configurator */}
          <div className="space-y-6 lg:col-span-7">
            <div>
              <h2 className="text-3xl font-extrabold text-[#4A2511] sm:text-4xl">
                {lang === "bn" ? config.item_name_bn : config.item_name_en}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#6B4226]">
                {lang === "bn" ? config.item_desc_bn : config.item_desc_en}
              </p>
            </div>

            {/* Retail / Wholesale Mode Switch */}
            <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[#FAF0D7] p-1.5">
              <button
                type="button"
                onClick={() => setMode("retail")}
                className={`rounded-xl py-2.5 text-xs font-extrabold transition sm:text-sm ${
                  mode === "retail"
                    ? "bg-[#4A2511] text-white shadow"
                    : "text-[#4A2511] hover:bg-white/60"
                }`}
              >
                {t.retailTab}
              </button>
              <button
                type="button"
                onClick={() => setMode("wholesale")}
                className={`rounded-xl py-2.5 text-xs font-extrabold transition sm:text-sm ${
                  mode === "wholesale"
                    ? "bg-[#E59A15] text-white shadow"
                    : "text-[#4A2511] hover:bg-white/60"
                }`}
              >
                {t.wholesaleTab}
              </button>
            </div>

            {mode === "retail" ? (
              <div className="space-y-5">
                {/* Weight Presets + Custom Stepper */}
                <div>
                  <label className="mb-2 block text-xs font-extrabold uppercase tracking-wider text-[#4A2511]">
                    {t.selectWeight}
                  </label>
                  <div className="flex flex-wrap gap-2.5">
                    {weights.map((w) => (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => setSelectedWeight(w.weight_ltr)}
                        className={`rounded-xl border px-4 py-2.5 text-left transition ${
                          Math.abs(selectedWeight - w.weight_ltr) < 0.001
                            ? "border-[#E59A15] bg-[#FAF0D7] ring-2 ring-[#E59A15]/30"
                            : "border-[#4A2511]/15 bg-white hover:bg-[#FDF7E7]"
                        }`}
                      >
                        <span className="block text-xs font-extrabold">
                          {lang === "bn" ? w.label_bn : w.label_en}
                        </span>
                        <span className="block text-sm font-black text-[#D48806]">
                          {sym}
                          {w.price}
                        </span>
                      </button>
                    ))}
                  </div>

                  {/* Increase/Decrease Weight by 0.25 Ltr */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#4A2511]/10 bg-[#FDF7E7] p-4">
                    <div>
                      <span className="block text-xs font-bold text-[#6B4226]">
                        {t.customStepHint}
                      </span>
                      <span className="text-lg font-black text-[#4A2511]">
                        {selectedWeight} {t.litresUnit} → {sym}
                        {currentUnitPrice}
                      </span>
                    </div>
                    <div className="inline-flex items-center rounded-xl border border-[#4A2511]/20 bg-white">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedWeight((w) =>
                            Math.max(0.25, Math.round((w - 0.25) * 100) / 100)
                          )
                        }
                        className="p-2.5 hover:bg-[#FAF0D7]"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-16 text-center text-sm font-extrabold">
                        {selectedWeight}L
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedWeight((w) => Math.round((w + 0.25) * 100) / 100)
                        }
                        className="p-2.5 hover:bg-[#FAF0D7]"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Quantity & Add to Cart */}
                <div className="flex flex-wrap items-center gap-4">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#6B4226]">
                      {t.quantity}
                    </label>
                    <div className="inline-flex items-center rounded-xl border border-[#4A2511]/20 bg-white">
                      <button
                        type="button"
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                        className="p-3 hover:bg-[#FAF0D7]"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-12 text-center text-sm font-extrabold">{qty}</span>
                      <button
                        type="button"
                        onClick={() => setQty((q) => Math.min(100, q + 1))}
                        className="p-3 hover:bg-[#FAF0D7]"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={addRetailToCart}
                    className="mt-5 flex flex-1 items-center justify-center gap-2 rounded-full bg-[#E59A15] px-6 py-3.5 text-sm font-extrabold text-white shadow-lg transition hover:bg-[#C9820B]"
                  >
                    <ShoppingCart className="h-4 w-4" />
                    {addedFeedback
                      ? t.addedToast
                      : `${t.addToCart} • ${sym}${currentUnitPrice * qty}`}
                  </button>
                </div>
              </div>
            ) : (
              /* Wholesale / Bulk Mode */
              <div className="space-y-5">
                <div className="rounded-2xl border border-[#E59A15]/40 bg-[#FAF0D7] p-4 text-xs font-bold text-[#9A5B04]">
                  <Package className="mb-1 inline h-4 w-4 mr-1.5" />
                  {t.wholesaleRule
                    .replace("{min}", String(config.wholesale_min_litres))
                    .replace("{pct}", String(config.wholesale_discount_percent))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#4A2511]/15 bg-[#FDF7E7] p-4">
                  <div>
                    <label className="block text-xs font-bold text-[#6B4226]">
                      {t.wholesaleLitresLabel}
                    </label>
                    <p className="mt-1 text-2xl font-black text-[#D48806]">
                      {sym}
                      {wholesaleUnitPrice - wholesaleDiscount}{" "}
                      <span className="text-xs font-semibold text-[#6B4226] line-through">
                        {sym}
                        {wholesaleUnitPrice}
                      </span>
                    </p>
                  </div>
                  <div className="inline-flex items-center rounded-xl border border-[#4A2511]/20 bg-white">
                    <button
                      type="button"
                      onClick={() =>
                        setWholesaleLitres((v) =>
                          Math.max(config.wholesale_min_litres, v - 1)
                        )
                      }
                      className="p-3 hover:bg-[#FAF0D7]"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-16 text-center text-sm font-extrabold">
                      {wholesaleLitres}L
                    </span>
                    <button
                      type="button"
                      onClick={() => setWholesaleLitres((v) => v + 1)}
                      className="p-3 hover:bg-[#FAF0D7]"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={addWholesaleToCart}
                    className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#4A2511] px-6 py-3.5 text-sm font-extrabold text-white shadow-lg hover:bg-[#361A0B]"
                  >
                    <ShoppingCart className="h-4 w-4 text-[#F5B427]" />
                    {t.addToCart} ({wholesaleLitres}L)
                  </button>
                  <a
                    href={`https://wa.me/${cleanWa}?text=${encodeURIComponent(
                      `Hello! I need a Wholesale/Bulk quote for ${wholesaleLitres} Litres of ${config.item_name_en}.`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#16A34A] px-5 py-3 text-sm font-bold text-[#15803D] hover:bg-[#16A34A] hover:text-white"
                  >
                    <MessageCircle className="h-4 w-4" />
                    {t.whatsapp}
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Slide-Over Cart & COD Checkout Drawer */}
      <AnimatePresence>
        {cartOpen && (
          <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="flex h-full w-full max-w-md flex-col bg-[#FDF7E7] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[#4A2511]/10 px-6 py-4">
                <h3 className="text-lg font-extrabold text-[#4A2511]">{t.cartTitle}</h3>
                <button
                  onClick={() => setCartOpen(false)}
                  className="rounded-full p-1.5 hover:bg-[#FAF0D7]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-5">
                {confirmed ? (
                  <div className="rounded-2xl border border-[#16A34A]/30 bg-[#F0FDF4] p-6 text-center">
                    <CheckCircle2 className="mx-auto h-12 w-12 text-[#16A34A]" />
                    <h4 className="mt-3 text-xl font-extrabold text-[#14532D]">
                      {t.orderSuccessTitle}
                    </h4>
                    <p className="mt-1 text-sm font-bold text-[#166534]">
                      #{confirmed.order_code} • {confirmed.total_litres} {t.litresUnit} •{" "}
                      {confirmed.currency_symbol}
                      {confirmed.total_price}
                    </p>
                    <div className="mt-5 flex flex-col gap-2.5">
                      <a
                        href={whatsappOrderUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-[#16A34A] px-5 py-3 text-xs font-bold text-white"
                      >
                        <MessageCircle className="h-4 w-4" />
                        {t.sendWhatsappOrder}
                      </a>
                      <button
                        type="button"
                        onClick={() => setConfirmed(null)}
                        className="rounded-full border border-[#4A2511]/20 py-2.5 text-xs font-bold"
                      >
                        {t.newOrderBtn}
                      </button>
                    </div>
                  </div>
                ) : cart.length === 0 ? (
                  <p className="py-16 text-center text-sm text-[#6B4226]">{t.cartEmpty}</p>
                ) : (
                  <div className="space-y-6">
                    {/* Cart items */}
                    <div className="space-y-3">
                      {cart.map((item, idx) => {
                        const unit = calcClientPrice(item.weight_ltr, weights);
                        return (
                          <div
                            key={`${item.weight_ltr}-${idx}`}
                            className="flex items-center justify-between rounded-2xl border border-[#4A2511]/10 bg-white p-3.5"
                          >
                            <div>
                              <p className="text-sm font-extrabold">
                                {item.weight_ltr} {t.litresUnit}
                              </p>
                              <p className="text-xs text-[#6B4226]">
                                {sym}
                                {unit} × {item.quantity} ={" "}
                                <strong className="text-[#D48806]">
                                  {sym}
                                  {unit * item.quantity}
                                </strong>
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => updateCartQty(idx, -1)}
                                className="rounded-lg border p-1.5 hover:bg-[#FAF0D7]"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="w-6 text-center text-xs font-bold">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => updateCartQty(idx, 1)}
                                className="rounded-lg border p-1.5 hover:bg-[#FAF0D7]"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() => updateCartQty(idx, -item.quantity)}
                                className="p-1.5 text-red-600"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* COD Form */}
                    <form onSubmit={submitCodOrder} className="space-y-3">
                      <div>
                        <label className="mb-1 block text-xs font-bold">
                          {t.deliveryZone}
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setZone("inside_dhaka")}
                            className={`rounded-xl border py-2 text-xs font-bold ${
                              zone === "inside_dhaka"
                                ? "bg-[#4A2511] text-white"
                                : "bg-white text-[#4A2511]"
                            }`}
                          >
                            {t.insideDhaka} ({sym}
                            {config.inside_dhaka_fee})
                          </button>
                          <button
                            type="button"
                            onClick={() => setZone("outside_dhaka")}
                            className={`rounded-xl border py-2 text-xs font-bold ${
                              zone === "outside_dhaka"
                                ? "bg-[#4A2511] text-white"
                                : "bg-white text-[#4A2511]"
                            }`}
                          >
                            {t.outsideDhaka} ({sym}
                            {config.outside_dhaka_fee})
                          </button>
                        </div>
                      </div>

                      <input
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder={t.fullName}
                        className="w-full rounded-xl border border-[#4A2511]/20 bg-white px-3.5 py-2.5 text-sm"
                      />

                      {qualifiesWholesale && (
                        <input
                          value={businessName}
                          onChange={(e) => setBusinessName(e.target.value)}
                          placeholder={t.businessName}
                          className="w-full rounded-xl border border-[#4A2511]/20 bg-white px-3.5 py-2.5 text-sm"
                        />
                      )}

                      <input
                        required
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder={t.phone}
                        className="w-full rounded-xl border border-[#4A2511]/20 bg-white px-3.5 py-2.5 text-sm"
                      />
                      <textarea
                        required
                        rows={2}
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder={t.address}
                        className="w-full rounded-xl border border-[#4A2511]/20 bg-white px-3.5 py-2.5 text-sm"
                      />
                      <input
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder={t.note}
                        className="w-full rounded-xl border border-[#4A2511]/20 bg-white px-3.5 py-2.5 text-sm"
                      />

                      {/* Totals */}
                      <div className="space-y-1 rounded-2xl bg-[#FAF0D7] p-4 text-xs font-semibold">
                        <div className="flex justify-between">
                          <span>{t.subtotal}</span>
                          <span>
                            {sym}
                            {cartSubtotal}
                          </span>
                        </div>
                        {cartDiscount > 0 && (
                          <div className="flex justify-between text-[#16A34A]">
                            <span>
                              {t.wholesaleDiscount} ({config.wholesale_discount_percent}%)
                            </span>
                            <span>
                              -{sym}
                              {cartDiscount}
                            </span>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span>{t.deliveryFee}</span>
                          <span>
                            {sym}
                            {deliveryFee}
                          </span>
                        </div>
                        <div className="flex justify-between border-t border-[#4A2511]/15 pt-2 text-sm font-black">
                          <span>{t.totalCod}</span>
                          <span className="text-[#D48806]">
                            {sym}
                            {finalTotal}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 rounded-xl bg-[#F0FDF4] px-3 py-2 text-[11px] font-bold text-[#15803D]">
                        <Truck className="h-4 w-4 shrink-0" />
                        {t.codNotice}
                      </div>

                      {errorMsg && (
                        <p className="text-xs font-bold text-red-600">{errorMsg}</p>
                      )}

                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full rounded-full bg-[#E59A15] py-3.5 text-sm font-extrabold text-white shadow-lg hover:bg-[#C9820B]"
                      >
                        {submitting ? t.placing : `${t.confirmOrder} • ${sym}${finalTotal}`}
                      </button>
                    </form>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="border-t border-[#4A2511]/15 bg-[#4A2511] py-10 text-[#FDF7E7]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
          <div>
            <p className="text-lg font-extrabold">
              {config.brand_name_bn} • {config.brand_name_en}
            </p>
            <p className="text-xs text-[#FDF7E7]/75">
              {lang === "bn" ? config.item_name_bn : config.item_name_en}
            </p>
          </div>
          <div className="flex items-center gap-5 text-xs font-semibold">
            <a href={whatsappDirectUrl} target="_blank" rel="noreferrer" className="text-[#86EFAC]">
              WhatsApp: {config.whatsapp_number}
            </a>
            <Link
              href="/admin"
              className="rounded-full border border-[#FDF7E7]/25 px-3.5 py-1.5 hover:bg-white/10"
            >
              {t.controlPanel}
            </Link>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp */}
      <a
        href={whatsappDirectUrl}
        target="_blank"
        rel="noreferrer"
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-[#16A34A] px-4 py-3 text-sm font-bold text-white shadow-xl transition hover:scale-105"
      >
        <MessageCircle className="h-5 w-5" />
        <span className="hidden sm:inline">{t.whatsapp}</span>
      </a>
    </div>
  );
}
