/*
 * File: app/admin/layout.tsx
 * Author: Mary Ann Coloma
 * Date: December 3, 2026 (updated December 4, 2026)
 * Project: BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: This layout wraps every page under /admin and makes sure only
 * administrators can see them.
 * Inputs: The current user's session, read on the server, and the admin page
 * the user is trying to open (passed in as children).
 * Processing: The outer layout renders a Suspense boundary, because the
 * project uses cacheComponents and reading cookies must happen inside one.
 * Inside it, the async AdminGate component calls getUserRole() from lib/data,
 * which returns "admin", "user" or null. Because this runs on the server for
 * every admin page, a regular user cannot reach admin content by typing the
 * URL directly.
 * Outputs: A loading message while the role is checked, then signed-out
 * visitors are redirected to /login, regular users are redirected to the
 * home page, and admins see the requested admin page.
 */

import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getUserRole } from "@/lib/data";

// ---------- Layout ----------

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <Suspense
        fallback={
          <p className="py-12 text-center text-sm text-slate-500">
            Checking access...
          </p>
        }
      >
        <AdminGate>{children}</AdminGate>
      </Suspense>
    </div>
  );
}

// ---------- Access check (reads cookies, so it runs inside Suspense) ----------

async function AdminGate({ children }: { children: React.ReactNode }) {
  const role = await getUserRole();

  if (role === null) {
    redirect("/login?next=/admin");
  }
  if (role !== "admin") {
    redirect("/");
  }

  return <>{children}</>;
}
