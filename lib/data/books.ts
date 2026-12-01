/*
 * File:        lib/data/books.ts
 * Author:      Matthew
 * Date:        December 1, 2026
 * Project:     BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 *
 * Description:
 * Every database operation on the book catalogue and the book-covers storage bucket.
 * Input: search options, book ids, book fields from the admin forms, and cover image files.
 * Processing: public reads (search, single book, genres, ids for pre-built pages) use the
 * session-free client so they work for visitors and at build time; admin writes use the
 * signed-in client so the database's Row Level Security only lets admins through.
 * Search uses the title/author trigram indexes and is paginated.
 * Output: Book objects, search results with a total count, or a cover image URL.
 * All functions are async and throw DataError on failure.
 */

import { createClient, createPublicClient } from "@/lib/supabase/server";
import { toDataError } from "./helpers";
import {
  DataError,
  type Book,
  type BookInput,
  type BookSearchParams,
  type BookSearchResult,
} from "./types";

const MAX_PAGE_SIZE = 50;
const COVER_BUCKET = "book-covers";
const MAX_COVER_BYTES = 2 * 1024 * 1024; // 2 MB, same limit as the bucket
const COVER_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

/* ===================== Public reads ===================== */

/** Search and browse. q matches title, author or genre; genre is an exact filter. */
export async function getBooks(params: BookSearchParams = {}): Promise<BookSearchResult> {
  const page = Math.max(1, Math.floor(params.page ?? 1));
  const pageSize = Math.min(MAX_PAGE_SIZE, Math.max(1, Math.floor(params.pageSize ?? 20)));
  const from = (page - 1) * pageSize;

  const supabase = createPublicClient();
  let query = supabase
    .from("books")
    .select("*", { count: "exact" })
    .order("title")
    .range(from, from + pageSize - 1);

  // Remove characters that have special meaning in Supabase filter strings
  const q = (params.q ?? "").replace(/[,()*%\\:"]/g, " ").trim();
  if (q) {
    query = query.or(`title.ilike.%${q}%,author.ilike.%${q}%,genre.ilike.%${q}%`);
  }
  if (params.genre) {
    query = query.eq("genre", params.genre);
  }

  const { data, count, error } = await query;
  if (error) throw toDataError(error, "Could not load books.");

  return { books: (data ?? []) as Book[], total: count ?? 0, page, pageSize };
}

/** One book, or null if it doesn't exist. */
export async function getBookById(id: number): Promise<Book | null> {
  if (!Number.isInteger(id) || id <= 0) return null;

  const supabase = createPublicClient();
  const { data, error } = await supabase.from("books").select("*").eq("id", id).maybeSingle();
  if (error) throw toDataError(error, "Could not load this book.");
  return data as Book | null;
}

/** All book ids. For generateStaticParams() so book pages can be pre-built. */
export async function getAllBookIds(): Promise<number[]> {
  const supabase = createPublicClient();
  const { data, error } = await supabase.from("books").select("id").order("id");
  if (error) throw toDataError(error, "Could not load book ids.");
  return (data ?? []).map((row: { id: number }) => row.id);
}

/** Every genre in the catalogue, alphabetically. For the genre filter. */
export async function getGenres(): Promise<string[]> {
  const supabase = createPublicClient();
  const { data, error } = await supabase.from("books").select("genre");
  if (error) throw toDataError(error, "Could not load genres.");
  const unique = new Set<string>((data ?? []).map((row: { genre: string }) => row.genre));
  return [...unique].sort();
}

/* ===================== Admin writes (RLS: admins only) ===================== */

/** Adds a book. Returns the saved book with its new id. */
export async function createBook(input: BookInput): Promise<Book> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("books").insert(cleanBookInput(input)).select().single();
  if (error) throw toDataError(error, "Could not add the book.");
  return data as Book;
}

/** Edits any fields of a book. Returns the updated book. */
export async function updateBook(id: number, changes: Partial<BookInput>): Promise<Book> {
  const fields = cleanBookInput(changes);
  if (Object.keys(fields).length === 0) {
    throw new DataError("Nothing to update.", 400);
  }

  const supabase = await createClient();
  const { data, error } = await supabase.from("books").update(fields).eq("id", id).select().single();
  if (error) throw toDataError(error, "Could not update the book.");
  return data as Book;
}

/** Sets a book's stock to an exact number. Returns the updated book. */
export async function updateStock(id: number, stock: number): Promise<Book> {
  if (!Number.isInteger(stock) || stock < 0) {
    throw new DataError("Stock must be a whole number of 0 or more.", 400);
  }
  return updateBook(id, { stock });
}

/** Deletes a book. Throws 409 if it has been ordered (set stock to 0 instead), 404 if it doesn't exist. */
export async function deleteBook(id: number): Promise<void> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("books").delete().eq("id", id).select("id");
  if (error) throw toDataError(error, "Could not delete the book.");
  if (!data || data.length === 0) throw new DataError("Not found.", 404);
}

/** Uploads a cover image (jpg/png/webp, max 2 MB) and returns its public URL to save as cover_url. */
export async function uploadCover(file: File): Promise<string> {
  const extension = COVER_TYPES[file.type];
  if (!extension) throw new DataError("Cover must be a JPG, PNG or WebP image.", 400);
  if (file.size > MAX_COVER_BYTES) throw new DataError("Cover must be 2 MB or smaller.", 400);

  const supabase = await createClient();
  const path = `${crypto.randomUUID()}.${extension}`;

  const { error } = await supabase.storage
    .from(COVER_BUCKET)
    .upload(path, file, { contentType: file.type, upsert: false });
  if (error) {
    // Storage errors don't use Postgres codes; an RLS refusal means "not an admin"
    const status = /row-level security|unauthorized/i.test(error.message) ? 403 : 500;
    throw new DataError(status === 403 ? "Only admins can upload covers." : "Could not upload the cover.", status);
  }

  return supabase.storage.from(COVER_BUCKET).getPublicUrl(path).data.publicUrl;
}

/* ===================== Internal ===================== */

/** Keeps only real book columns and trims text, so the API can pass request bodies straight in. */
function cleanBookInput(input: Partial<BookInput>): Partial<BookInput> {
  const allowed: (keyof BookInput)[] = [
    "title", "author", "genre", "price", "stock", "description",
    "cover_url", "isbn", "page_count", "published_date",
  ];
  const result: Record<string, unknown> = {};
  for (const key of allowed) {
    const value = input[key];
    if (value === undefined) continue;
    result[key] = typeof value === "string" ? value.trim() : value;
  }
  return result as Partial<BookInput>;
}
