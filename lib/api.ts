/*
 * File: lib/api.ts
 * Author: Mary Ann Coloma
 * Date: December 3, 2026 (updated December 4, 2026)
 * Project: BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: This file holds the shared helpers that every BookByte API
 * route uses, so each route stays short and handles errors the same way.
 * Inputs: Incoming request bodies, URL ids, caught errors and the current
 * user's role (read through getUserRole() from lib/data).
 * Processing: It reads and checks JSON bodies, turns URL ids into numbers,
 * validates book fields before they reach the database, confirms that the
 * user is an admin for admin-only routes, and converts any thrown error into
 * the matching HTTP status, while letting Next.js's own internal signals
 * (used during prerendering) pass through. It never queries the database
 * directly.
 * Outputs: Parsed and validated values for the routes to use, a thrown
 * DataError (400, 401 or 403) when input or access is invalid, and JSON error
 * responses in the team's format: { error: "message" } with a status code.
 */

import { NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { DataError, getUserRole, type BookInput } from "@/lib/data";

// ---------- Error responses ----------

/** Turns any caught error into { error } JSON with the right status code. */
export function errorResponse(err: unknown): NextResponse {
  // Let Next.js handle its own internal signals (prerendering, redirects)
  unstable_rethrow(err);

  if (err instanceof DataError) {
    return NextResponse.json({ error: err.message }, { status: err.status });
  }
  console.error("Unexpected API error:", err);
  return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
}

// ---------- Access checks ----------

/** Throws 401 if nobody is signed in, or 403 if the user is not an admin. */
export async function requireAdmin(): Promise<void> {
  const role = await getUserRole();
  if (role === null) {
    throw new DataError("Please sign in first.", 401);
  }
  if (role !== "admin") {
    throw new DataError("Only administrators can do this.", 403);
  }
}

// ---------- Request parsing ----------

/** Reads the request body as a JSON object, or throws a 400. */
export async function readJson(
  request: Request,
): Promise<Record<string, unknown>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new DataError("The request body must be valid JSON.", 400);
  }
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new DataError("The request body must be a JSON object.", 400);
  }
  return body as Record<string, unknown>;
}

/** Turns a URL id like "12" into a positive whole number, or throws a 400. */
export function parseId(value: string): number {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new DataError("Invalid id.", 400);
  }
  return id;
}

/** Checks that a value is a whole number of 0 or more, or throws a 400. */
export function parseStock(value: unknown): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) {
    throw new DataError("Stock must be a whole number of 0 or more.", 400);
  }
  return value;
}

// ---------- Book validation ----------

const REQUIRED_TEXT_FIELDS = ["title", "author", "genre"] as const;
const OPTIONAL_TEXT_FIELDS = [
  "description",
  "cover_url",
  "isbn",
  "published_date",
] as const;

/**
 * Checks the fields of a book sent by an admin.
 * partial = false (POST): title, author, genre and price are required.
 * partial = true (PUT): only the fields that were sent are checked.
 */
export function validateBookInput(
  body: Record<string, unknown>,
  partial: boolean,
): Partial<BookInput> {
  const book: Partial<BookInput> = {};

  // Required text: title, author, genre
  for (const field of REQUIRED_TEXT_FIELDS) {
    const value = body[field];
    if (value === undefined) {
      if (!partial) throw new DataError(`The ${field} is required.`, 400);
      continue;
    }
    if (typeof value !== "string" || value.trim() === "") {
      throw new DataError(`The ${field} must be non-empty text.`, 400);
    }
    book[field] = value.trim();
  }

  // Price: required for new books, 0 or more
  if (body.price === undefined) {
    if (!partial) throw new DataError("The price is required.", 400);
  } else if (
    typeof body.price !== "number" ||
    !Number.isFinite(body.price) ||
    body.price < 0
  ) {
    throw new DataError("The price must be a number of 0 or more.", 400);
  } else {
    book.price = body.price;
  }

  // Stock: optional, whole number of 0 or more
  if (body.stock !== undefined) {
    book.stock = parseStock(body.stock);
  }

  // Page count: optional, positive whole number or null
  if (body.page_count !== undefined) {
    const pages = body.page_count;
    if (
      pages !== null &&
      (typeof pages !== "number" || !Number.isInteger(pages) || pages <= 0)
    ) {
      throw new DataError(
        "The page count must be a positive whole number.",
        400,
      );
    }
    book.page_count = pages as number | null;
  }

  // Optional text: description, cover_url, isbn, published_date (text or null)
  for (const field of OPTIONAL_TEXT_FIELDS) {
    const value = body[field];
    if (value === undefined) continue;
    if (value !== null && typeof value !== "string") {
      throw new DataError(`The ${field} must be text.`, 400);
    }
    const text =
      typeof value === "string" && value.trim() !== "" ? value.trim() : null;
    if (
      field === "published_date" &&
      text !== null &&
      !/^\d{4}-\d{2}-\d{2}$/.test(text)
    ) {
      throw new DataError(
        "The published date must use the format YYYY-MM-DD.",
        400,
      );
    }
    book[field] = text;
  }

  if (partial && Object.keys(book).length === 0) {
    throw new DataError("There are no fields to update.", 400);
  }
  return book;
}
