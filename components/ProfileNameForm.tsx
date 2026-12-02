"use client";
/**
 * File:        components/ProfileNameForm.tsx
 * Author:      Ryan Dezall
 * Date:        2026-12-01
 * Project:     BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: Client profile card allowing signed-in users to view their email,
 * role, and join date, and update their display name via Mary's PATCH /api/profile route.
 * Input: Profile object loaded on the server via getCurrentProfile().
 * Processing: validates display name length (1-100 chars) and sends a PATCH request
 * to /api/profile, displaying clear success or error feedback.
 * Output: responsive white profile card with editable display name form.
 */

import { useState, type FormEvent } from "react";
import type { Profile } from "@/lib/data/types";

/* ===================== Types & Helpers ===================== */

interface ProfileNameFormProps {
  profile: Profile;
  isPreview?: boolean;
}

function formatDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString("en-CA", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/* ===================== ProfileNameForm Component ===================== */

export default function ProfileNameForm({
  profile,
  isPreview = false,
}: ProfileNameFormProps) {
  const [fullName, setFullName] = useState(profile.full_name ?? "");
  const [savedName, setSavedName] = useState(profile.full_name ?? "");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = fullName.trim();

    if (trimmed.length === 0 || trimmed.length > 100) {
      setFeedback({
        type: "error",
        message: "Display name must be between 1 and 100 characters.",
      });
      return;
    }

    if (isPreview) {
      setSavedName(trimmed);
      setFeedback({
        type: "success",
        message: "Preview mode: display name updated locally.",
      });
      return;
    }

    setSaving(true);
    setFeedback(null);

    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ full_name: trimmed }),
      });

      if (response.status === 404) {
        setFeedback({
          type: "error",
          message: "Profile update API (/api/profile) is not connected yet.",
        });
        return;
      }

      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
      };

      if (!response.ok) {
        setFeedback({
          type: "error",
          message: data.error ?? "Could not update your display name.",
        });
        return;
      }

      setSavedName(trimmed);
      setFeedback({
        type: "success",
        message: "Display name updated.",
      });
    } catch {
      setFeedback({
        type: "error",
        message: "Network error while updating your display name.",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="bg-white rounded-lg border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
      {/* Header Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Profile Details</h2>
          <p className="text-sm text-slate-600">
            Signed in as{" "}
            <span className="font-semibold text-slate-900">
              {savedName || profile.email}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <span
            className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${
              profile.role === "admin"
                ? "bg-emerald-100 text-emerald-700"
                : "bg-blue-50 text-blue-700"
            }`}
          >
            {profile.role}
          </span>
          <span className="text-xs text-slate-500">
            Member since {formatDate(profile.created_at)}
          </span>
        </div>
      </div>

      {/* Email & Display Name Form */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="account-email"
            className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5"
          >
            Email
          </label>
          <input
            id="account-email"
            type="email"
            value={profile.email ?? ""}
            disabled
            className="w-full rounded border border-slate-200 bg-slate-100 px-3 py-2 text-sm text-slate-600 cursor-not-allowed"
          />
        </div>

        <div>
          <label
            htmlFor="account-full-name"
            className="block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5"
          >
            Display Name
          </label>
          <div className="flex gap-2">
            <input
              id="account-full-name"
              type="text"
              maxLength={100}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Enter your name"
              className="flex-1 rounded border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
            />
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
            >
              {saving ? "Saving..." : "Save"}
            </button>
          </div>
        </div>
      </form>

      {feedback && (
        <p
          className={`text-xs font-medium px-3 py-2 rounded border ${
            feedback.type === "success"
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : "bg-red-50 text-red-700 border-red-200"
          }`}
        >
          {feedback.message}
        </p>
      )}
    </section>
  );
}
