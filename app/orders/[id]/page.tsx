/**
 * File:        app/orders/[id]/page.tsx
 * Author:      Ryan Dezall
 * Date:        2026-12-01
 * Project:     BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: Order Confirmation and itemized receipt page displaying a single
 * completed order loaded via getOrderById() from @/lib/data.
 * Input: route params Promise<{ id: string }> and the signed-in user session.
 * Processing: checks sign-in inside Suspense (showing SignInPrompt if signed out),
 * parses the numeric order ID, loads getOrderById(), and renders a not-found card if absent.
 * Output: responsive confirmation banner, itemized receipt, and quick navigation links.
 */

import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import BookCover from "@/components/BookCover";
import SignInPrompt from "@/components/SignInPrompt";
import { getCurrentProfile, getOrderById } from "@/lib/data";

/* ===================== Metadata & Helpers ===================== */

export const metadata: Metadata = {
  title: "Order Confirmation",
};

interface OrderPageProps {
  params: Promise<{ id: string }>;
}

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

function OrderLoading() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <p className="text-sm text-slate-500">Loading order confirmation...</p>
    </div>
  );
}

/* ===================== Async Server Loader ===================== */

async function OrderConfirmationContent({ params }: OrderPageProps) {
  let profile = null;
  try {
    profile = await getCurrentProfile();
  } catch {
    profile = null;
  }

  if (!profile) {
    return (
      <SignInPrompt
        title="Sign in to view this order"
        message="Sign in to your BookByte account to view your order confirmation and receipt."
      />
    );
  }

  const { id } = await params;
  const orderId = Number(id);

  let order = null;
  if (Number.isInteger(orderId) && orderId > 0) {
    try {
      order = await getOrderById(orderId);
    } catch {
      order = null;
    }
  }

  if (!order) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-lg border border-slate-200 p-8 shadow-sm space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
            Order Not Found
          </p>
          <h1 className="text-2xl font-bold text-slate-900">
            We couldn&apos;t find that order
          </h1>
          <p className="text-sm text-slate-600">
            This order may not exist or may belong to another account.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row justify-center gap-3">
            <Link
              href="/account"
              className="text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded transition"
            >
              View Order History
            </Link>
            <Link
              href="/"
              className="text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded transition"
            >
              Browse Books
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Confirmation Banner */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-6 space-y-2">
        <span className="inline-block text-xs font-semibold uppercase tracking-wider text-emerald-700">
          Order Confirmed
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          Thank you for your order!
        </h1>
        <p className="text-sm text-slate-700">
          Order <strong className="text-slate-900">#{order.id}</strong> placed on{" "}
          {formatDate(order.created_at)} &middot;{" "}
          <span className="capitalize font-semibold text-emerald-700">
            {order.status}
          </span>
        </p>
      </div>

      {/* Itemized Receipt */}
      <section className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Receipt Details</h2>
          <span className="text-xs text-slate-500">
            {order.order_items.length}{" "}
            {order.order_items.length === 1 ? "title" : "titles"}
          </span>
        </div>

        <ul className="divide-y divide-slate-100 px-5">
          {order.order_items.map((item) => {
            const title = item.books?.title ?? `Book #${item.book_id}`;
            const author = item.books?.author ?? "Unknown author";
            const coverUrl = item.books?.cover_url ?? null;

            return (
              <li
                key={item.id}
                className="py-4 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <Link href={`/books/${item.book_id}`} className="shrink-0">
                    <BookCover
                      src={coverUrl}
                      alt={title}
                      sizes="48px"
                      compact
                      className="h-16 w-12 rounded border border-slate-200"
                    />
                  </Link>
                  <div className="min-w-0">
                    <Link
                      href={`/books/${item.book_id}`}
                      className="block text-sm font-bold text-slate-900 truncate hover:text-blue-600 transition"
                    >
                      {title}
                    </Link>
                    <p className="text-xs text-slate-600 truncate">{author}</p>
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

        <div className="px-5 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <span className="text-sm font-bold text-slate-900">Total Paid</span>
          <span className="text-lg font-bold text-slate-900">
            ${order.total.toFixed(2)}
          </span>
        </div>
      </section>

      {/* Next Actions */}
      <div className="flex flex-wrap gap-3">
        <Link
          href="/library"
          className="text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 px-5 py-2.5 rounded transition"
        >
          Go to My Library
        </Link>
        <Link
          href="/account"
          className="text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 px-5 py-2.5 rounded transition"
        >
          View Order History
        </Link>
        <Link
          href="/"
          className="text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 px-5 py-2.5 rounded transition"
        >
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}

/* ===================== Order Page ===================== */

export default function OrderPage({ params }: OrderPageProps) {
  return (
    <Suspense fallback={<OrderLoading />}>
      <OrderConfirmationContent params={params} />
    </Suspense>
  );
}
