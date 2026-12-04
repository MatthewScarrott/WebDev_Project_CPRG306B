/*
 * File: app/api/books/route.ts
 * Author: Mary Ann Coloma
 * Date: December 3, 2026
 * Project: BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: This API route handles the BookByte book catalogue: browsing,
 * searching and filtering books, and adding new books as an admin.
 * Inputs: GET reads the optional query parameters q (search text), genre,
 * page and pageSize from the URL. POST reads a JSON body with the new book's
 * fields (title, author, genre and price are required).
 * Processing: GET passes the search options to getBooks(). POST first checks
 * that the user is an admin, then validates every field and calls
 * createBook(). All work is asynchronous, so many requests can run at once.
 * Outputs: GET returns { books, total, page, pageSize } with status 200. POST
 * returns { book } with status 201. Errors return { error } with 400, 401,
 * 403, 409 or 500.
 */

import { NextResponse } from "next/server";
import { getBooks, createBook, type BookInput } from "@/lib/data";
import {
  errorResponse,
  readJson,
  requireAdmin,
  validateBookInput,
} from "@/lib/api";

// ---------- GET /api/books: browse, search and filter ----------

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = searchParams.get("page");
    const pageSize = searchParams.get("pageSize");

    const result = await getBooks({
      q: searchParams.get("q") ?? undefined,
      genre: searchParams.get("genre") ?? undefined,
      page: page ? Number(page) : undefined,
      pageSize: pageSize ? Number(pageSize) : undefined,
    });
    return NextResponse.json(result);
  } catch (err) {
    return errorResponse(err);
  }
}

// ---------- POST /api/books: add a book (admin) ----------

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await readJson(request);
    const input = validateBookInput(body, false) as BookInput;

    const book = await createBook(input);
    return NextResponse.json({ book }, { status: 201 });
  } catch (err) {
    return errorResponse(err);
  }
}
