/*
 * File: app/api/books/[id]/route.ts
 * Author: Mary Ann Coloma
 * Date: December 3, 2026
 * Project: BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: This API route handles one BookByte book, identified by the id
 * in the URL: reading its details and, for admins, editing, restocking or
 * deleting it.
 * Inputs: The book id from the URL. PUT reads a JSON body with the fields to
 * change, PATCH reads { stock }, and GET and DELETE need no body.
 * Processing: It turns the id into a number and checks it. GET calls
 * getBookById(). PUT, PATCH and DELETE first check that the user is an admin,
 * validate the input, then call updateBook(), updateStock() or deleteBook().
 * Outputs: GET, PUT and PATCH return { book } with status 200, and DELETE
 * returns { message } with status 200. A missing book returns 404, and other
 * errors return { error } with 400, 401, 403, 409 or 500.
 */

import { NextResponse } from "next/server";
import {
  getBookById,
  updateBook,
  updateStock,
  deleteBook,
  DataError,
} from "@/lib/data";
import {
  errorResponse,
  parseId,
  parseStock,
  readJson,
  requireAdmin,
  validateBookInput,
} from "@/lib/api";

type RouteContext = { params: Promise<{ id: string }> };

// ---------- GET /api/books/[id]: book details ----------

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    const id = parseId((await params).id);
    const book = await getBookById(id);
    if (!book) {
      throw new DataError("Book not found.", 404);
    }
    return NextResponse.json({ book });
  } catch (err) {
    return errorResponse(err);
  }
}

// ---------- PUT /api/books/[id]: edit book details (admin) ----------

export async function PUT(request: Request, { params }: RouteContext) {
  try {
    await requireAdmin();
    const id = parseId((await params).id);
    const changes = validateBookInput(await readJson(request), true);

    const book = await updateBook(id, changes);
    return NextResponse.json({ book });
  } catch (err) {
    return errorResponse(err);
  }
}

// ---------- PATCH /api/books/[id]: change stock only (admin) ----------

export async function PATCH(request: Request, { params }: RouteContext) {
  try {
    await requireAdmin();
    const id = parseId((await params).id);
    const body = await readJson(request);
    const stock = parseStock(body.stock);

    const book = await updateStock(id, stock);
    return NextResponse.json({ book });
  } catch (err) {
    return errorResponse(err);
  }
}

// ---------- DELETE /api/books/[id]: delete a book (admin) ----------

export async function DELETE(_request: Request, { params }: RouteContext) {
  try {
    await requireAdmin();
    const id = parseId((await params).id);

    await deleteBook(id);
    return NextResponse.json({ message: "Book deleted." });
  } catch (err) {
    return errorResponse(err);
  }
}
