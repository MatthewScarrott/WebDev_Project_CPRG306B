/**
 * File:        app/layout.tsx
 * Author:      Ryan Dezall
 * Date:        2026-12-01
 * Project:     BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: Root layout for BookByte providing global metadata, sticky Navbar,
 * main content area, Footer, and page shell styling.
 */

import type { Metadata } from "next";
import { Suspense } from "react";
import Footer from "@/components/Footer";
import NavbarWrapper from "@/components/NavbarWrapper";
import { CartProvider } from "@/context/CartContext";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "BookByte",
    template: "%s | BookByte",
  },
  description: "Browse books, manage your personal library, and track your reading stats.",
};

function NavbarFallback() {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 h-16" />
  );
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-slate-100 min-h-screen flex flex-col text-slate-900">
        <CartProvider>
          <Suspense fallback={<NavbarFallback />}>
            <NavbarWrapper />
          </Suspense>
          <main className="flex-1">{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}