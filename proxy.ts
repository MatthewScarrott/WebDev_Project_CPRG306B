/*
 * File: proxy.ts
 * Author: Mary Ann Coloma
 * Date: December 3, 2026
 * Project: BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: This proxy runs before every page request in BookByte and
 * protects pages that need a signed-in user.
 * Inputs: The incoming request, including its URL path and the Supabase
 * Auth session cookies stored in the browser.
 * Processing: It creates a Supabase server client, refreshes the user's
 * session cookies if needed, and checks whether a user is signed in. It then
 * compares the requested path against the list of protected pages and the
 * sign-in/sign-up pages.
 * Outputs: Signed-out users who open a protected page are redirected to
 * /login (with a "next" link back to the page they wanted), signed-in users
 * who open /login or /signup are redirected home, and all other requests
 * continue normally with refreshed session cookies.
 */

import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

// ---------- Route lists ----------

// Pages that require a signed-in user (sub-pages are included automatically)
const PROTECTED_PATHS = [
  "/account",
  "/checkout",
  "/dashboard",
  "/library",
  "/orders",
  "/admin",
];

// Pages that signed-in users don't need to see
const AUTH_PATHS = ["/login", "/signup"];

function matchesPath(path: string, list: string[]): boolean {
  return list.some((route) => path === route || path.startsWith(route + "/"));
}

// ---------- Proxy ----------

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  // Supabase client that reads and refreshes the session cookies
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // getUser() checks the session with Supabase Auth, so it can't be faked
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;

  // Signed out on a protected page: send to sign-in, then back here after
  if (!user && matchesPath(path, PROTECTED_PATHS)) {
    const signInUrl = request.nextUrl.clone();
    signInUrl.pathname = "/login";
    signInUrl.search = `?next=${encodeURIComponent(path)}`;
    return redirectWithCookies(signInUrl, response);
  }

  // Already signed in on sign-in/sign-up: send home
  if (user && matchesPath(path, AUTH_PATHS)) {
    const homeUrl = request.nextUrl.clone();
    homeUrl.pathname = "/";
    homeUrl.search = "";
    return redirectWithCookies(homeUrl, response);
  }

  return response;
}

// Keeps any refreshed session cookies when redirecting
function redirectWithCookies(url: URL, response: NextResponse) {
  const redirect = NextResponse.redirect(url);
  response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  return redirect;
}

// ---------- Matcher ----------

// Run on every path except Next.js internals and static image files
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
