"use client";
/**
 * File:        components/BookDetail.tsx
 * Author:      Ryan Dezall
 * Date:        2026-12-01
 * Project:     BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: Reusable Book Detail view displaying full metadata for a single book,
 * including cover image, description, ISBN, page count, published date, stock, and
 * an Add to Cart button.
 * Input: a Book object from @/lib/data/types and an optional onAddToCart callback.
 * Processing: formats metadata, renders the cover with next/image (with fallback), and
 * notifies Mary's POST /api/recently-viewed endpoint on mount for signed-in users.
 * Output: responsive two-column book detail card with breadcrumb back to Browse.
 */

import Link from "next/link";
import { useEffect, useState } from "react";
import { useCart } from "@/context/CartContext";
import type { Book } from "@/lib/data/types";
import BookCover from "./BookCover";

/* ===================== Types & Helpers ===================== */

interface BookDetailProps {
  book: Book;
  onAddToCart?: (book: Book) => void;
}

function formatPublishedDate(dateStr: string | null): string {
  if (!dateStr) return "N/A";
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-CA", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/* ===================== BookDetail Component ===================== */

export default function BookDetail({ book, onAddToCart }: BookDetailProps) {
  const [quantity, setQuantity] = useState(1);
  const { addItem, getItemQuantity } = useCart();

  const stock = Number(book.stock);
  const inStock = stock > 0;
  const inCartQty = getItemQuantity(Number(book.id));
  const isInCart = inCartQty > 0;
  const effectiveQty = Math.min(Math.max(1, quantity), Math.max(1, stock));

  function handleAdd() {
    if (!inStock || isInCart) return;
    if (onAddToCart) {
      onAddToCart(book);
      return;
    }
    addItem(
      {
        id: Number(book.id),
        title: book.title,
        author: book.author,
        genre: book.genre,
        cover_url: book.cover_url,
        price: Number(book.price),
        stock,
      },
      effectiveQty
    );
    setQuantity(1);
  }

  // Record view for signed-in users once Mary's /api/recently-viewed route is live
  useEffect(() => {
    async function recordView() {
      try {
        await fetch("/api/recently-viewed", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ book_id: Number(book.id) }),
        });
      } catch {
        // Ignore when offline or before API route is added
      }
    }
    recordView();
  }, [book.id]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb">
        <Link
          href="/"
          className="text-sm font-medium text-slate-600 hover:text-blue-600 transition"
        >
          &larr; Back to Browse
        </Link>
      </nav>

      {/* Main Detail Card */}
      <article className="bg-white rounded-lg border border-slate-200 shadow-sm p-6 sm:p-8 grid gap-8 md:grid-cols-[280px_1fr]">
        {/* Cover Image */}
        <div>
          <BookCover
            src={book.cover_url}
            alt={book.title}
            priority
            sizes="(max-width: 768px) 100vw, 280px"
            className="aspect-[2/3] w-full max-w-[280px] mx-auto rounded-md border border-slate-200"
          />
        </div>

        {/* Book Details */}
        <div className="flex flex-col justify-between gap-6">
          <div className="space-y-4">
            {/* Genre & Stock */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full">
                {book.genre}
              </span>
              <span
                className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                  inStock
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {inStock ? `In Stock (${book.stock} available)` : "Out of Stock"}
              </span>
            </div>

            {/* Title & Author */}
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
                {book.title}
              </h1>
              <p className="text-base text-slate-600 mt-1">by {book.author}</p>
            </div>

            {/* Price */}
            <p className="text-2xl font-bold text-slate-900">
              ${book.price.toFixed(2)}
            </p>

            {/* Description */}
            <div className="pt-3 border-t border-slate-100">
              <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                Description
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed">
                {book.description || "No description available for this title."}
              </p>
            </div>

            {/* Metadata Cards */}
            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100">
              <div className="bg-slate-50 rounded border border-slate-200 p-3">
                <dt className="text-xs font-medium text-slate-500">ISBN</dt>
                <dd className="text-sm font-semibold text-slate-900 mt-0.5">
                  {book.isbn || "N/A"}
                </dd>
              </div>
              <div className="bg-slate-50 rounded border border-slate-200 p-3">
                <dt className="text-xs font-medium text-slate-500">Pages</dt>
                <dd className="text-sm font-semibold text-slate-900 mt-0.5">
                  {book.page_count ? `${book.page_count} pages` : "N/A"}
                </dd>
              </div>
              <div className="bg-slate-50 rounded border border-slate-200 p-3">
                <dt className="text-xs font-medium text-slate-500">Published</dt>
                <dd className="text-sm font-semibold text-slate-900 mt-0.5">
                  {formatPublishedDate(book.published_date)}
                </dd>
              </div>
            </dl>
          </div>

          {/* Action Button & Quantity Stepper */}
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              {inStock && !isInCart && (
                <div className="inline-flex items-center rounded border border-slate-300 bg-white">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    disabled={effectiveQty <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    -
                  </button>
                  <span className="min-w-[2.25rem] text-center text-sm font-semibold text-slate-900">
                    {effectiveQty}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={effectiveQty >= stock}
                    onClick={() => setQuantity((q) => Math.min(stock, q + 1))}
                    className="px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    +
                  </button>
                </div>
              )}

              <button
                type="button"
                disabled={!inStock || isInCart}
                onClick={handleAdd}
                className={`w-full sm:w-auto px-6 py-2.5 rounded text-sm font-semibold transition ${
                  !inStock
                    ? "bg-slate-200 text-slate-500 cursor-not-allowed"
                    : isInCart
                      ? "bg-emerald-600 text-white cursor-default"
                      : "bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
                }`}
              >
                {!inStock
                  ? "Out of Stock"
                  : isInCart
                    ? "Added to Cart"
                    : "Add to Cart"}
              </button>
            </div>

            {isInCart && (
              <p className="text-xs text-slate-600">
                You have <strong className="text-slate-900">{inCartQty}</strong>{" "}
                {inCartQty === 1 ? "copy" : "copies"} in your cart.{" "}
                <Link
                  href="/cart"
                  className="font-semibold text-blue-600 hover:underline"
                >
                  View Cart &rarr;
                </Link>
              </p>
            )}
          </div>
        </div>
      </article>
    </div>
  );
}
