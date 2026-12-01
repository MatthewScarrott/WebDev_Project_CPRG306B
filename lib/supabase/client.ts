/*
 * File:        lib/supabase/client.ts
 * Author:      Matthew
 * Date:        December 1, 2026
 * Project:     BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 *
 * Description:
 * This file creates the Supabase client used in the browser (Client Components).
 * Input: the NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY environment variables.
 * Processing: it builds a browser client that stores the login session in cookies, so the
 * server can read the same session.
 * Output: a Supabase client. It is meant for Supabase Auth calls on the sign-in and sign-up
 * pages (signUp, signInWithPassword, signOut). Database reads and writes go through the
 * API routes and lib/data/, not through this client.
 */

import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );
}
