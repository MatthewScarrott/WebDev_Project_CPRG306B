/**
 * File:        components/Footer.tsx
 * Author:      Ryan Dezall
 * Date:        2026-12-01
 * Project:     BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: Global responsive footer for the BookByte web application.
 * Input: none.
 * Processing: organizes brand summary, quick navigation links, and Team Byte-Sized
 * project credits into a responsive three-column grid.
 * Output: responsive footer anchored at the bottom of the application layout.
 */

import Link from "next/link";

/* ===================== Footer Component ===================== */

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white text-slate-600">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
          {/* Brand Summary */}
          <div>
            <h3 className="text-base font-bold text-slate-900 mb-2">BookByte</h3>
            <p className="text-slate-600 leading-relaxed">
              Your online bookstore and personal digital library for discovering titles,
              managing orders, and tracking your collection by genre.
            </p>
          </div>

          {/* Quick Navigation */}
          <div>
            <h3 className="text-base font-bold text-slate-900 mb-2">Explore</h3>
            <ul className="grid grid-cols-2 gap-y-1.5 gap-x-4 text-slate-600">
              <li>
                <Link href="/" className="hover:text-blue-600 transition">
                  Browse
                </Link>
              </li>
              <li>
                <Link href="/library" className="hover:text-blue-600 transition">
                  Library
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-blue-600 transition">
                  Dashboard
                </Link>
              </li>
              <li>
                <Link href="/account" className="hover:text-blue-600 transition">
                  Account
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-blue-600 transition">
                  Cart
                </Link>
              </li>
            </ul>
          </div>

          {/* Project Info */}
          <div>
            <h3 className="text-base font-bold text-slate-900 mb-2">Project Info</h3>
            <p className="text-slate-600">
              Team Byte-Sized &mdash; Matthew, Mary Ann, &amp; Ryan
            </p>
            <p className="text-xs text-slate-500 mt-2">
              SAIT &middot; CPRG 306 Web Development 2
            </p>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="border-t border-slate-200 mt-6 pt-4 text-center text-xs text-slate-500">
          &copy; 2026 BookByte (Team Byte-Sized). All rights reserved.
        </div>
      </div>
    </footer>
  );
}
