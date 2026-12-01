/*
 * File:        lib/data/library.ts
 * Author:      Matthew
 * Date:        December 1, 2026
 * Project:     BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 *
 * Description:
 * The personal library, the dashboard numbers and the recently viewed list.
 * Input: the signed-in user's session and, for addRecentlyViewed(), a book id.
 * Processing: the library is read from the user_library view (every book the user has bought,
 * once); the dashboard numbers come from the get_library_stats() database function; recently
 * viewed is saved with an upsert, so opening the same book again only updates its time.
 * Row Level Security keeps every user to their own rows.
 * Output: LibraryBook lists, LibraryStats, and RecentlyViewedBook lists.
 */

import { createClient } from "@/lib/supabase/server";
import { requireUserId, toDataError } from "./helpers";
import type { Book, LibraryBook, LibraryStats, RecentlyViewedBook } from "./types";

/** Every book the signed-in user has bought, A to Z. */
export async function getLibrary(): Promise<LibraryBook[]> {
  const supabase = await createClient();
  const userId = await requireUserId(supabase);

  const { data, error } = await supabase
    .from("user_library")
    .select("book_id, title, author, genre, cover_url, copies, first_purchased_at")
    .eq("user_id", userId)
    .order("title");
  if (error) throw toDataError(error, "Could not load your library.");
  return (data ?? []) as LibraryBook[];
}

/** Dashboard numbers: total books in the library and a count per genre (most first). */
export async function getLibraryStats(): Promise<LibraryStats> {
  const supabase = await createClient();
  await requireUserId(supabase);

  const { data, error } = await supabase.rpc("get_library_stats");
  if (error) throw toDataError(error, "Could not load your dashboard.");
  return (data ?? { total_books: 0, by_genre: [] }) as LibraryStats;
}

/** Records that the signed-in user opened a book. Call it from the book detail page. */
export async function addRecentlyViewed(bookId: number): Promise<void> {
  const supabase = await createClient();
  const userId = await requireUserId(supabase);

  const { error } = await supabase
    .from("recently_viewed")
    .upsert(
      { user_id: userId, book_id: bookId, viewed_at: new Date().toISOString() },
      { onConflict: "user_id,book_id" }
    );
  if (error) throw toDataError(error, "Could not save this view.");
}

/** The signed-in user's most recently opened books, newest first (default 10). */
export async function getRecentlyViewed(limit = 10): Promise<RecentlyViewedBook[]> {
  const supabase = await createClient();
  const userId = await requireUserId(supabase);

  const { data, error } = await supabase
    .from("recently_viewed")
    .select("viewed_at, book:books(*)")
    .eq("user_id", userId)
    .order("viewed_at", { ascending: false })
    .limit(Math.min(Math.max(1, limit), 50));
  if (error) throw toDataError(error, "Could not load recently viewed books.");

  return ((data ?? []) as unknown as { viewed_at: string; book: Book | null }[])
    .filter((row): row is RecentlyViewedBook => row.book !== null);
}
