/*
 * File: app/admin/layout.tsx
 * Author: Mary Ann Coloma
 * Date: December 3, 2026
 * Project: BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: This layout wraps every page under /admin and makes sure only
 * administrators can see them.
 * Inputs: The current user's session, read on the server, and the admin page
 * the user is trying to open (passed in as children).
 * Processing: It calls getUserRole() from lib/data, which returns "admin",
 * "user" or null. Because this runs on the server for every admin page, a
 * regular user cannot reach admin content by typing the URL directly.
 * Outputs: Signed-out visitors are redirected to /login, regular users are
 * redirected to the home page, and admins see the requested admin page.
 */

import { redirect } from "next/navigation";
import { getUserRole } from "@/lib/data";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // ---------- Access check ----------
  const role = await getUserRole();

  if (role === null) {
    redirect("/login?next=/admin");
  }
  if (role !== "admin") {
    redirect("/");
  }

  // ---------- Admin content ----------
  return <div className="mx-auto w-full max-w-6xl px-4 py-8">{children}</div>;
}
