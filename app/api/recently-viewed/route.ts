/*
 * File: app/api/recently-viewed/route.ts
 * Author: Mary Ann Coloma
 * Date: December 3, 2026
 * Project: BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: This API route keeps track of the books a signed-in user has
 * recently opened, and returns that list for the account page.
 * Inputs: GET reads an optional limit from the URL (1 to 50, default 10).
 * POST reads a JSON body { book_id }, sent by a small client component on the
 * book page when a signed-in user opens a book.
 * Processing: GET checks the limit and calls getRecentlyViewed(). POST checks
 * that book_id is a positive whole number and calls addRecentlyViewed(),
 * which adds the book or updates its time if it was viewed before.
 * Outputs: GET returns { items: [{ viewed_at, book }] } with status 200. POST
 * returns { message } with status 201. Errors return { error } with 400, 401
 * or 500.
 */

import { NextResponse } from "next/server";
import { getRecentlyViewed, addRecentlyViewed, DataError } from "@/lib/data";
import { errorResponse, readJson } from "@/lib/api";

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

// ---------- GET /api/recently-viewed: recently viewed books ----------

export async function GET(request: Request) {
  try {
    const limitParam = new URL(request.url).searchParams.get("limit");
    const limit = limitParam === null ? DEFAULT_LIMIT : Number(limitParam);
    if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
      throw new DataError(
        `The limit must be a whole number from 1 to ${MAX_LIMIT}.`,
        400,
      );
    }

    const items = await getRecentlyViewed(limit);
    return NextResponse.json({ items });
  } catch (err) {
    return errorResponse(err);
  }
}

// ---------- POST /api/recently-viewed: record a book view ----------

export async function POST(request: Request) {
  try {
    const { book_id } = await readJson(request);
    if (
      typeof book_id !== "number" ||
      !Number.isInteger(book_id) ||
      book_id <= 0
    ) {
      throw new DataError("A valid book_id is required.", 400);
    }

    await addRecentlyViewed(book_id);
    return NextResponse.json({ message: "View recorded." }, { status: 201 });
  } catch (err) {
    return errorResponse(err);
  }
}
