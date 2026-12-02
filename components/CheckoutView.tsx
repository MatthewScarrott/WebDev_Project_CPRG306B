"use client";
/**
 * File:        components/CheckoutView.tsx
 * Author:      Ryan Dezall
 * Date:        2026-12-01
 * Project:     BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: Interactive Checkout flow featuring an Account step (Sign In,
 * Create Account, or Preview as Guest when signed out), Billing & Demo Payment
 * form, compact Order Summary, and submission to Mary's POST /api/orders route.
 * Input: nullable Profile loaded on the server by app/checkout/page.tsx, plus
 * cart items, subtotal, and clearCart from useCart().
 * Processing: validates billing/demo payment fields locally, sends only
 * [{ book_id, quantity }] to /api/orders, and redirects to /orders/[orderId].
 * Output: responsive Checkout page distinct from Cart.
 */

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import BookCover from "@/components/BookCover";
import { useCart } from "@/context/CartContext";
import type { Profile } from "@/lib/data/types";

/* ===================== Types ===================== */

interface CheckoutViewProps {
  profile: Profile | null;
}

interface OrderErrorState {
  status: number;
  message: string;
}

/* ===================== CheckoutView Component ===================== */

export default function CheckoutView({ profile }: CheckoutViewProps) {
  const router = useRouter();
  const { items, itemCount, subtotal, clearCart } = useCart();

  const [guestPreview, setGuestPreview] = useState(false);

  // Billing fields (auto-filled when signed in)
  const [fullName, setFullName] = useState(profile?.full_name ?? "");
  const [email, setEmail] = useState(profile?.email ?? "");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");

  // Demo payment fields (validated locally only; never sent to Supabase/API)
  const [cardName, setCardName] = useState(profile?.full_name ?? "");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorState, setErrorState] = useState<OrderErrorState | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (items.length === 0 || submitting) return;

    setSubmitting(true);
    setErrorState(null);

    try {
      // Per DATA_CONTRACT.md, send only book_id and quantity (prices come from DB)
      const payload = {
        items: items.map((item) => ({
          book_id: item.book.id,
          quantity: item.quantity,
        })),
      };

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.status === 404) {
        setErrorState({
          status: 404,
          message: "Checkout API route (/api/orders) is not connected yet.",
        });
        return;
      }

      const data = (await response.json().catch(() => ({}))) as {
        orderId?: number;
        error?: string;
      };

      if (!response.ok || typeof data.orderId !== "number") {
        setErrorState({
          status: response.status,
          message:
            data.error ??
            (response.status === 401
              ? "Please sign in to complete your order and add these books to your library."
              : "Could not complete your order."),
        });
        return;
      }

      clearCart();
      router.push(`/orders/${data.orderId}`);
    } catch {
      setErrorState({
        status: 500,
        message: "Network error while placing your order. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  /* ---------- Empty Cart ---------- */
  if (items.length === 0) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Checkout
          </h1>
        </div>

        <div className="bg-white rounded-lg border border-slate-200 p-12 text-center space-y-4 shadow-sm">
          <p className="text-base font-semibold text-slate-900">
            Your cart is empty
          </p>
          <p className="text-sm text-slate-600">
            Add at least one book to your cart before checking out.
          </p>
          <Link
            href="/"
            className="inline-block text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 px-5 py-2.5 rounded transition"
          >
            Browse Books
          </Link>
        </div>
      </div>
    );
  }

  /* ---------- Signed-Out Account Prompt ---------- */
  if (!profile && !guestPreview) {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <div className="bg-white rounded-lg border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
              Checkout &middot; {itemCount}{" "}
              {itemCount === 1 ? "item" : "items"} (${subtotal.toFixed(2)})
            </p>
            <h1 className="text-2xl font-bold text-slate-900">
              How would you like to check out?
            </h1>
            <p className="text-sm text-slate-600">
              Sign in or create an account so your purchased books are saved to
              your Personal Library and Order History.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <Link
              href="/login"
              className="text-center py-2.5 px-4 rounded bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="text-center py-2.5 px-4 rounded border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold transition"
            >
              Create Account
            </Link>
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <button
              type="button"
              onClick={() => setGuestPreview(true)}
              className="text-xs font-semibold text-slate-600 hover:text-blue-600 underline underline-offset-2 text-left cursor-pointer"
            >
              Continue as Guest (preview checkout form) &rarr;
            </button>
            <Link
              href="/cart"
              className="text-xs font-medium text-slate-500 hover:text-slate-800"
            >
              &larr; Back to Cart
            </Link>
          </div>
        </div>
      </div>
    );
  }

  /* ---------- Checkout Form + Compact Summary ---------- */
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Checkout
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Enter your billing and payment details to complete your order.
          </p>
        </div>

        <Link
          href="/cart"
          className="text-xs font-semibold text-blue-600 hover:underline self-start sm:self-auto"
        >
          &larr; Edit Cart
        </Link>
      </div>

      {/* Guest Preview Notice */}
      {!profile && guestPreview && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-sm text-blue-900">
          <span>
            Guest preview mode: you can fill out the form, but placing a real
            order requires signing in so books save to your library.
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/login"
              className="text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded transition"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="text-xs font-semibold text-blue-700 bg-white border border-blue-200 hover:bg-blue-100 px-3 py-1.5 rounded transition"
            >
              Sign Up
            </Link>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 items-start"
      >
        {/* Left: Billing & Demo Payment Form */}
        <div className="space-y-6">
          {/* Billing Details */}
          <section className="bg-white rounded-lg border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-900 pb-3 border-b border-slate-100">
              1. Billing Details
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="checkout-name"
                  className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1"
                >
                  Full Name
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Alex Reader"
                  className="w-full rounded border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-email"
                  className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1"
                >
                  Email
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="reader@example.com"
                  className="w-full rounded border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="checkout-address"
                className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1"
              >
                Street Address
              </label>
              <input
                id="checkout-address"
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="1301 16 Ave NW"
                className="w-full rounded border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="checkout-city"
                  className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1"
                >
                  City
                </label>
                <input
                  id="checkout-city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Calgary"
                  className="w-full rounded border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-postal"
                  className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1"
                >
                  Postal Code
                </label>
                <input
                  id="checkout-postal"
                  type="text"
                  required
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="T2M 0L4"
                  className="w-full rounded border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </section>

          {/* Demo Payment Method */}
          <section className="bg-white rounded-lg border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <h2 className="text-base font-bold text-slate-900">
                2. Payment Details
              </h2>
              <span className="text-[11px] font-semibold bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full">
                Demo Checkout &middot; No real card charged
              </span>
            </div>

            <div>
              <label
                htmlFor="checkout-card-name"
                className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1"
              >
                Name on Card
              </label>
              <input
                id="checkout-card-name"
                type="text"
                required
                value={cardName}
                onChange={(e) => setCardName(e.target.value)}
                placeholder="Alex Reader"
                className="w-full rounded border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label
                htmlFor="checkout-card-number"
                className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1"
              >
                Card Number
              </label>
              <input
                id="checkout-card-number"
                type="text"
                inputMode="numeric"
                required
                maxLength={19}
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                placeholder="4242 4242 4242 4242"
                className="w-full rounded border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="checkout-expiry"
                  className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1"
                >
                  Expiry
                </label>
                <input
                  id="checkout-expiry"
                  type="text"
                  required
                  maxLength={7}
                  value={expiry}
                  onChange={(e) => setExpiry(e.target.value)}
                  placeholder="12/28"
                  className="w-full rounded border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-cvc"
                  className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1"
                >
                  CVC
                </label>
                <input
                  id="checkout-cvc"
                  type="text"
                  inputMode="numeric"
                  required
                  maxLength={4}
                  value={cvc}
                  onChange={(e) => setCvc(e.target.value)}
                  placeholder="123"
                  className="w-full rounded border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </section>
        </div>

        {/* Right: Compact Order Summary */}
        <aside className="bg-white rounded-lg border border-slate-200 p-5 shadow-sm space-y-4 lg:sticky lg:top-20">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900">
              Order Summary
            </h2>
            <Link
              href="/cart"
              className="text-xs font-semibold text-blue-600 hover:underline"
            >
              Edit Cart
            </Link>
          </div>

          <ul className="divide-y divide-slate-100 max-h-64 overflow-y-auto pr-1">
            {items.map(({ book, quantity }) => (
              <li
                key={book.id}
                className="py-2.5 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <BookCover
                    src={book.cover_url}
                    alt={book.title}
                    sizes="36px"
                    compact
                    className="h-12 w-9 shrink-0 rounded border border-slate-200"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">
                      {book.title}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Qty {quantity} &times; ${book.price.toFixed(2)}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-bold text-slate-900 shrink-0">
                  ${(book.price * quantity).toFixed(2)}
                </span>
              </li>
            ))}
          </ul>

          <div className="pt-3 border-t border-slate-200 space-y-2 text-sm">
            <div className="flex items-center justify-between text-slate-600">
              <span>Items ({itemCount})</span>
              <span className="font-medium text-slate-900">
                ${subtotal.toFixed(2)}
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <span>Delivery</span>
              <span className="font-medium text-emerald-700">
                Instant Digital
              </span>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
            <span className="text-base font-bold text-slate-900">Total</span>
            <span className="text-xl font-bold text-slate-900">
              ${subtotal.toFixed(2)}
            </span>
          </div>

          <p className="text-[11px] text-slate-500">
            Final prices and stock are verified on the server when placing your
            order.
          </p>

          {errorState && (
            <div
              role="alert"
              className="rounded border border-red-200 bg-red-50 p-3 text-xs text-red-700 space-y-2"
            >
              <p className="font-medium">{errorState.message}</p>
              {errorState.status === 401 && (
                <Link
                  href="/login"
                  className="inline-block font-semibold text-white bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded transition"
                >
                  Sign In
                </Link>
              )}
              {(errorState.status === 409 || errorState.status === 400) && (
                <Link
                  href="/cart"
                  className="inline-block font-semibold text-red-800 underline"
                >
                  Return to Cart &rarr;
                </Link>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 rounded bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
          >
            {submitting
              ? "Placing Order..."
              : `Place Order · $${subtotal.toFixed(2)}`}
          </button>
        </aside>
      </form>
    </div>
  );
}
