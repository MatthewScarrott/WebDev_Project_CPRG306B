/**
 * File:        app/library/page.tsx
 * Author:      Ryan Dezall
 * Date:        2026-12-01
 * Project:     BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: Personal Library page showing every book the signed-in user owns,
 * reusing the shared BookGridPage layout component.
 * Input: user session read by getCurrentProfile() and getLibrary() from @/lib/data.
 * Processing: checks the signed-in profile inside a Suspense boundary; renders
 * SignInPrompt when signed out, or maps LibraryBook rows into BookCardItem objects.
 * Output: sign-in prompt or searchable, genre-filterable grid of owned books.
 */

import type { Metadata } from "next";
import { Suspense } from "react";
import type { BookCardItem } from "@/components/BookCard";
import BookGridPage from "@/components/BookGridPage";
import SignInPrompt from "@/components/SignInPrompt";
import { getCurrentProfile, getLibrary } from "@/lib/data";

/* ===================== Page Metadata ===================== */

export const metadata: Metadata = {
  title: "My Library",
};

/* ===================== Loading Fallback ===================== */

function LibraryLoading() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <p className="text-sm text-slate-500">Loading your library...</p>
    </div>
  );
}

/* ===================== Async Server Loader ===================== */

async function LibraryContent() {
  let profile = null;
  try {
    profile = await getCurrentProfile();
  } catch {
    profile = null;
  }

  if (!profile) {
    return (
      <SignInPrompt
        title="Sign in to view your library"
        message="Sign in to your BookByte account to see the books you own."
      />
    );
  }

  const library = await getLibrary();
  const cards: BookCardItem[] = library.map((book) => ({
    id: book.book_id,
    title: book.title,
    author: book.author,
    genre: book.genre,
    cover_url: book.cover_url,
    copies: book.copies,
  }));

  return (
    <BookGridPage
      title="My Library"
      subtitle="All books purchased with your BookByte account."
      books={cards}
      emptyMessage="You haven't purchased any books yet. Browse the store to start your library."
    />
  );
}

/* ===================== Library Page ===================== */

export default function LibraryPage() {
  return (
    <Suspense fallback={<LibraryLoading />}>
      <LibraryContent />
    </Suspense>
  );
}
