/*
 * File: app/api/library/route.ts
 * Author: Mary Ann Coloma
 * Date: December 3, 2026
 * Project: BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: This API route returns the signed-in user's personal library,
 * which is every book they have bought, listed once.
 * Inputs: A GET request and the signed-in user's session.
 * Processing: It calls getLibrary(), which reads the user_library view for
 * the current user only.
 * Outputs: { books } with status 200, where each book has book_id, title,
 * author, genre, cover_url, copies and first_purchased_at, or { error } with
 * 401 (not signed in) or 500.
 */

import { NextResponse } from "next/server";
import { getLibrary } from "@/lib/data";
import { errorResponse } from "@/lib/api";

// ---------- GET /api/library: personal library ----------

export async function GET() {
  try {
    const books = await getLibrary();
    return NextResponse.json({ books });
  } catch (err) {
    return errorResponse(err);
  }
}
