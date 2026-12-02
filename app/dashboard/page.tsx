/**
 * File:        app/dashboard/page.tsx
 * Author:      Ryan Dezall
 * Date:        2026-12-01
 * Project:     BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: Reader Hub Dashboard displaying total books owned, genre breakdown
 * bars, recent orders, and recently viewed books for the signed-in user.
 * Input: user session read via getCurrentProfile(), getLibraryStats(),
 * getOrdersForUser(), and getRecentlyViewed() from @/lib/data.
 * Processing: verifies sign-in inside Suspense (rendering SignInPrompt if signed out),
 * then loads stats, latest orders, and recent views in parallel.
 * Output: responsive KPI summary cards, Books per Genre chart, and recent activity cards.
 */

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import SignInPrompt from "@/components/SignInPrompt";
import {
  getCurrentProfile,
  getLibraryStats,
  getOrdersForUser,
  getRecentlyViewed,
} from "@/lib/data";

/* ===================== Page Metadata & Helpers ===================== */

export const metadata: Metadata = {
  title: "Dashboard",
};

function formatDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString("en-CA", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/* ===================== Loading Fallback ===================== */

function DashboardLoading() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <p className="text-sm text-slate-500">Loading your dashboard...</p>
    </div>
  );
}

/* ===================== Async Server Loader ===================== */

async function DashboardContent() {
  let profile = null;
  try {
    profile = await getCurrentProfile();
  } catch {
    profile = null;
  }

  if (!profile) {
    return (
      <SignInPrompt
        title="Sign in to view your dashboard"
        message="Sign in to see your reading stats, books per genre, and recent activity."
      />
    );
  }

  const [stats, orders, recentlyViewed] = await Promise.all([
    getLibraryStats(),
    getOrdersForUser(),
    getRecentlyViewed(4),
  ]);

  const maxGenreCount = stats.by_genre.reduce(
    (max, entry) => Math.max(max, entry.count),
    0
  );
  const topGenre = stats.by_genre[0]?.genre ?? "None yet";
  const recentOrders = orders.slice(0, 3);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header & Quick Links */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Dashboard
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Welcome back, {profile.full_name || profile.email}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/"
            className="text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 px-3.5 py-2 rounded transition"
          >
            Browse Books
          </Link>
          <Link
            href="/library"
            className="text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 px-3.5 py-2 rounded transition"
          >
            My Library
          </Link>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Total Books
          </p>
          <p className="text-3xl font-bold text-slate-900 mt-1">
            {stats.total_books}
          </p>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Genres Collected
          </p>
          <p className="text-3xl font-bold text-slate-900 mt-1">
            {stats.by_genre.length}
          </p>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Top Genre
          </p>
          <p className="text-2xl font-bold text-blue-600 mt-1 truncate">
            {topGenre}
          </p>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Orders Placed
          </p>
          <p className="text-3xl font-bold text-slate-900 mt-1">
            {orders.length}
          </p>
        </div>
      </div>

      {/* Books per Genre Breakdown */}
      <section className="bg-white rounded-lg border border-slate-200 p-5 shadow-sm space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">Books per Genre</h2>
          <p className="text-xs text-slate-500">
            Your collection grouped by genre from most to least.
          </p>
        </div>

        {stats.by_genre.length === 0 ? (
          <p className="text-sm text-slate-500">
            No books in your collection yet. Visit Browse to purchase your first book.
          </p>
        ) : (
          <div className="space-y-3">
            {stats.by_genre.map((entry) => {
              const barPercent =
                maxGenreCount > 0
                  ? Math.round((entry.count / maxGenreCount) * 100)
                  : 0;
              const sharePercent =
                stats.total_books > 0
                  ? Math.round((entry.count / stats.total_books) * 100)
                  : 0;

              return (
                <div key={entry.genre} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-800">
                      {entry.genre}
                    </span>
                    <span className="text-xs text-slate-600">
                      <strong className="text-slate-900">{entry.count}</strong>{" "}
                      {entry.count === 1 ? "book" : "books"} ({sharePercent}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-blue-600 transition-all"
                      style={{ width: `${barPercent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Activity Row: Recent Orders & Recently Viewed */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <section className="bg-white rounded-lg border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Recent Orders</h2>
            <Link
              href="/account"
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              View All Orders &rarr;
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="text-sm text-slate-500">
              You haven&apos;t placed any orders yet.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentOrders.map((order) => (
                <li
                  key={order.id}
                  className="py-3 flex items-center justify-between gap-3 text-sm"
                >
                  <div>
                    <p className="font-semibold text-slate-900">
                      Order #{order.id}
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatDate(order.created_at)} &middot;{" "}
                      {order.order_items.length}{" "}
                      {order.order_items.length === 1 ? "item" : "items"}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full capitalize ${
                        order.status === "completed"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {order.status}
                    </span>
                    <span className="font-bold text-slate-900">
                      ${order.total.toFixed(2)}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Recently Viewed */}
        <section className="bg-white rounded-lg border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Recently Viewed
            </h2>
            <Link
              href="/"
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              Browse Store &rarr;
            </Link>
          </div>

          {recentlyViewed.length === 0 ? (
            <p className="text-sm text-slate-500">
              No recently viewed books yet. Open any book to see it here.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentlyViewed.map(({ book }) => (
                <li key={book.id} className="py-2.5">
                  <Link
                    href={`/books/${book.id}`}
                    className="flex items-center gap-3 group"
                  >
                    <div className="relative h-14 w-10 shrink-0 rounded bg-slate-100 border border-slate-200 overflow-hidden">
                      {book.cover_url ? (
                        <Image
                          src={book.cover_url}
                          alt={book.title}
                          fill
                          sizes="40px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center text-[9px] text-slate-400 text-center px-0.5">
                          No Cover
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-900 truncate group-hover:text-blue-600 transition">
                        {book.title}
                      </p>
                      <p className="text-xs text-slate-600 truncate">
                        {book.author} &middot; {book.genre}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

/* ===================== Dashboard Page ===================== */

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <DashboardContent />
    </Suspense>
  );
}
