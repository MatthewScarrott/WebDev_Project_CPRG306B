/*
 * File:        lib/data/types.ts
 * Author:      Matthew
 * Date:        December 1, 2026
 * Project:     BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 *
 * Description:
 * This file is the shared "contract" between the database and the rest of the app.
 * Input: nothing at runtime; other files import these types.
 * Processing: it describes, in TypeScript, the exact shape of every row and result the
 * lib/data/ functions return, so pages (Ryan) and API routes (Mary) know which fields exist.
 * Output: the Book, Profile, Order, LibraryBook, LibraryStats and related types, plus
 * DataError, the one error class every lib/data/ function throws.
 */

/* ---------- Table rows (field names match the Supabase columns exactly) ---------- */

export type Role = "user" | "admin";

export interface Profile {
  id: string;               // uuid, same as the Supabase Auth user id
  email: string | null;
  full_name: string | null;
  role: Role;
  created_at: string;       // ISO date string
}

export interface Book {
  id: number;
  title: string;
  author: string;
  genre: string;
  description: string | null;
  price: number;            // dollars, e.g. 14.99
  stock: number;
  cover_url: string | null;
  isbn: string | null;
  page_count: number | null;
  published_date: string | null;  // "YYYY-MM-DD"
  created_at: string;
}

/** Fields an admin sends to create a book (id and created_at are set by the database). */
export interface BookInput {
  title: string;
  author: string;
  genre: string;
  price: number;
  stock?: number;
  description?: string | null;
  cover_url?: string | null;
  isbn?: string | null;
  page_count?: number | null;
  published_date?: string | null;
}

export interface Order {
  id: number;
  user_id: string;
  total: number;
  status: "completed" | "cancelled";
  created_at: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  book_id: number;
  quantity: number;
  unit_price: number;       // price at the time of purchase
}

/** Order history entry: an order with its items and a short summary of each book. */
export interface OrderWithItems extends Order {
  order_items: (OrderItem & {
    books: Pick<Book, "id" | "title" | "author" | "cover_url"> | null;
  })[];
}

/** Admin "All Orders" entry: adds who placed the order. */
export interface AdminOrder extends OrderWithItems {
  profiles: Pick<Profile, "email" | "full_name"> | null;
}

/* ---------- Views and function results ---------- */

/** One row of the personal library (every book the user has bought, once). */
export interface LibraryBook {
  book_id: number;
  title: string;
  author: string;
  genre: string;
  cover_url: string | null;
  copies: number;
  first_purchased_at: string;
}

export interface LibraryStats {
  total_books: number;
  by_genre: { genre: string; count: number }[];   // sorted most to least
}

export interface RecentlyViewedBook {
  viewed_at: string;
  book: Book;
}

/* ---------- Function inputs ---------- */

export interface CartItemInput {
  book_id: number;
  quantity: number;
}

export interface BookSearchParams {
  q?: string;               // matches title, author or genre
  genre?: string;           // exact genre filter
  page?: number;            // starts at 1
  pageSize?: number;        // default 20, max 50
}

export interface BookSearchResult {
  books: Book[];
  total: number;            // total matches, for pagination
  page: number;
  pageSize: number;
}

/* ---------- Errors ---------- */

/**
 * Thrown by every lib/data/ function when something goes wrong.
 * status is the HTTP status the API route should return; message is safe to show users.
 *   400 bad input · 401 not signed in · 403 not allowed · 404 not found
 *   409 conflict (out of stock, book already ordered) · 500 anything unexpected
 */
export class DataError extends Error {
  status: number;

  constructor(message: string, status = 500) {
    super(message);
    this.name = "DataError";
    this.status = status;
  }
}
