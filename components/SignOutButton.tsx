/*
 * File: components/SignOutButton.tsx
 * Author: Mary Ann Coloma
 * Date: December 3, 2026
 * Project: BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: This reusable button signs the current user out of BookByte.
 * Inputs: A click from the user, plus an optional className so the navbar or
 * account page can style the button to match.
 * Processing: It calls supabase.auth.signOut, which clears the user's session
 * cookies, and disables itself while the request is running.
 * Outputs: The user is sent to the home page and the page data refreshes, so
 * the navbar shows them as signed out and protected pages are locked again.
 */

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type SignOutButtonProps = {
  className?: string;
};

export default function SignOutButton({ className }: SignOutButtonProps) {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);

  async function handleSignOut() {
    setIsSigningOut(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    setIsSigningOut(false);

    // Back to home and refresh server data (navbar, protected pages)
    router.push("/");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={handleSignOut}
      disabled={isSigningOut}
      className={
        className ??
        "text-sm font-semibold text-slate-700 transition hover:text-blue-600 disabled:opacity-60"
      }
    >
      {isSigningOut ? "Signing out..." : "Sign out"}
    </button>
  );
}
