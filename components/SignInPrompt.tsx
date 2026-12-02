/**
 * File:        components/SignInPrompt.tsx
 * Author:      Ryan Dezall
 * Date:        2026-12-01
 * Project:     BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: Reusable sign-in prompt card displayed on protected reader pages
 * when a visitor is not currently signed in.
 * Input: title and message describing why authentication is required.
 * Processing: renders a centered white card with links to Sign In (/login) and Browse (/).
 * Output: responsive prompt card matching BookByte's white/slate/blue theme.
 */

import Link from "next/link";

/* ===================== Component Props ===================== */

interface SignInPromptProps {
  title: string;
  message: string;
}

/* ===================== SignInPrompt Component ===================== */

export default function SignInPrompt({ title, message }: SignInPromptProps) {
  return (
    <div className="max-w-lg mx-auto px-4 py-16 text-center">
      <div className="bg-white rounded-lg border border-slate-200 p-8 shadow-sm space-y-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
          Account Required
        </p>
        <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
        <p className="text-sm text-slate-600 leading-relaxed">{message}</p>

        <div className="pt-2 flex flex-col sm:flex-row justify-center gap-3">
          <Link
            href="/login"
            className="text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 px-5 py-2.5 rounded transition"
          >
            Sign In
          </Link>
          <Link
            href="/"
            className="text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 px-5 py-2.5 rounded transition"
          >
            Browse Books
          </Link>
        </div>
      </div>
    </div>
  );
}
