/**
 * File:        app/checkout/page.tsx
 * Author:      Ryan Dezall
 * Date:        2026-12-01
 * Project:     BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: Checkout page wrapper that loads the signed-in user's profile on
 * the server via getCurrentProfile() and renders CheckoutView inside Suspense.
 * Input: user session cookie read by getCurrentProfile() from @/lib/data.
 * Processing: fetches profile inside Suspense (required by cacheComponents: true),
 * passing null when signed out so CheckoutView shows the Sign In / Guest prompt.
 * Output: responsive Checkout page.
 */

import type { Metadata } from "next";
import { Suspense } from "react";
import CheckoutView from "@/components/CheckoutView";
import { getCurrentProfile } from "@/lib/data";

/* ===================== Page Metadata ===================== */

export const metadata: Metadata = {
  title: "Checkout",
};

/* ===================== Loading Fallback ===================== */

function CheckoutLoading() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <p className="text-sm text-slate-500">Loading checkout...</p>
    </div>
  );
}

/* ===================== Async Server Loader ===================== */

async function CheckoutLoader() {
  let profile = null;
  try {
    profile = await getCurrentProfile();
  } catch {
    profile = null;
  }

  return <CheckoutView profile={profile} />;
}

/* ===================== Checkout Page ===================== */

export default function CheckoutPage() {
  return (
    <Suspense fallback={<CheckoutLoading />}>
      <CheckoutLoader />
    </Suspense>
  );
}
