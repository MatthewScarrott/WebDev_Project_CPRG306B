/*
 * File: app/api/profile/route.ts
 * Author: Mary Ann Coloma
 * Date: December 3, 2026
 * Project: BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: This API route returns and updates the signed-in user's
 * BookByte profile (name, email and role).
 * Inputs: GET needs no input. PATCH reads a JSON body { full_name } with the
 * user's new display name.
 * Processing: GET calls getCurrentProfile() and returns a 401 if nobody is
 * signed in. PATCH checks that full_name is text, then calls
 * updateProfileName(), which also checks the length (1 to 100 characters).
 * Users can only change their own name, never their role.
 * Outputs: { profile } with status 200, or { error } with 400 (bad name), 401
 * (not signed in) or 500.
 */

import { NextResponse } from "next/server";
import { getCurrentProfile, updateProfileName, DataError } from "@/lib/data";
import { errorResponse, readJson } from "@/lib/api";

// ---------- GET /api/profile: current user's profile ----------

export async function GET() {
  try {
    const profile = await getCurrentProfile();
    if (!profile) {
      throw new DataError("Please sign in first.", 401);
    }
    return NextResponse.json({ profile });
  } catch (err) {
    return errorResponse(err);
  }
}

// ---------- PATCH /api/profile: change display name ----------

export async function PATCH(request: Request) {
  try {
    const { full_name } = await readJson(request);
    if (typeof full_name !== "string") {
      throw new DataError("The full_name must be text.", 400);
    }

    const profile = await updateProfileName(full_name);
    return NextResponse.json({ profile });
  } catch (err) {
    return errorResponse(err);
  }
}
