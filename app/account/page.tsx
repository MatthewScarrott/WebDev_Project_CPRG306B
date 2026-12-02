/**
 * File:        app/account/page.tsx
 * Author:      Ryan Dezall
 * Date:        2026-12-01
 * Project:     BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: Account page displaying the signed-in user's profile details,
 * recently viewed books, and itemized order history, with a toggleable signed-out
 * preview mode for local testing until Sign In is merged.
 * Input: user session read via getCurrentProfile(), getOrdersForUser(), and
 * getRecentlyViewed() from @/lib/data.
 * Processing: verifies sign-in inside Suspense; renders real user data when signed in,
 * or sample preview data / SignInPrompt when signed out based on PREVIEW_WHEN_SIGNED_OUT.
 * Output: responsive three-section Account page.
 */

import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import BookCard from "@/components/BookCard";
import BookCover from "@/components/BookCover";
import ProfileNameForm from "@/components/ProfileNameForm";
import SignInPrompt from "@/components/SignInPrompt";
import {
  getCurrentProfile,
  getOrdersForUser,
  getRecentlyViewed,
} from "@/lib/data";
import type {
  OrderWithItems,
  Profile,
  RecentlyViewedBook,
} from "@/lib/data/types";

/* ===================== Preview Toggle & Sample Data ===================== */

// Flip to false once Mary's Sign In page is ready
const PREVIEW_WHEN_SIGNED_OUT = true;

const PREVIEW_PROFILE: Profile = {
  id: "preview-user-1",
  email: "reader@bookbyte.demo",
  full_name: "Demo Reader",
  role: "user",
  created_at: "2026-11-18T12:00:00Z",
};

const PREVIEW_RECENTLY_VIEWED: RecentlyViewedBook[] = [
  {
    viewed_at: "2026-12-01T14:00:00Z",
    book: {
      id: 1,
      title: "The Hobbit",
      author: "J.R.R. Tolkien",
      genre: "Fantasy",
      description: "A home-loving hobbit is swept into an unexpected quest.",
      price: 14.99,
      stock: 25,
      cover_url: "https://covers.openlibrary.org/b/isbn/9780547928227-L.jpg",
      isbn: "9780547928227",
      page_count: 300,
      published_date: "1937-09-21",
      created_at: "2026-12-01T00:00:00Z",
    },
  },
  {
    viewed_at: "2026-12-01T11:30:00Z",
    book: {
      id: 14,
      title: "Gone Girl",
      author: "Gillian Flynn",
      genre: "Mystery & Thriller",
      description: "A twisting mystery triggered by a sudden disappearance.",
      price: 12.99,
      stock: 21,
      cover_url: "https://covers.openlibrary.org/b/isbn/9780307588371-L.jpg",
      isbn: "9780307588371",
      page_count: 432,
      published_date: "2012-06-05",
      created_at: "2026-12-01T00:00:00Z",
    },
  },
  {
    viewed_at: "2026-12-01T10:15:00Z",
    book: {
      id: 7,
      title: "Dune",
      author: "Frank Herbert",
      genre: "Science Fiction",
      description: "Set on the desert planet Arrakis in the distant future.",
      price: 12.99,
      stock: 30,
      cover_url: "https://covers.openlibrary.org/b/isbn/9780441172719-L.jpg",
      isbn: "9780441172719",
      page_count: 688,
      published_date: "1965-08-01",
      created_at: "2026-12-01T00:00:00Z",
    },
  },
  {
    viewed_at: "2026-11-30T20:00:00Z",
    book: {
      id: 33,
      title: "Atomic Habits",
      author: "James Clear",
      genre: "Non-Fiction",
      description: "An easy and proven way to build good habits and break bad ones.",
      price: 18.99,
      stock: 35,
      cover_url: "https://covers.openlibrary.org/b/isbn/9780735211292-L.jpg",
      isbn: "9780735211292",
      page_count: 320,
      published_date: "2018-10-16",
      created_at: "2026-12-01T00:00:00Z",
    },
  },
  {
    viewed_at: "2026-11-30T17:45:00Z",
    book: {
      id: 37,
      title: "The Hunger Games",
      author: "Suzanne Collins",
      genre: "Young Adult",
      description: "A televised fight for survival in the ruins of Panem.",
      price: 10.99,
      stock: 32,
      cover_url: "https://covers.openlibrary.org/b/isbn/9780439023481-L.jpg",
      isbn: "9780439023481",
      page_count: 374,
      published_date: "2008-09-14",
      created_at: "2026-12-01T00:00:00Z",
    },
  },
  {
    viewed_at: "2026-11-29T21:10:00Z",
    book: {
      id: 25,
      title: "Pride and Prejudice",
      author: "Jane Austen",
      genre: "Classics",
      description: "A classic story of manners, marriage, and first impressions.",
      price: 7.99,
      stock: 30,
      cover_url: "https://covers.openlibrary.org/b/isbn/9780141439518-L.jpg",
      isbn: "9780141439518",
      page_count: 432,
      published_date: "1813-01-28",
      created_at: "2026-12-01T00:00:00Z",
    },
  },
  {
    viewed_at: "2026-11-29T16:20:00Z",
    book: {
      id: 44,
      title: "The Shining",
      author: "Stephen King",
      genre: "Horror",
      description: "A winter caretaker descends into madness at the Overlook Hotel.",
      price: 10.99,
      stock: 16,
      cover_url: "https://covers.openlibrary.org/b/isbn/9780307743657-L.jpg",
      isbn: "9780307743657",
      page_count: 659,
      published_date: "1977-01-28",
      created_at: "2026-12-01T00:00:00Z",
    },
  },
  {
    viewed_at: "2026-11-29T12:00:00Z",
    book: {
      id: 5,
      title: "Mistborn: The Final Empire",
      author: "Brandon Sanderson",
      genre: "Fantasy",
      description: "A crew of allomancers plots to overthrow an immortal emperor.",
      price: 10.99,
      stock: 20,
      cover_url: "https://covers.openlibrary.org/b/isbn/9780765350381-L.jpg",
      isbn: "9780765350381",
      page_count: 541,
      published_date: "2006-07-17",
      created_at: "2026-12-01T00:00:00Z",
    },
  },
];

const PREVIEW_ORDERS: OrderWithItems[] = [
  {
    id: 102,
    user_id: "preview-user-1",
    total: 24.98,
    status: "completed",
    created_at: "2026-11-28T19:00:00Z",
    order_items: [
      {
        id: 201,
        order_id: 102,
        book_id: 7,
        quantity: 1,
        unit_price: 12.99,
        books: {
          id: 7,
          title: "Dune",
          author: "Frank Herbert",
          cover_url: "https://covers.openlibrary.org/b/isbn/9780441172719-L.jpg",
        },
      },
      {
        id: 202,
        order_id: 102,
        book_id: 9,
        quantity: 1,
        unit_price: 11.99,
        books: {
          id: 9,
          title: "The Martian",
          author: "Andy Weir",
          cover_url: "https://covers.openlibrary.org/b/isbn/9780553418026-L.jpg",
        },
      },
    ],
  },
  {
    id: 101,
    user_id: "preview-user-1",
    total: 14.99,
    status: "completed",
    created_at: "2026-11-20T15:30:00Z",
    order_items: [
      {
        id: 101,
        order_id: 101,
        book_id: 1,
        quantity: 1,
        unit_price: 14.99,
        books: {
          id: 1,
          title: "The Hobbit",
          author: "J.R.R. Tolkien",
          cover_url: "https://covers.openlibrary.org/b/isbn/9780547928227-L.jpg",
        },
      },
    ],
  },
];

/* ===================== Page Metadata & Helpers ===================== */

export const metadata: Metadata = {
  title: "Account",
};

function formatDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return parsed.toLocaleDateString("en-CA", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/* ===================== Loading Fallback ===================== */

function AccountLoading() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <p className="text-sm text-slate-500">Loading your account...</p>
    </div>
  );
}

/* ===================== Async Server Loader ===================== */

async function AccountContent() {
  let signedInProfile = null;
  try {
    signedInProfile = await getCurrentProfile();
  } catch {
    signedInProfile = null;
  }

  if (!signedInProfile && !PREVIEW_WHEN_SIGNED_OUT) {
    return (
      <SignInPrompt
        title="Sign in to view your account"
        message="Sign in to manage your profile, see recently viewed books, and review your order history."
      />
    );
  }

  const isPreview = !signedInProfile;
  const profile = signedInProfile ?? PREVIEW_PROFILE;

  const [orders, recentlyViewed] = isPreview
    ? [PREVIEW_ORDERS, PREVIEW_RECENTLY_VIEWED]
    : await Promise.all([getOrdersForUser(), getRecentlyViewed(10)]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {isPreview && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-sm text-blue-900">
          <span>
            Preview mode: showing sample account data while signed out &mdash; switch{" "}
            <code className="font-mono text-xs bg-blue-100 px-1 py-0.5 rounded">
              PREVIEW_WHEN_SIGNED_OUT
            </code>{" "}
            to <code className="font-mono text-xs bg-blue-100 px-1 py-0.5 rounded">false</code>{" "}
            once Sign In is ready.
          </span>
          <Link
            href="/login"
            className="text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 px-3 py-1.5 rounded transition self-start sm:self-auto"
          >
            Sign In
          </Link>
        </div>
      )}

      {/* Page Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Account</h1>
        <p className="text-sm text-slate-600 mt-1">
          Manage your profile, revisit recently viewed titles, and view your order history.
        </p>
      </div>

      {/* 1. Profile Details */}
      <ProfileNameForm profile={profile} isPreview={isPreview} />

      {/* 2. Recently Viewed Books */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Recently Viewed</h2>
            <p className="text-xs text-slate-500">
              Books you recently opened in the store.
            </p>
          </div>
          <Link
            href="/"
            className="text-xs font-semibold text-blue-600 hover:underline"
          >
            Browse Store &rarr;
          </Link>
        </div>

        {recentlyViewed.length === 0 ? (
          <div className="bg-white rounded-lg border border-slate-200 p-8 text-center text-sm text-slate-500">
            No recently viewed books yet. Open any book from Browse to see it here.
          </div>
        ) : (
          <div className="flex gap-4 overflow-x-auto pb-3 snap-x snap-mandatory">
            {recentlyViewed.map(({ book }) => (
              <div
                key={book.id}
                className="w-52 sm:w-56 shrink-0 snap-start"
              >
                <BookCard book={book} />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. Order History */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Order History</h2>
          <p className="text-xs text-slate-500">
            Past orders placed with your BookByte account.
          </p>
        </div>

        {orders.length === 0 ? (
          <div className="bg-white rounded-lg border border-slate-200 p-8 text-center space-y-3">
            <p className="text-sm text-slate-500">
              You haven&apos;t placed any orders yet.
            </p>
            <Link
              href="/"
              className="inline-block text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded transition"
            >
              Start Shopping
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <article
                key={order.id}
                className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden"
              >
                {/* Order Summary Bar */}
                <div className="bg-slate-50 border-b border-slate-200 px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-sm">
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="font-bold text-slate-900">
                      Order #{order.id}
                    </span>
                    <span className="text-xs text-slate-500">
                      {formatDate(order.created_at)}
                    </span>
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full capitalize ${
                        order.status === "completed"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="font-bold text-slate-900">
                      ${order.total.toFixed(2)}
                    </span>
                    {!isPreview && (
                      <Link
                        href={`/orders/${order.id}`}
                        className="text-xs font-semibold text-blue-600 hover:underline"
                      >
                        View Receipt &rarr;
                      </Link>
                    )}
                  </div>
                </div>

                {/* Order Line Items */}
                <ul className="divide-y divide-slate-100 px-5">
                  {order.order_items.map((item) => {
                    const title = item.books?.title ?? `Book #${item.book_id}`;
                    const author = item.books?.author ?? "Unknown author";
                    const coverUrl = item.books?.cover_url ?? null;

                    return (
                      <li
                        key={item.id}
                        className="py-3 flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Link href={`/books/${item.book_id}`} className="shrink-0">
                            <BookCover
                              src={coverUrl}
                              alt={title}
                              sizes="40px"
                              compact
                              className="h-14 w-10 rounded border border-slate-200"
                            />
                          </Link>

                          <div className="min-w-0">
                            <Link
                              href={`/books/${item.book_id}`}
                              className="block text-sm font-semibold text-slate-900 truncate hover:text-blue-600 transition"
                            >
                              {title}
                            </Link>
                            <p className="text-xs text-slate-600 truncate">
                              {author}
                            </p>
                            <p className="text-xs text-slate-500">
                              Qty {item.quantity} &times; ${item.unit_price.toFixed(2)}
                            </p>
                          </div>
                        </div>

                        <span className="text-sm font-bold text-slate-900 shrink-0">
                          ${(item.quantity * item.unit_price).toFixed(2)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

/* ===================== Account Page ===================== */

export default function AccountPage() {
  return (
    <Suspense fallback={<AccountLoading />}>
      <AccountContent />
    </Suspense>
  );
}
