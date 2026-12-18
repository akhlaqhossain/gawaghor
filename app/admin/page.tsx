"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Lock,
  LogOut,
  Package,
  RefreshCw,
  ShoppingCart,
  Trash2,
} from "lucide-react";

interface Order {
  id: number;
  order_code: string;
  customer_name: string;
  phone: string;
  address: string;
  zone: string;
  size_label: string;
  quantity: number;
  total_price: number;
  note: string;
  status: string;
  created_at: string;
}

interface Product {
  id: number;
  size_label: string;
  price: number;
  stock: number;
  is_active: number;
}

interface Settings {
  inside_dhaka_fee: number;
  outside_dhaka_fee: number;
}

const STATUSES = ["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"];

export default function AdminControlPanel() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [settings, setSettings] = useState<Settings>({
    inside_dhaka_fee: 60,
    outside_dhaka_fee: 120,
  });
  const [filter, setFilter] = useState("All");
  const [savingMsg, setSavingMsg] = useState("");

  const loadDashboard = useCallback(async () => {
    const res = await fetch("/api/admin/dashboard");
    if (res.status === 401) {
      setAuthed(false);
      return;
    }
    const data = await res.json();
    setOrders(data.orders || []);
    setProducts(data.products || []);
    if (data.settings) setSettings(data.settings);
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
  }

  async function deleteOrder(id: number) {
    if (!confirm("Delete this order?")) return;
    await fetch(`/api/admin/orders/${id}`, { method: "DELETE" });
    setOrders((prev) => prev.filter((o) => o.id !== id));
  }

  async function saveProduct(p: Product) {
    await fetch("/api/admin/dashboard", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "product", ...p }),
    });
    setSavingMsg(`Saved ${p.size_label}!`);
    setTimeout(() => setSavingMsg(""), 2500);
  }

  async function saveDeliveryFees(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/admin/dashboard", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "settings", ...settings }),
    });
    setSavingMsg("Delivery charges updated!");
    setTimeout(() => setSavingMsg(""), 2500);
  }

  if (authed === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FDF7E7] text-[#4A2511]">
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
          <p className="mt-1 text-center text-xs text-[#6B4226]">
            Enter admin password to manage COD orders &amp; prices
          </p>

          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Admin password"
            className="mt-6 w-full rounded-xl border border-[#4A2511]/20 px-4 py-3 text-sm outline-none focus:border-[#E59A15]"
          />

          {loginError && (
            <p className="mt-2 text-xs font-bold text-red-600">{loginError}</p>
          )}

          <button
            type="submit"
            className="mt-4 w-full rounded-full bg-[#4A2511] py-3 text-sm font-bold text-white hover:bg-[#361A0B]"
          >
            Login
          </button>

          <Link
            href="/"
            className="mt-4 block text-center text-xs font-semibold text-[#6B4226] hover:underline"
          >
            ← Back to Shop
          </Link>
        </form>
      </div>
    );
  }

  const filteredOrders =
    filter === "All" ? orders : orders.filter((o) => o.status === filter);
  const pendingCount = orders.filter((o) => o.status === "Pending").length;
  const deliveredRevenue = orders
    .filter((o) => o.status === "Delivered")
    .reduce((sum, o) => sum + o.total_price, 0);

  return (
    <div className="min-h-screen bg-[#FDF7E7] px-4 py-8 text-[#4A2511] sm:px-6">
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6B4226] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Landing Page
            </Link>
            <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
              Gawaghor Control Panel
            </h1>
          </div>

          <div className="flex items-center gap-3">
            {savingMsg && (
              <span className="rounded-full bg-[#DCFCE7] px-3 py-1 text-xs font-bold text-[#166534]">
                {savingMsg}
              </span>
            )}
            <button
              onClick={loadDashboard}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#4A2511]/20 bg-white px-4 py-2 text-xs font-bold hover:bg-[#FAF0D7]"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Refresh
            </button>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#4A2511] px-4 py-2 text-xs font-bold text-white"
            >
              <LogOut className="h-3.5 w-3.5" /> Logout
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#4A2511]/10 bg-white p-5 shadow-sm">
            <p className="text-xs font-bold text-[#6B4226]">Total Orders</p>
            <p className="mt-1 text-3xl font-black">{orders.length}</p>
          </div>
          <div className="rounded-2xl border border-[#E59A15]/30 bg-white p-5 shadow-sm">
            <p className="text-xs font-bold text-[#9A5B04]">Pending COD Orders</p>
            <p className="mt-1 text-3xl font-black text-[#D48806]">{pendingCount}</p>
          </div>
          <div className="rounded-2xl border border-[#16A34A]/25 bg-white p-5 shadow-sm">
            <p className="text-xs font-bold text-[#166534]">Delivered Revenue</p>
            <p className="mt-1 text-3xl font-black text-[#16A34A]">
              ৳{deliveredRevenue}
            </p>
          </div>
        </div>

        {/* Bottle Price & Stock Control */}
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-[#4A2511]/15 bg-white p-6 shadow-sm lg:col-span-2">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-extrabold">
              <Package className="h-5 w-5 text-[#D48806]" />
              Bottle Prices &amp; Stock (SQLite)
            </h2>
            <div className="space-y-4">
              {products.map((p) => (
                <div
                  key={p.id}
                  className="flex flex-wrap items-end gap-3 rounded-xl bg-[#FAF0D7]/60 p-4"
                >
                  <div className="min-w-[150px] flex-1">
                    <p className="text-sm font-extrabold">{p.size_label}</p>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold">Price (৳)</label>
                    <input
                      type="number"
                      value={p.price}
                      onChange={(e) =>
                        setProducts((prev) =>
                          prev.map((x) =>
                            x.id === p.id ? { ...x, price: Number(e.target.value) } : x
                          )
                        )
                      }
                      className="w-24 rounded-lg border border-[#4A2511]/20 bg-white px-2.5 py-1.5 text-sm font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold">Stock</label>
                    <input
                      type="number"
                      value={p.stock}
                      onChange={(e) =>
                        setProducts((prev) =>
                          prev.map((x) =>
                            x.id === p.id ? { ...x, stock: Number(e.target.value) } : x
                          )
                        )
                      }
                      className="w-20 rounded-lg border border-[#4A2511]/20 bg-white px-2.5 py-1.5 text-sm font-bold"
                    />
                  </div>
                  <button
                    onClick={() => saveProduct(p)}
                    className="rounded-lg bg-[#4A2511] px-4 py-2 text-xs font-bold text-white hover:bg-[#361A0B]"
                  >
                    Save
                  </button>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={saveDeliveryFees}
            className="rounded-2xl border border-[#4A2511]/15 bg-white p-6 shadow-sm"
          >
            <h2 className="mb-4 text-lg font-extrabold">Delivery Charges</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold">Inside Dhaka (৳)</label>
                <input
                  type="number"
                  value={settings.inside_dhaka_fee}
                  onChange={(e) =>
                    setSettings({ ...settings, inside_dhaka_fee: Number(e.target.value) })
                  }
                  className="mt-1 w-full rounded-lg border border-[#4A2511]/20 px-3 py-2 text-sm font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold">Outside Dhaka (৳)</label>
                <input
                  type="number"
                  value={settings.outside_dhaka_fee}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      outside_dhaka_fee: Number(e.target.value),
                    })
                  }
                  className="mt-1 w-full rounded-lg border border-[#4A2511]/20 px-3 py-2 text-sm font-bold"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-lg bg-[#E59A15] py-2.5 text-xs font-extrabold text-white hover:bg-[#C9820B]"
              >
                Update Delivery Fees
              </button>
            </div>
          </form>
        </div>

        {/* Orders Table */}
        <div className="rounded-2xl border border-[#4A2511]/15 bg-white p-6 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-lg font-extrabold">
              <ShoppingCart className="h-5 w-5 text-[#D48806]" />
              COD Orders
            </h2>

            <div className="flex flex-wrap gap-2">
              {["All", ...STATUSES].map((s) => (
                <button
                  key={s}
                  onClick={() => setFilter(s)}
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    filter === s
                      ? "bg-[#4A2511] text-white"
                      : "bg-[#FAF0D7] text-[#4A2511]"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#6B4226]">
              No orders found yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#4A2511]/15 text-xs uppercase text-[#6B4226]">
                  <tr>
                    <th className="py-3 pr-4">Order</th>
                    <th className="py-3 pr-4">Customer</th>
                    <th className="py-3 pr-4">Bottle</th>
                    <th className="py-3 pr-4">COD Total</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#4A2511]/10">
                  {filteredOrders.map((order) => (
                    <tr key={order.id} className="align-top">
                      <td className="py-3 pr-4 font-bold">
                        {order.order_code}
                        <span className="block text-[11px] font-normal text-[#6B4226]">
                          {order.zone}
                        </span>
                      </td>
                      <td className="py-3 pr-4">
                        <p className="font-bold">{order.customer_name}</p>
                        <a
                          href={`tel:${order.phone}`}
                          className="text-xs font-semibold text-[#16A34A] hover:underline"
                        >
                          {order.phone}
                        </a>
                        <p className="max-w-xs text-xs text-[#6B4226]">{order.address}</p>
                        {order.note && (
                          <p className="text-[11px] italic text-[#9A5B04]">
                            Note: {order.note}
                          </p>
                        )}
                      </td>
                      <td className="py-3 pr-4 text-xs font-semibold">
                        {order.size_label} × {order.quantity}
                      </td>
                      <td className="py-3 pr-4 font-black text-[#D48806]">
                        ৳{order.total_price}
                      </td>
                      <td className="py-3 pr-4">
                        <select
                          value={order.status}
                          onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                          className="rounded-lg border border-[#4A2511]/20 bg-[#FDF7E7] px-2.5 py-1.5 text-xs font-bold"
                        >
                          {STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3">
                        <button
                          onClick={() => deleteOrder(order.id)}
                          className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                          title="Delete order"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}