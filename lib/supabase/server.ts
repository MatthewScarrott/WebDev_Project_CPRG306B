/*
 * File:        lib/supabase/server.ts
 * Author:      Matthew
 * Date:        December 1, 2026
 * Project:     BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 *
 * Description:
 * This file creates the Supabase clients used on the server (API routes, Server Components
 * and the lib/data/ functions).
 * Input: the NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY environment
 * variables and, for createClient(), the request's cookies.
 * Processing: createClient() reads the signed-in user's session from the cookies so every
 * query runs as that user and the database's Row Level Security applies; createPublicClient()
 * has no session and is used for public catalogue reads, including at build time.
 * Output: a ready-to-use Supabase client.
 */

import { createServerClient } from "@supabase/ssr";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

function readEnv() {
  if (!SUPABASE_URL || !SUPABASE_KEY) {
    throw new Error(
      "Missing Supabase settings. Copy .env.example to .env.local and fill in the values."
    );
  }
  return { url: SUPABASE_URL, key: SUPABASE_KEY };
}

/** Client that acts as the signed-in user (reads the session cookie). Use for anything personal or admin-only. */
export async function createClient() {
  const { url, key } = readEnv();
  const cookieStore = await cookies();

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Called from a Server Component, where cookies are read-only.
          // Safe to ignore: proxy.ts refreshes the session on every request.
        }
      },
    },
  });
}

/** Client with no user session. Use only for public data (the book catalogue). Works at build time. */
export function createPublicClient() {
  const { url, key } = readEnv();
  return createSupabaseClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
