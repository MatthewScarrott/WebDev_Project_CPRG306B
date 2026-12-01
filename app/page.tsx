/**
 * File:        app/page.tsx
 * Author:      Ryan Dezall
 * Date:        2026-12-01
 * Project:     BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: Browse / Home page for BookByte.
 * Input: none (loads the public catalogue on the server from @/lib/data).
 * Processing: fetches books and genres via getBooks() and getGenres() inside a
 * Suspense boundary (required by cacheComponents: true) and passes them to BookGridPage.
 * Output: searchable, genre-filterable grid of BookCards.
 */

import { Suspense } from "react";
import BookGridPage from "@/components/BookGridPage";
import { getBooks, getGenres } from "@/lib/data";

/* ===================== Loading Fallback ===================== */

function BrowseLoading() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <p className="text-sm text-slate-500">Loading books...</p>
    </div>
  );
}

/* ===================== Async Server Loader ===================== */

async function BrowseContent() {
  const [{ books }, genres] = await Promise.all([
    getBooks({ pageSize: 50 }),
    getGenres(),
  ]);

  return (
    <BookGridPage
      title="Browse Books"
      subtitle="Search by title, author, or genre and click any book to view full details."
      books={books}
      genres={genres}
      emptyMessage="No books matched your search or genre filter."
    />
  );
}

/* ===================== Browse Page ===================== */

export default function HomePage() {
  return (
    <Suspense fallback={<BrowseLoading />}>
      <BrowseContent />
    </Suspense>
  );
}