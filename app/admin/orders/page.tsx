/*
 * File: app/admin/orders/page.tsx
 * Author: Mary Ann Coloma
 * Date: December 4, 2026
 * Project: BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: This admin-only page shows every order placed in BookByte,
 * so administrators can see who bought what. Access is checked by
 * app/admin/layout.tsx.
 * Inputs: None from the user; it loads data when the page opens and when the
 * Refresh button is clicked.
 * Processing: It calls GET /api/admin/orders with fetch inside a useEffect
 * hook and stores the result in state. For each order it lists the items and
 * adds up the number of books, and it totals the revenue of completed orders.
 * Outputs: Summary numbers (orders, revenue) and a responsive table with each
 * order's number, date, customer name and email, items, total and status, or
 * an error message if the orders can't be loaded.
 */

"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { AdminOrder } from "@/lib/data/types";

export default function AllOrdersPage() {
  // ---------- State ----------
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  // ---------- Load orders ----------

  const loadOrders = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");
    try {
      const response = await fetch("/api/admin/orders");
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not load orders.");
      setOrders(data.orders);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not load orders.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  // ---------- Summary ----------

  const revenue = orders
    .filter((order) => order.status === "completed")
    .reduce((sum, order) => sum + order.total, 0);

  // ---------- Layout ----------

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/admin"
            className="text-xs font-semibold text-blue-600 hover:underline"
          >
            &larr; Admin
          </Link>
          <h1 className="text-3xl font-bold text-slate-900">All Orders</h1>
        </div>
        <button
          type="button"
          onClick={loadOrders}
          disabled={isLoading}
          className="rounded bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-200 disabled:opacity-60"
        >
          {isLoading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {errorMessage && (
        <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-700">
          {errorMessage}
        </p>
      )}

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Orders
          </p>
          <p className="text-2xl font-bold text-slate-900">{orders.length}</p>
        </div>
        <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Revenue (completed)
          </p>
          <p className="text-2xl font-bold text-slate-900">
            ${revenue.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Orders table */}
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-600">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Items</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {isLoading ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-slate-500"
                >
                  Loading orders...
                </td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-slate-500"
                >
                  No orders yet.
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={order.id} className="align-top">
                  <td className="px-4 py-3 font-medium text-slate-900">
                    #{order.id}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                    {new Date(order.created_at).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    <p className="font-medium text-slate-900">
                      {order.profiles?.full_name ?? "Unknown"}
                    </p>
                    <p className="text-xs text-slate-500">
                      {order.profiles?.email ?? ""}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    <ul className="space-y-1">
                      {order.order_items.map((item) => (
                        <li key={item.id}>
                          {item.books?.title ?? `Book #${item.book_id}`} &times;{" "}
                          {item.quantity}
                          <span className="text-xs text-slate-500">
                            {" "}
                            (${item.unit_price.toFixed(2)} each)
                          </span>
                        </li>
                      ))}
                    </ul>
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    ${order.total.toFixed(2)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        order.status === "completed"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {order.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
