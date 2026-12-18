"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  Scale,
  Settings,
  ShoppingCart,
  Trash2,
} from "lucide-react";

interface OrderItem {
  weight_ltr: number;
  label: string;
  quantity: number;
  unit_price: number;
  line_total: number;
}

interface Order {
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
  total_price: number;
  currency_code: string;
  note: string;
  status: string;
}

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

const STATUSES = ["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"];

export default function AdminControlPanel() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [tab, setTab] = useState<"orders" | "general" | "weights">("orders");

  const [orders, setOrders] = useState<Order[]>([]);
  const [weights, setWeights] = useState<WeightOption[]>([]);
  const [config, setConfig] = useState<SiteConfig | null>(null);
  const [orderFilter, setOrderFilter] = useState("All");
  const [toast, setToast] = useState("");

  // Add new weight form
  const [newWeight, setNewWeight] = useState({
    weight_ltr: 2,
    label_bn: "২ লিটার",
    label_en: "2 Litres",
    price: 2900,
  });

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2500);
  };

  const loadDashboard = useCallback(async () => {
    const res = await fetch("/api/admin/dashboard");
    if (res.status === 401) {
      setAuthed(false);
      return;
    }
    const data = await res.json();
    setOrders(data.orders || []);
    setWeights(data.weights || []);
    setConfig(data.config || null);
    setAuthed(true);
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) {
      setLoginError("Incorrect password");
      return;
    }
    setPassword("");
    loadDashboard();
  }

  async function handleLogout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    setAuthed(false);
  }

  async function updateOrderStatus(id: number, status: string) {
    await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
    notify("Order status updated!");
  }

  async function deleteOrder(id: number) {
    if (!confirm("Delete this order?")) return;
    await fetch(`/api/admin/orders/${id}`, { method: "DELETE" });
    setOrders((prev) => prev.filter((o) => o.id !== id));
  }

  async function saveGeneralConfig(e: React.FormEvent) {
    e.preventDefault();
    if (!config) return;
    await fetch("/api/admin/dashboard", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "config", config }),
    });
    notify("All General & Item Settings Saved!");
  }

  async function saveWeight(w: WeightOption) {
    await fetch("/api/admin/dashboard", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "weight", ...w }),
    });
    notify(`Saved ${w.weight_ltr} Ltr!`);
  }

  async function addWeight(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/admin/dashboard", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "add_weight", ...newWeight }),
    });
    notify("New weight tier added!");
    loadDashboard();
  }

  if (authed === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FDF7E7]">
        Loading Control Panel...
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FDF7E7] px-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm rounded-3xl border border-[#4A2511]/15 bg-white p-8 shadow-xl"
        >
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#FAF0D7] text-[#4A2511]">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="text-center text-2xl font-extrabold text-[#4A2511]">
            Gawaghor Control Panel
          </h1>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Admin password"
            className="mt-6 w-full rounded-xl border border-[#4A2511]/20 px-4 py-3 text-sm"
          />
          {loginError && <p className="mt-2 text-xs font-bold text-red-600">{loginError}</p>}
          <button
            type="submit"
            className="mt-4 w-full rounded-full bg-[#4A2511] py-3 text-sm font-bold text-white"
          >
            Login
          </button>
          <Link href="/" className="mt-4 block text-center text-xs font-bold text-[#6B4226]">
            ← Back to Store
          </Link>
        </form>
      </div>
    );
  }

  const sym = config?.currency_symbol || "৳";
  const filteredOrders =
    orderFilter === "All"
      ? orders
      : orderFilter === "wholesale" || orderFilter === "retail"
      ? orders.filter((o) => o.order_type === orderFilter)
      : orders.filter((o) => o.status === orderFilter);

  return (
    <div className="min-h-screen bg-[#FDF7E7] px-4 py-8 text-[#4A2511] sm:px-6">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link href="/" className="inline-flex items-center gap-1 text-xs font-bold">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Storefront
            </Link>
            <h1 className="text-2xl font-extrabold sm:text-3xl">Gawaghor Control Panel</h1>
          </div>
          <div className="flex items-center gap-2.5">
            {toast && (
              <span className="rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-bold text-[#166534]">
                {toast}
              </span>
            )}
            <button
              onClick={loadDashboard}
              className="inline-flex items-center gap-1 rounded-full border bg-white px-4 py-2 text-xs font-bold"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Refresh
            </button>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1 rounded-full bg-[#4A2511] px-4 py-2 text-xs font-bold text-white"
            >
              <LogOut className="h-3.5 w-3.5" /> Logout
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setTab("orders")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-extrabold ${
              tab === "orders" ? "bg-[#4A2511] text-white" : "bg-white text-[#4A2511]"
            }`}
          >
            <ShoppingCart className="h-4 w-4" /> Orders ({orders.length})
          </button>
          <button
            onClick={() => setTab("general")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-extrabold ${
              tab === "general" ? "bg-[#4A2511] text-white" : "bg-white text-[#4A2511]"
            }`}
          >
            <Settings className="h-4 w-4" /> General &amp; Item Setup
          </button>
          <button
            onClick={() => setTab("weights")}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-extrabold ${
              tab === "weights" ? "bg-[#4A2511] text-white" : "bg-white text-[#4A2511]"
            }`}
          >
            <Scale className="h-4 w-4" /> Weight &amp; Price Setup
          </button>
        </div>

        {/* TAB 1: ORDERS */}
        {tab === "orders" && (
          <div className="rounded-3xl border border-[#4A2511]/15 bg-white p-6 shadow-sm">
            <div className="mb-4 flex flex-wrap gap-2">
              {["All", "retail", "wholesale", ...STATUSES].map((f) => (
                <button
                  key={f}
                  onClick={() => setOrderFilter(f)}
                  className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${
                    orderFilter === f ? "bg-[#E59A15] text-white" : "bg-[#FAF0D7]"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b text-xs uppercase text-[#6B4226]">
                  <tr>
                    <th className="py-3 pr-4">Order</th>
                    <th className="py-3 pr-4">Customer</th>
                    <th className="py-3 pr-4">Items / Volume</th>
                    <th className="py-3 pr-4">COD Total</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3">Delete</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {filteredOrders.map((o) => {
                    let parsedItems: OrderItem[] = [];
                    try {
                      parsedItems = JSON.parse(o.items_json || "[]");
                    } catch {
                      parsedItems = [];
                    }
                    return (
                      <tr key={o.id} className="align-top">
                        <td className="py-3 pr-4 font-bold">
                          {o.order_code}
                          <span
                            className={`mt-1 block w-fit rounded-full px-2 py-0.5 text-[10px] uppercase ${
                              o.order_type === "wholesale"
                                ? "bg-[#E59A15] text-white"
                                : "bg-[#FAF0D7] text-[#4A2511]"
                            }`}
                          >
                            {o.order_type}
                          </span>
                        </td>
                        <td className="py-3 pr-4">
                          <p className="font-bold">{o.customer_name}</p>
                          {o.business_name && (
                            <p className="text-xs font-semibold text-[#9A5B04]">
                              {o.business_name}
                            </p>
                          )}
                          <a href={`tel:${o.phone}`} className="text-xs font-bold text-[#16A34A]">
                            {o.phone}
                          </a>
                          <p className="max-w-xs text-xs text-[#6B4226]">
                            {o.zone} — {o.address}
                          </p>
                        </td>
                        <td className="py-3 pr-4 text-xs">
                          {parsedItems.map((it, i) => (
                            <div key={i}>
                              {it.weight_ltr}L × {it.quantity}
                            </div>
                          ))}
                          <strong className="text-[#4A2511]">
                            Total: {o.total_litres} Ltr
                          </strong>
                        </td>
                        <td className="py-3 pr-4 font-black text-[#D48806]">
                          {sym}
                          {o.total_price}
                        </td>
                        <td className="py-3 pr-4">
                          <select
                            value={o.status}
                            onChange={(e) => updateOrderStatus(o.id, e.target.value)}
                            className="rounded-lg border bg-[#FDF7E7] px-2 py-1 text-xs font-bold"
                          >
                            {STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3">
                          <button
                            onClick={() => deleteOrder(o.id)}
                            className="p-1 text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: GENERAL & ITEM SETUP (Zero Static Code) */}
        {tab === "general" && config && (
          <form
            onSubmit={saveGeneralConfig}
            className="grid gap-6 rounded-3xl border border-[#4A2511]/15 bg-white p-6 shadow-sm md:grid-cols-2"
          >
            <h2 className="text-lg font-extrabold md:col-span-2">
              General Site, Single Item, Currency &amp; Wholesale Setup
            </h2>

            {(
              [
                ["brand_name_bn", "Brand Name (Bangla)"],
                ["brand_name_en", "Brand Name (English)"],
                ["item_name_bn", "Item Name (Bangla)"],
                ["item_name_en", "Item Name (English)"],
                ["hero_badge_bn", "Hero Badge (Bangla)"],
                ["hero_badge_en", "Hero Badge (English)"],
                ["hero_title_bn", "Hero Title (Bangla)"],
                ["hero_title_en", "Hero Title (English)"],
                ["whatsapp_number", "WhatsApp Number"],
                ["currency_code", "Currency Code (e.g. BDT)"],
                ["currency_symbol", "Currency Symbol (e.g. ৳)"],
              ] as [keyof SiteConfig, string][]
            ).map(([key, label]) => (
              <div key={key}>
                <label className="mb-1 block text-xs font-bold">{label}</label>
                <input
                  value={String(config[key])}
                  onChange={(e) => setConfig({ ...config, [key]: e.target.value })}
                  className="w-full rounded-xl border border-[#4A2511]/20 px-3 py-2 text-sm"
                />
              </div>
            ))}

            {(
              [
                ["stock_litres", "Available Stock (Litres)"],
                ["inside_dhaka_fee", "Inside Dhaka Delivery Fee"],
                ["outside_dhaka_fee", "Outside Dhaka Delivery Fee"],
                ["wholesale_min_litres", "Wholesale Minimum Litres"],
                ["wholesale_discount_percent", "Wholesale Discount (%)"],
              ] as [keyof SiteConfig, string][]
            ).map(([key, label]) => (
              <div key={key}>
                <label className="mb-1 block text-xs font-bold">{label}</label>
                <input
                  type="number"
                  step="0.01"
                  value={Number(config[key])}
                  onChange={(e) => setConfig({ ...config, [key]: Number(e.target.value) })}
                  className="w-full rounded-xl border border-[#4A2511]/20 px-3 py-2 text-sm font-bold"
                />
              </div>
            ))}

            <div className="md:col-span-2 grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold">Item Description (Bangla)</label>
                <textarea
                  rows={2}
                  value={config.item_desc_bn}
                  onChange={(e) => setConfig({ ...config, item_desc_bn: e.target.value })}
                  className="w-full rounded-xl border border-[#4A2511]/20 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">Item Description (English)</label>
                <textarea
                  rows={2}
                  value={config.item_desc_en}
                  onChange={(e) => setConfig({ ...config, item_desc_en: e.target.value })}
                  className="w-full rounded-xl border border-[#4A2511]/20 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">Hero Subtitle (Bangla)</label>
                <textarea
                  rows={2}
                  value={config.hero_subtitle_bn}
                  onChange={(e) => setConfig({ ...config, hero_subtitle_bn: e.target.value })}
                  className="w-full rounded-xl border border-[#4A2511]/20 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold">Hero Subtitle (English)</label>
                <textarea
                  rows={2}
                  value={config.hero_subtitle_en}
                  onChange={(e) => setConfig({ ...config, hero_subtitle_en: e.target.value })}
                  className="w-full rounded-xl border border-[#4A2511]/20 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-full bg-[#E59A15] py-3.5 text-sm font-extrabold text-white md:col-span-2"
            >
              Save All General Settings
            </button>
          </form>
        )}

        {/* TAB 3: WEIGHT & PRICE TIERS */}
        {tab === "weights" && (
          <div className="space-y-6">
            <div className="rounded-3xl border border-[#4A2511]/15 bg-white p-6 shadow-sm space-y-4">
              <h2 className="text-lg font-extrabold">Weight Tiers &amp; Pricing ({sym})</h2>
              {weights.map((w) => (
                <div
                  key={w.id}
                  className="grid items-end gap-3 rounded-2xl bg-[#FAF0D7]/60 p-4 sm:grid-cols-5"
                >
                  <div>
                    <label className="text-[11px] font-bold">Litres</label>
                    <input
                      type="number"
                      step="0.05"
                      value={w.weight_ltr}
                      onChange={(e) =>
                        setWeights((prev) =>
                          prev.map((x) =>
                            x.id === w.id ? { ...x, weight_ltr: Number(e.target.value) } : x
                          )
                        )
                      }
                      className="w-full rounded-lg border bg-white px-2.5 py-1.5 text-sm font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold">Bangla Label</label>
                    <input
                      value={w.label_bn}
                      onChange={(e) =>
                        setWeights((prev) =>
                          prev.map((x) => (x.id === w.id ? { ...x, label_bn: e.target.value } : x))
                        )
                      }
                      className="w-full rounded-lg border bg-white px-2.5 py-1.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold">English Label</label>
                    <input
                      value={w.label_en}
                      onChange={(e) =>
                        setWeights((prev) =>
                          prev.map((x) => (x.id === w.id ? { ...x, label_en: e.target.value } : x))
                        )
                      }
                      className="w-full rounded-lg border bg-white px-2.5 py-1.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold">Price ({sym})</label>
                    <input
                      type="number"
                      value={w.price}
                      onChange={(e) =>
                        setWeights((prev) =>
                          prev.map((x) =>
                            x.id === w.id ? { ...x, price: Number(e.target.value) } : x
                          )
                        )
                      }
                      className="w-full rounded-lg border bg-white px-2.5 py-1.5 text-sm font-bold"
                    />
                  </div>
                  <button
                    onClick={() => saveWeight(w)}
                    className="rounded-lg bg-[#4A2511] py-2 text-xs font-bold text-white"
                  >
                    Save
                  </button>
                </div>
              ))}
            </div>

            <form
              onSubmit={addWeight}
              className="grid items-end gap-3 rounded-3xl border bg-white p-6 shadow-sm sm:grid-cols-5"
            >
              <div>
                <label className="text-[11px] font-bold">New Litres</label>
                <input
                  type="number"
                  step="0.05"
                  value={newWeight.weight_ltr}
                  onChange={(e) =>
                    setNewWeight({ ...newWeight, weight_ltr: Number(e.target.value) })
                  }
                  className="w-full rounded-lg border px-2.5 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold">Bangla Label</label>
                <input
                  value={newWeight.label_bn}
                  onChange={(e) => setNewWeight({ ...newWeight, label_bn: e.target.value })}
                  className="w-full rounded-lg border px-2.5 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold">English Label</label>
                <input
                  value={newWeight.label_en}
                  onChange={(e) => setNewWeight({ ...newWeight, label_en: e.target.value })}
                  className="w-full rounded-lg border px-2.5 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold">Price ({sym})</label>
                <input
                  type="number"
                  value={newWeight.price}
                  onChange={(e) =>
                    setNewWeight({ ...newWeight, price: Number(e.target.value) })
                  }
                  className="w-full rounded-lg border px-2.5 py-1.5 text-sm"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1 rounded-lg bg-[#E59A15] py-2 text-xs font-extrabold text-white"
              >
                <Plus className="h-4 w-4" /> Add Weight
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
