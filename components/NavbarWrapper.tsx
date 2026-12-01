/**
 * File:        components/NavbarWrapper.tsx
 * Author:      Ryan Dezall
 * Date:        2026-12-01
 * Project:     BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: Server Component wrapper that loads the current user profile from
 * @/lib/data and passes it into the client Navbar component.
 */

import { getCurrentProfile } from "@/lib/data";
import Navbar from "@/components/Navbar";

export default async function NavbarWrapper() {
  let profile = null;

  try {
    profile = await getCurrentProfile();
  } catch {
    profile = null;
  }

  return <Navbar profile={profile} />;
}