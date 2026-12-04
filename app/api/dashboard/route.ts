/*
 * File: app/api/dashboard/route.ts
 * Author: Mary Ann Coloma
 * Date: December 3, 2026
 * Project: BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: This API route returns the numbers shown on the signed-in
 * user's BookByte dashboard.
 * Inputs: A GET request and the signed-in user's session.
 * Processing: It calls getLibraryStats(), which counts the books in the
 * user's library in total and by genre.
 * Outputs: { total_books, by_genre: [{ genre, count }] } with status 200,
 * sorted from most to least books, or { error } with 401 (not signed in) or
 * 500.
 */

import { NextResponse } from "next/server";
import { getLibraryStats } from "@/lib/data";
import { errorResponse } from "@/lib/api";

// ---------- GET /api/dashboard: library stats ----------

export async function GET() {
  try {
    const stats = await getLibraryStats();
    return NextResponse.json(stats);
  } catch (err) {
    return errorResponse(err);
  }
}
