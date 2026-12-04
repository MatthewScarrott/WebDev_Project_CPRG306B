/*
 * File: app/api/books/cover/route.ts
 * Author: Mary Ann Coloma
 * Date: December 3, 2026
 * Project: BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: This API route lets admins upload a book cover image to
 * Supabase Storage for use on a book.
 * Inputs: A POST request with multipart form data containing an image in a
 * field named "file" (jpg, png or webp, 2 MB maximum).
 * Processing: It checks that the user is an admin and that a file was sent,
 * then calls uploadCover(), which checks the file type and size and stores
 * the image. The returned URL should be saved as the book's cover_url.
 * Outputs: { url } with status 201 on success, or { error } with 400 (no file,
 * wrong type or too large), 401, 403 or 500.
 */

import { NextResponse } from "next/server";
import { uploadCover, DataError } from "@/lib/data";
import { errorResponse, requireAdmin } from "@/lib/api";

// ---------- POST /api/books/cover: upload a cover image (admin) ----------

export async function POST(request: Request) {
  try {
    await requireAdmin();

    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      throw new DataError("Send the image as form data.", 400);
    }

    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) {
      throw new DataError("Please choose an image file to upload.", 400);
    }

    const url = await uploadCover(file);
    return NextResponse.json({ url }, { status: 201 });
  } catch (err) {
    return errorResponse(err);
  }
}
