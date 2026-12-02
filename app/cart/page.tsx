"use client";
/**
 * File:        app/cart/page.tsx
 * Author:      Ryan Dezall
 * Date:        2026-12-01
 * Project:     BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: Shopping Cart page displaying added books, quantity adjustment
 * controls, item removal, subtotal calculation, and checkout navigation.
 * Input: cart items, subtotal, and actions from useCart() (CartContext).
 * Processing: renders cart rows with next/image covers (or "No Cover" fallback),
 * enforces stock limits on quantity steppers, and computes line/order totals.
 * Output: responsive Cart page with empty state or 2-column items + summary layout.
 */

import Link from "next/link";
import BookCover from "@/components/BookCover";
import { useCart, type CartItem } from "@/context/CartContext";

/* ===================== Cart Item Row Component ===================== */

function CartItemRow({
  item,
  onUpdateQuantity,
  onRemove,
}: {
  item: CartItem;
  onUpdateQuantity: (bookId: number, quantity: number) => void;
  onRemove: (bookId: number) => void;
}) {
  const { book, quantity } = item;

  return (
    <li className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      {/* Book Info */}
      <div className="flex items-center gap-4 min-w-0">
        <Link href={`/books/${book.id}`} className="shrink-0">
          <BookCover
            src={book.cover_url}
            alt={book.title}
            sizes="56px"
            compact
            className="h-20 w-14 rounded border border-slate-200"
          />
        </Link>

        <div className="min-w-0 space-y-0.5">
          <Link
            href={`/books/${book.id}`}
            className="block text-sm sm:text-base font-bold text-slate-900 truncate hover:text-blue-600 transition"
          >
            {book.title}
          </Link>
          <p className="text-xs sm:text-sm text-slate-600 truncate">
            {book.author}
          </p>
          <p className="text-xs text-slate-500">
            ${book.price.toFixed(2)} each &middot; {book.stock} in stock
          </p>
        </div>
      </div>

      {/* Quantity Stepper, Line Total & Remove */}
      <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
        <div className="inline-flex items-center rounded border border-slate-300 bg-white">
          <button
            type="button"
            aria-label={`Decrease quantity of ${book.title}`}
            onClick={() => onUpdateQuantity(book.id, quantity - 1)}
            className="px-2.5 py-1 text-sm font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            -
          </button>
          <span className="min-w-[2rem] text-center text-sm font-semibold text-slate-900">
            {quantity}
          </span>
          <button
            type="button"
            aria-label={`Increase quantity of ${book.title}`}
            disabled={quantity >= book.stock}
            onClick={() => onUpdateQuantity(book.id, quantity + 1)}
            className="px-2.5 py-1 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            +
          </button>
        </div>

        <span className="w-20 text-right text-sm sm:text-base font-bold text-slate-900">
          ${(book.price * quantity).toFixed(2)}
        </span>

        <button
          type="button"
          onClick={() => onRemove(book.id)}
          className="text-xs font-semibold text-red-600 hover:text-red-700 hover:underline cursor-pointer"
        >
          Remove
        </button>
      </div>
    </li>
  );
}

/* ===================== Cart Page ===================== */

export default function CartPage() {
  const { items, itemCount, subtotal, updateQuantity, removeItem, clearCart } =
    useCart();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Shopping Cart
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {itemCount} {itemCount === 1 ? "item" : "items"} in your cart
          </p>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="self-start sm:self-auto text-xs font-semibold text-red-600 hover:text-red-700 hover:underline cursor-pointer"
          >
            Clear Cart
          </button>
        )}
      </div>

      {/* Empty Cart vs 2-Column Layout */}
      {items.length === 0 ? (
        <div className="bg-white rounded-lg border border-slate-200 p-12 text-center space-y-4 shadow-sm">
          <p className="text-base font-semibold text-slate-900">
            Your cart is empty
          </p>
          <p className="text-sm text-slate-600">
            Browse the store to add books to your cart.
          </p>
          <Link
            href="/"
            className="inline-block text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 px-5 py-2.5 rounded transition"
          >
            Browse Books
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
          {/* Items List */}
          <ul className="bg-white rounded-lg border border-slate-200 divide-y divide-slate-200 shadow-sm">
            {items.map((item) => (
              <CartItemRow
                key={item.book.id}
                item={item}
                onUpdateQuantity={updateQuantity}
                onRemove={removeItem}
              />
            ))}
          </ul>

          {/* Order Summary Sidebar */}
          <aside className="bg-white rounded-lg border border-slate-200 p-5 shadow-sm space-y-4 lg:sticky lg:top-24">
            <h2 className="text-base font-bold text-slate-900 pb-3 border-b border-slate-100">
              Order Summary
            </h2>

            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between text-slate-600">
                <span>Items ({itemCount})</span>
                <span className="font-medium text-slate-900">
                  ${subtotal.toFixed(2)}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Delivery</span>
                <span className="font-medium text-emerald-700">Instant Digital</span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
              <span className="text-base font-bold text-slate-900">Subtotal</span>
              <span className="text-xl font-bold text-slate-900">
                ${subtotal.toFixed(2)}
              </span>
            </div>

            <div className="space-y-2 pt-1">
              <Link
                href="/checkout"
                className="block w-full text-center py-2.5 px-4 rounded bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition"
              >
                Proceed to Checkout
              </Link>
              <Link
                href="/"
                className="block w-full text-center py-2 px-4 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
              >
                Continue Shopping
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
