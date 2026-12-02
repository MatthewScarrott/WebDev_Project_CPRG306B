"use client";
/**
 * File:        components/BookCover.tsx
 * Author:      Ryan Dezall
 * Date:        2026-12-01
 * Project:     BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: Reusable book cover component built on next/image with an animated
 * loading placeholder while the cover downloads and a generic book-jacket placeholder
 * when cover_url is null or fails to load.
 * Input: image src (string | null), alt text, responsive sizes, optional priority,
 * compact flag (for small thumbnails), and className overrides.
 * Processing: tracks loadedSrc and failedSrc per URL so changing src automatically
 * resets states without effects, fading the cover in once loaded.
 * Output: responsive cover image or styled placeholder container.
 */

import Image from "next/image";
import { useState } from "react";

/* ===================== Types ===================== */

interface BookCoverProps {
  src: string | null;
  alt: string;
  sizes: string;
  priority?: boolean;
  compact?: boolean;
  className?: string;
  imageClassName?: string;
}

/* ===================== Shared Placeholder Graphic ===================== */

function CoverPlaceholder({
  loading,
  compact,
}: {
  loading: boolean;
  compact: boolean;
}) {
  if (loading) {
    return (
      <div
        aria-hidden="true"
        className="animate-pulse absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-slate-200 to-slate-100 text-slate-400"
      >
        <div className="absolute inset-y-0 left-0 w-2 bg-slate-300/60" />
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          className={compact ? "w-4 h-4" : "w-9 h-9"}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
          />
        </svg>
        {!compact && (
          <span className="mt-2 text-[11px] font-medium tracking-wide text-slate-500">
            Loading cover...
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-slate-800 via-blue-950 to-slate-900 text-blue-200"
    >
      {/* Hardcover spine strip */}
      <div
        className={`absolute inset-y-0 left-0 bg-black/25 border-r border-white/15 ${
          compact ? "w-1.5" : "w-3.5"
        }`}
      />

      {/* Subtle inner frame */}
      {!compact && (
        <div className="pointer-events-none absolute inset-3 left-5 rounded border border-blue-200/20" />
      )}

      {/* Centered book medallion */}
      <div
        className={`flex items-center justify-center rounded-full bg-white/10 ring-1 ring-white/20 ${
          compact ? "h-7 w-7" : "h-14 w-14"
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          className={compact ? "w-3.5 h-3.5" : "w-7 h-7"}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
          />
        </svg>
      </div>

      {!compact && (
        <div className="mt-3 text-center pl-2">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-blue-300">
            BookByte
          </p>
          <p className="mt-0.5 text-[11px] text-slate-300">
            Cover Unavailable
          </p>
        </div>
      )}
    </div>
  );
}

/* ===================== BookCover Component ===================== */

export default function BookCover({
  src,
  alt,
  sizes,
  priority = false,
  compact = false,
  className = "",
  imageClassName = "",
}: BookCoverProps) {
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const hasImage = Boolean(src) && failedSrc !== src;
  const isLoaded = hasImage && loadedSrc === src;

  return (
    <div className={`relative overflow-hidden bg-slate-100 ${className}`}>
      {/* Loading skeleton while image downloads, or missing-cover placeholder */}
      {(!hasImage || !isLoaded) && (
        <CoverPlaceholder loading={hasImage && !isLoaded} compact={compact} />
      )}

      {hasImage && src && (
        <Image
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes={sizes}
          onLoad={(e) => {
            if (
              e.currentTarget.naturalWidth <= 1 ||
              e.currentTarget.naturalHeight <= 1
            ) {
              setFailedSrc(src);
              return;
            }
            setLoadedSrc(src);
          }}
          onError={() => setFailedSrc(src)}
          className={`object-cover transition-opacity duration-300 ${
            isLoaded ? "opacity-100" : "opacity-0"
          } ${imageClassName}`}
        />
      )}
    </div>
  );
}
