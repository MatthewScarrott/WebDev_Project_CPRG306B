/**
 * File:        app/books/[id]/not-found.tsx
 * Author:      Ryan Dezall
 * Date:        2026-12-01
 * Project:     BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: Friendly 404 view shown when a requested book ID does not exist.
 * Input: none.
 * Processing: renders a clean white card with a link back to Browse.
 * Output: responsive not-found page for /books/[id].
 */

import Link from "next/link";

/* ===================== Not Found Component ===================== */

export default function BookNotFound() {
  return (
    <div className="max-w-lg mx-auto px-4 py-16 text-center">
      <div className="bg-white rounded-lg border border-slate-200 p-8 shadow-sm space-y-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
          404 &middot; Not Found
        </p>
        <h1 className="text-2xl font-bold text-slate-900">Book not found</h1>
        <p className="text-sm text-slate-600">
          We couldn&apos;t find the book you&apos;re looking for.
        </p>
        <Link
          href="/"
          className="inline-block text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded transition"
        >
          Back to Browse
        </Link>
      </div>
    </div>
  );
}
