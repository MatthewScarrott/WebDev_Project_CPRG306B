"use client";
/**
 * File:        components/Navbar.tsx
 * Author:      Ryan Dezall
 * Date:        2026-12-01
 * Project:     BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: The Navbar component renders the sticky top navigation bar for BookByte.
 * Input: optional profile (from getCurrentProfile via Server Component wrapper) and cartCount.
 * Processing: builds navigation links (showing Admin only when profile.role === "admin"),
 * highlights the active route using usePathname(), and toggles a responsive mobile drawer.
 * Output: responsive header navigation with brand link, page links, cart badge, and auth/user links.
 */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/context/CartContext";
import type { Profile } from "@/lib/data/types";
import SignOutButton from "@/components/SignOutButton";

/* ===================== Types & Navigation Links ===================== */

interface NavbarProps {
  profile?: Profile | null;
  cartCount?: number;
}

const BASE_LINKS = [
  { href: "/", label: "Browse" },
  { href: "/library", label: "Library" },
  { href: "/dashboard", label: "Dashboard" },
  { href: "/account", label: "Account" },
];

/* ===================== Navbar Component ===================== */

export default function Navbar({ profile = null, cartCount }: NavbarProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [visible, setVisible] = useState(true);
  const lastScrollY = useRef(0);
  const { itemCount } = useCart();
  const displayCartCount = cartCount ?? itemCount;

  // Hide navbar on scroll down and reveal it when scrolling back up
  useEffect(() => {
    function handleScroll() {
      const currentY = window.scrollY;
      if (currentY < 64 || menuOpen) {
        setVisible(true);
        lastScrollY.current = currentY;
        return;
      }

      if (Math.abs(currentY - lastScrollY.current) >= 8) {
        setVisible(currentY < lastScrollY.current);
        lastScrollY.current = currentY;
      }
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [menuOpen]);

  const navLinks =
    profile?.role === "admin"
      ? [...BASE_LINKS, { href: "/admin", label: "Admin" }]
      : BASE_LINKS;

  function isActive(href: string) {
    if (href === "/") return pathname === "/" || pathname.startsWith("/books/");
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header
      className={`bg-white border-b border-slate-200 sticky top-0 z-40 transition-transform duration-300 ${
        visible || menuOpen ? "translate-y-0" : "-translate-y-full"
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand / Logo */}
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="text-lg font-bold text-slate-900 tracking-tight hover:text-blue-600 transition"
          >
            BookByte
          </Link>

          {/* Desktop Navigation */}
          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-1.5 rounded text-sm font-medium transition ${
                    active
                      ? "bg-blue-50 text-blue-700 font-semibold"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Right Controls: Cart + Auth / User + Mobile Toggle */}
        <div className="flex items-center gap-2.5">
          {/* Cart Link */}
          <Link
            href="/cart"
            aria-label={`Cart with ${displayCartCount} items`}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded border text-xs font-semibold transition ${
              isActive("/cart")
                ? "border-blue-600 bg-blue-50 text-blue-700"
                : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
            }`}
          >
            <span>Cart</span>
            <span className="inline-flex items-center justify-center min-w-[1.25rem] px-1.5 py-0.5 rounded-full bg-blue-600 text-white text-[11px] font-bold">
              {displayCartCount}
            </span>
          </Link>

          {/* Desktop Auth / Profile Display */}
          {profile ? (
            <div className="hidden sm:flex items-center gap-2">
              {profile.role === "admin" && (
                <span className="text-xs font-semibold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">
                  Admin
                </span>
              )}
              <Link
                href="/account"
                className="text-xs font-medium text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded transition max-w-[150px] truncate"
              >
                {profile.full_name || profile.email}
              </Link>
              <SignOutButton className="text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded transition disabled:opacity-60" />
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                href="/login"
                className="text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded transition"
              >
                Sign In
              </Link>
              <Link
                href="/signup"
                className="text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 px-3.5 py-1.5 rounded transition"
              >
                Sign Up
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center p-2 rounded border border-slate-200 text-slate-700 hover:bg-slate-100 transition"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="w-5 h-5"
            >
              {menuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {menuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1"
        >
          {navLinks.map((link) => {
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`block px-3 py-2 rounded text-sm font-medium transition ${
                  active
                    ? "bg-blue-50 text-blue-700 font-semibold"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                {link.label}
              </Link>
            );
          })}

          <div className="pt-2 mt-2 border-t border-slate-200">
            {profile ? (
              <div className="space-y-2">
                <Link
                  href="/account"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-between px-3 py-2 rounded text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  <span className="truncate">{profile.full_name || profile.email}</span>
                  {profile.role === "admin" && (
                    <span className="text-xs font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                      Admin
                    </span>
                  )}
                </Link>
                <div onClick={() => setMenuOpen(false)} className="px-3">
                  <SignOutButton className="w-full text-center text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded transition disabled:opacity-60" />
                </div>
              </div>
            ) : (
              <div className="flex gap-2">
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="flex-1 text-center text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded transition"
                >
                  Sign In
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMenuOpen(false)}
                  className="flex-1 text-center text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 px-3 py-2 rounded transition"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
