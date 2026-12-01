/*
 * File:        lib/data/helpers.ts
 * Author:      Matthew
 * Date:        December 1, 2026
 * Project:     BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 *
 * Description:
 * Internal helpers shared by the other lib/data/ files; pages and API routes don't import this.
 * Input: raw errors returned by Supabase, and a Supabase client holding the user's session.
 * Processing: toDataError() turns Postgres and Supabase error codes into a DataError with the
 * right HTTP status and a message that is safe to show users; requireUserId() reads the user id
 * from the signed JWT locally, without an extra trip to the database.
 * Output: DataError objects and the signed-in user's id.
 */

import type { SupabaseClient } from "@supabase/supabase-js";
import { DataError } from "./types";

interface SupabaseErrorLike {
  code?: string;
  message?: string;
}

/** Converts a Supabase/Postgres error into a DataError with a matching HTTP status. */
export function toDataError(error: SupabaseErrorLike, fallback = "Something went wrong."): DataError {
  const code = error.code ?? "";

  // Our own codes from place_order(): BB400, BB401, BB404, BB409
  if (/^BB\d{3}$/.test(code)) {
    return new DataError(error.message ?? fallback, Number(code.slice(2)));
  }

  switch (code) {
    case "PGRST116": // .single() found no row (missing, or hidden by RLS)
      return new DataError("Not found.", 404);
    case "42501":    // permission denied / RLS blocked it
      return new DataError("You don't have permission to do that.", 403);
    case "23503":    // foreign key: book is referenced by an order
      return new DataError("This book has been ordered before, so it can't be deleted. Set its stock to 0 instead.", 409);
    case "23505":    // unique: duplicate ISBN
      return new DataError("A book with that ISBN already exists.", 409);
    case "23502":    // not-null
    case "23514":    // check constraint (e.g. negative price)
    case "22P02":    // invalid number/text format
      return new DataError("Some of the values are missing or invalid.", 400);
    default:
      console.error("[lib/data] Supabase error:", error);
      return new DataError(fallback, 500);
  }
}

/** Returns the signed-in user's id, or throws a 401 DataError. Verifies the JWT locally. */
export async function requireUserId(supabase: SupabaseClient): Promise<string> {
  const { data, error } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (error || !userId) {
    throw new DataError("You must be signed in.", 401);
  }
  return userId;
}
