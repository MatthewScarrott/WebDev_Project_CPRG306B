/**
 * File:        app/books/[id]/page.tsx
 * Author:      Ryan Dezall
 * Date:        2026-12-01
 * Project:     BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: Dynamic Book Detail page pre-built for known book IDs.
 * Input: route params Promise<{ id: string }>.
 * Processing: pre-builds static params with getAllBookIds(), awaits params inside a
 * Suspense boundary, fetches the matching book via getBookById(), and calls notFound() if absent.
 * Output: BookDetail component or 404 not-found view.
 */

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import BookDetail from "@/components/BookDetail";
import { getAllBookIds, getBookById } from "@/lib/data";

/* ===================== Metadata & Static Params ===================== */

export const metadata: Metadata = {
  title: "Book Details",
};

interface BookPageProps {
  params: Promise<{ id: string }>;
}

export async function generateStaticParams() {
  try {
    const ids = await getAllBookIds();
    if (ids.length > 0) {
      return ids.map((id) => ({ id: String(id) }));
    }
  } catch {
    // Fallback if database is unreachable at build time
  }
  return [{ id: "1" }];
}

/* ===================== Loading Fallback ===================== */

function BookDetailLoading() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <p className="text-sm text-slate-500">Loading book details...</p>
    </div>
  );
}

/* ===================== Async Server Loader ===================== */

async function BookDetailLoader({ params }: BookPageProps) {
  const { id } = await params;
  const bookId = Number(id);

  if (!Number.isInteger(bookId) || bookId <= 0) {
    notFound();
  }

  const book = await getBookById(bookId);
  if (!book) {
    notFound();
  }

  return <BookDetail book={book} />;
}

/* ===================== Page Component ===================== */

export default function BookPage({ params }: BookPageProps) {
  return (
    <Suspense fallback={<BookDetailLoading />}>
      <BookDetailLoader params={params} />
    </Suspense>
  );
}
