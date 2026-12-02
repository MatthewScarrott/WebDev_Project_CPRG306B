/**
 * File:        app/account/page.tsx
 * Author:      Ryan Dezall
 * Date:        2026-12-01
 * Project:     BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: Account page displaying the signed-in user's profile details,
 * horizontal scrolling recently viewed shelf, and itemized order history.
 * Input: user session read via getCurrentProfile(), getOrdersForUser(), and
 * getRecentlyViewed() from @/lib/data.
 * Processing: verifies sign-in inside Suspense (rendering SignInPrompt if signed out),
 * then loads orders and recently viewed books in parallel from @/lib/data.
 * Output: responsive three-section Account page.
 */

import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import BookCard from "@/components/BookCard";
import BookCover from "@/components/BookCover";
import ProfileNameForm from "@/components/ProfileNameForm";
import SignInPrompt from "@/components/SignInPrompt";
import {
  getCurrentProfile,
  getOrdersForUser,
  getRecentlyViewed,
} from "@/lib/data";

/* ===================== Page Metadata & Helpers ===================== */

export const metadata: Metadata = {
  title: "Account",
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

function AccountLoading() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <p className="text-sm text-slate-500">Loading your account...</p>
    </div>
  );
}

/* ===================== Async Server Loader ===================== */

async function AccountContent() {
  let profile = null;
  try {
    profile = await getCurrentProfile();
  } catch {
    profile = null;
  }

  if (!profile) {
    return (
      <SignInPrompt
        title="Sign in to view your account"
        message="Sign in to manage your profile, see recently viewed books, and review your order history."
      />
    );
  }

  const [orders, recentlyViewed] = await Promise.all([
    getOrdersForUser(),
    getRecentlyViewed(10),
  ]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Account</h1>
        <p className="text-sm text-slate-600 mt-1">
          Manage your profile, revisit recently viewed titles, and view your order history.
        </p>
      </div>

      {/* 1. Profile Details */}
      <ProfileNameForm profile={profile} />

      {/* 2. Recently Viewed Books */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Recently Viewed</h2>
            <p className="text-xs text-slate-500">
              Books you recently opened in the store.
            </p>
          </div>
          <Link
            href="/"
            className="text-xs font-semibold text-blue-600 hover:underline"
          >
            Browse Store &rarr;
          </Link>
        </div>

        {recentlyViewed.length === 0 ? (
          <div className="bg-white rounded-lg border border-slate-200 p-8 text-center text-sm text-slate-500">
            No recently viewed books yet. Open any book from Browse to see it here.
          </div>
        ) : (
          <div className="flex gap-4 overflow-x-auto pb-3 snap-x snap-mandatory">
            {recentlyViewed.map(({ book }) => (
              <div
                key={book.id}
                className="w-52 sm:w-56 shrink-0 snap-start"
              >
                <BookCard book={book} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. Order History */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Order History</h2>
          <p className="text-xs text-slate-500">
            Past orders placed with your BookByte account.
          </p>
        </div>

        {orders.length === 0 ? (
          <div className="bg-white rounded-lg border border-slate-200 p-8 text-center space-y-3">
            <p className="text-sm text-slate-500">
              You haven&apos;t placed any orders yet.
            </p>
            <Link
              href="/"
              className="inline-block text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded transition"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <article
                key={order.id}
                className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden"
              >
                {/* Order Summary Bar */}
                <div className="bg-slate-50 border-b border-slate-200 px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="font-bold text-slate-900">
                      Order #{order.id}
                    </span>
                    <span className="text-xs text-slate-500">
                      {formatDate(order.created_at)}
                    </span>
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full capitalize ${
                        order.status === "completed"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="font-bold text-slate-900">
                      ${order.total.toFixed(2)}
                    </span>
                    <Link
                      href={`/orders/${order.id}`}
                      className="text-xs font-semibold text-blue-600 hover:underline"
                    >
                      View Receipt &rarr;
                    </Link>
                  </div>
                </div>

                {/* Order Line Items */}
                <ul className="divide-y divide-slate-100 px-5">
                  {order.order_items.map((item) => {
                    const title = item.books?.title ?? `Book #${item.book_id}`;
                    const author = item.books?.author ?? "Unknown author";
                    const coverUrl = item.books?.cover_url ?? null;

                    return (
                      <li
                        key={item.id}
                        className="py-3 flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Link href={`/books/${item.book_id}`} className="shrink-0">
                            <BookCover
                              src={coverUrl}
                              alt={title}
                              sizes="40px"
                              compact
                              className="h-14 w-10 rounded border border-slate-200"
                            />
                          </Link>

                          <div className="min-w-0">
                            <Link
                              href={`/books/${item.book_id}`}
                              className="block text-sm font-semibold text-slate-900 truncate hover:text-blue-600 transition"
                            >
                              {title}
                            </Link>
                            <p className="text-xs text-slate-600 truncate">
                              {author}
                            </p>
                            <p className="text-xs text-slate-500">
                              Qty {item.quantity} &times; ${item.unit_price.toFixed(2)}
                            </p>
                          </div>
                        </div>

                        <span className="text-sm font-bold text-slate-900 shrink-0">
                          ${(item.quantity * item.unit_price).toFixed(2)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

/* ===================== Account Page ===================== */

export default function AccountPage() {
  return (
    <Suspense fallback={<AccountLoading />}>
      <AccountContent />
    </Suspense>
  );
}
