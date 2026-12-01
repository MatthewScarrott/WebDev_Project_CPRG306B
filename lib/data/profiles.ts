/*
 * File:        lib/data/profiles.ts
 * Author:      Matthew
 * Date:        December 1, 2026
 * Project:     BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 *
 * Description:
 * The signed-in user's profile and access level (regular user or admin).
 * Input: the signed-in user's session and, for updateProfileName(), a new name.
 * Processing: profiles are created automatically by a database trigger at sign-up, so these
 * functions only read and update them. The role can't be changed from the app; the database
 * only lets users edit their own full_name. getUserRole() is what the API routes and page
 * guards use to tell admins from regular users.
 * Output: a Profile, a Role ('user' | 'admin') or null when nobody is signed in.
 */

import { createClient } from "@/lib/supabase/server";
import { requireUserId, toDataError } from "./helpers";
import { DataError, type Profile, type Role } from "./types";

/** The signed-in user's profile, or null if nobody is signed in. */
export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) return null;

  const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
  if (error) throw toDataError(error, "Could not load your profile.");
  return data as Profile | null;
}

/** 'admin', 'user', or null if nobody is signed in. */
export async function getUserRole(): Promise<Role | null> {
  const profile = await getCurrentProfile();
  return profile?.role ?? null;
}

/** Changes the signed-in user's display name. Returns the updated profile. */
export async function updateProfileName(fullName: string): Promise<Profile> {
  const name = fullName.trim();
  if (name.length === 0 || name.length > 100) {
    throw new DataError("Name must be between 1 and 100 characters.", 400);
  }

  const supabase = await createClient();
  const userId = await requireUserId(supabase);

  const { data, error } = await supabase
    .from("profiles")
    .update({ full_name: name })
    .eq("id", userId)
    .select()
    .single();
  if (error) throw toDataError(error, "Could not update your name.");
  return data as Profile;
}
