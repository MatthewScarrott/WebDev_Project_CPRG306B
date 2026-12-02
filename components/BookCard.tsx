"use client";
/**
 * File:        components/BookCard.tsx
 * Author:      Ryan Dezall
 * Date:        2026-12-01
 * Project:     BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: Reusable card component that displays a single book's cover,
 * title, author, genre, price, and stock status, linking to its detail page.
 * Input: a Book object from @/lib/data/types.
 * Processing: renders the cover with next/image (or a simple "No Cover" box if
 * missing) and formats the price and In Stock / Out of Stock badge.
 * Output: clickable book card linking to /books/[id].
 */

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

interface BookCardProps {
  book: BookCardItem;
  onAddToCart?: (book: BookCardItem) => void;
}

export interface BookCardItem {
  id: number;
  title: string;
  author: string;
  genre: string;
  cover_url: string | null;
  price?: number;
  stock?: number;
  copies?: number;
}

export default function BookCard({ book, onAddToCart }: BookCardProps) {
  const [imageError, setImageError] = useState(false);
  const inStock = (book.stock ?? 0) > 0;
  const showFooter =
    book.price !== undefined || book.stock !== undefined || book.copies !== undefined;

  return (
    <article className="group bg-white rounded-lg border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col overflow-hidden">
      {/* Book Cover */}
      <Link
        href={`/books/${book.id}`}
        className="block relative aspect-[2/3] w-full bg-slate-100 border-b border-slate-200 overflow-hidden"
      >
        {book.cover_url && !imageError ? (
          <Image
            src={book.cover_url}
            alt={book.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover group-hover:scale-[1.02] transition-transform duration-200"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center text-xs font-medium text-slate-400">
            No Cover
          </div>
        )}
      </Link>

      {/* Book Info */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-2">
        <div className="space-y-1">
          <span className="inline-block text-xs font-medium bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded-full">
            {book.genre}
          </span>

          <Link href={`/books/${book.id}`} className="block">
            <h3 className="text-base font-bold text-slate-900 leading-snug line-clamp-2 group-hover:text-blue-600 transition">
              {book.title}
            </h3>
          </Link>

          <p className="text-sm text-slate-600 truncate">{book.author}</p>
        </div>

        {/* Price, Stock / Copies Badge & Add to Cart */}
        {showFooter && (
          <div className="pt-3 mt-1 border-t border-slate-100 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              {book.price !== undefined && (
                <span className="text-base font-bold text-slate-900">
                  ${book.price.toFixed(2)}
                </span>
              )}

              {book.copies !== undefined ? (
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                  {book.copies} {book.copies === 1 ? "copy" : "copies"}
                </span>
              ) : book.stock !== undefined ? (
                <span
                  className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                    inStock
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-red-50 text-red-700"
                  }`}
                >
                  {inStock ? "In Stock" : "Out of Stock"}
                </span>
              ) : null}
            </div>

            {book.stock !== undefined && (
              <button
                type="button"
                disabled={!inStock}
                onClick={() => onAddToCart?.(book)}
                className={`w-full py-2 px-3 rounded text-xs font-semibold transition ${
                  inStock
                    ? "bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
                    : "bg-slate-200 text-slate-500 cursor-not-allowed"
                }`}
              >
                {inStock ? "Add to Cart" : "Out of Stock"}
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}