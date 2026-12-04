/*
 * File: app/login/page.tsx
 * Author: Mary Ann Coloma
 * Date: December 3, 2026
 * Project: BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: This page lets existing BookByte users sign in with their
 * email and password using Supabase Auth.
 * Inputs: The email and password typed into the form, and an optional "next"
 * value in the URL that says which page the user was trying to open.
 * Processing: It checks that both fields are filled in, then calls
 * supabase.auth.signInWithPassword. While waiting it disables the button, and
 * it only accepts a "next" value that is a page inside this site.
 * Outputs: On success the user is sent to the "next" page (or the home page)
 * and the page data refreshes so the navbar shows them as signed in. On
 * failure a clear error message is shown above the form.
 */

"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

// ---------- Page ----------

// useSearchParams needs a Suspense boundary in the App Router
export default function SignInPage() {
  return (
    <Suspense fallback={null}>
      <SignInForm />
    </Suspense>
  );
}

// ---------- Form ----------

function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Only allow redirects to pages on this site (blocks links like //evil.com)
  const nextParam = searchParams.get("next") ?? "/";
  const nextPath =
    nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/";

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    // Input checks
    if (!email.trim() || !password) {
      setErrorMessage("Please enter your email and password.");
      return;
    }

    setIsLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setIsLoading(false);

    if (error) {
      setErrorMessage(
        error.message === "Invalid login credentials"
          ? "Incorrect email or password."
          : error.message,
      );
      return;
    }

    // Signed in: go to the requested page and refresh server data
    router.push(nextPath);
    router.refresh();
  }

  // ---------- Layout ----------

  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-md flex-col justify-center px-4 py-12">
      <h1 className="mb-6 text-center text-3xl font-bold text-slate-900">
        Sign in
      </h1>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
      >
        {errorMessage && (
          <p
            role="alert"
            className="rounded bg-red-50 p-3 text-sm text-red-700"
          >
            {errorMessage}
          </p>
        )}

        <div>
          <label
            htmlFor="email"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded border border-slate-300 px-3 py-2 text-slate-900 focus:border-blue-600 focus:outline-none"
            required
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Password
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded border border-slate-300 px-3 py-2 text-slate-900 focus:border-blue-600 focus:outline-none"
            required
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full rounded bg-blue-600 px-4 py-2 font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
        >
          {isLoading ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-slate-600">
        Don&apos;t have an account?{" "}
        <Link
          href="/signup"
          className="font-semibold text-blue-600 hover:underline"
        >
          Sign up
        </Link>
      </p>
    </main>
  );
}
