/*
 * File: app/admin/page.tsx
 * Author: Mary Ann Coloma
 * Date: December 3, 2026
 * Project: BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: This is the BookByte admin home page, the starting point for
 * administrator tasks.
 * Inputs: None directly; access is already checked by app/admin/layout.tsx,
 * so only signed-in admins reach this page.
 * Processing: It renders links to the admin tools for managing books and
 * viewing all customer orders.
 * Outputs: A simple admin dashboard with links to Manage Books and All Orders.
 */

import Link from "next/link";

export default function AdminHomePage() {
  return (
    <section>
      <h1 className="mb-6 text-3xl font-bold text-slate-900">Admin</h1>

      {/* ---------- Admin tools ---------- */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/admin/books"
          className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-600"
        >
          <h2 className="text-xl font-semibold text-slate-900">Manage Books</h2>
          <p className="mt-1 text-sm text-slate-600">
            Add, edit and delete books, and upload covers.
          </p>
        </Link>
        <Link
          href="/admin/orders"
          className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm transition hover:border-blue-600"
        >
          <h2 className="text-xl font-semibold text-slate-900">All Orders</h2>
          <p className="mt-1 text-sm text-slate-600">
            View every customer order.
          </p>
        </Link>
      </div>
    </section>
  );
}
