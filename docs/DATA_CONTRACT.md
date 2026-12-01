# BookByte Data Contract

**Owner:** Matthew · **Last updated:** December 1, 2026

This is everything Mary and Ryan need to build against the database. If you need a field or function that isn't here, message Matthew and he'll add it, so all database work stays in one place.

## The one rule

**Only files in `lib/data/` talk to the database.** Everything else imports from `@/lib/data`:

```ts
import { getBooks, placeOrder, DataError } from "@/lib/data";
```

* No `supabase.from(...)`, `.rpc(...)` or `.storage` calls outside `lib/data/`.
* **Mary:** sign-in calls (`supabase.auth.signUp`, `signInWithPassword`, `signOut`) are yours. Use `createClient` from `@/lib/supabase/client` (browser) or `@/lib/supabase/server` (server and `proxy.ts`).
* `lib/data/` functions only run on the server, in API routes, Server Components or Server Actions. Client Components (anything with `"use client"`) call Mary's API routes with `fetch` instead.

## Getting set up

1. Pull the latest `main`. The Supabase packages are already in the project. If you get a "module not found" error, run `npm install` once.
2. Copy the key values that Matthew sent you to `.env.local`. `.env.local` is never committed.
3. Run `npm run dev`.

Test accounts:

* **Regular user:** sign up with your own email.
* **Admin:** sign in with the shared admin test email and password Matthew gave you.

## Tables (field names are exact)

**`books`**: anyone can read; only admins can add, edit or delete.

| Field | Type | Notes |
|---|---|---|
| `id` | number | |
| `title`, `author`, `genre` | string | required |
| `description` | string \| null | |
| `price` | number | dollars, e.g. `14.99` |
| `stock` | number | 0 or more |
| `cover_url` | string \| null | full image URL; show a placeholder when it's null |
| `isbn` | string \| null | unique |
| `page_count` | number \| null | |
| `published_date` | string \| null | `"YYYY-MM-DD"` |
| `created_at` | string | ISO date |

Genres in the sample data: Classics, Fantasy, Horror, Mystery & Thriller, Non-Fiction, Romance, Science Fiction, Young Adult.

**`profiles`**: one per user, created automatically at sign-up.
Fields: `id` (same as the Supabase Auth user id), `email`, `full_name`, `role` (`"user"` or `"admin"`), `created_at`.
Users can only change their own `full_name`. Roles are only changed by Matthew in Supabase; the shared admin test account already has the `"admin"` role.

**`orders`**: fields `id`, `user_id`, `total`, `status` (`"completed"` or `"cancelled"`), `created_at`. Orders can only be created through `placeOrder()`.

**`order_items`**: fields `id`, `order_id`, `book_id`, `quantity`, `unit_price` (the price when the book was bought).

**`recently_viewed`**: fields `user_id`, `book_id`, `viewed_at`. There's one row per user and book; opening the book again updates the time.

**`user_library`** (a view, not a table): every book a user has bought, listed once. Fields: `book_id`, `title`, `author`, `genre`, `cover_url`, `copies`, `first_purchased_at`.

All of these are also TypeScript types in `lib/data/types.ts` (`Book`, `Profile`, `Order`, `OrderWithItems`, `AdminOrder`, `LibraryBook`, `LibraryStats`, `RecentlyViewedBook`, `CartItemInput`).

## Functions

All functions are `async`. "Signed in" means the function throws a 401 when nobody is signed in.

### Books (`lib/data/books.ts`)

| Function | Input | Returns | Who | Used for |
|---|---|---|---|---|
| `getBooks(params)` | `{ q?, genre?, page?, pageSize? }` | `{ books: Book[], total, page, pageSize }` | anyone | browse, search, genre filter |
| `getBookById(id)` | `number` | `Book \| null` | anyone | book detail page |
| `getAllBookIds()` | none | `number[]` | anyone | `generateStaticParams()` for pre-built book pages |
| `getGenres()` | none | `string[]` | anyone | genre filter options |
| `createBook(input)` | `BookInput` | `Book` | admin | Manage Books: add |
| `updateBook(id, changes)` | `number, Partial<BookInput>` | `Book` | admin | Manage Books: edit (PUT) |
| `updateStock(id, stock)` | `number, number` | `Book` | admin | stock change (PATCH) |
| `deleteBook(id)` | `number` | nothing | admin | Manage Books: delete |
| `uploadCover(file)` | `File` (jpg/png/webp, 2 MB max) | `string` (public URL) | admin | cover upload; save the URL as `cover_url` |

`q` searches title, author and genre (partial, case-insensitive). `pageSize` defaults to 20 (max 50).

### Orders (`lib/data/orders.ts`)

| Function | Input | Returns | Who | Used for |
|---|---|---|---|---|
| `placeOrder(items)` | `[{ book_id, quantity }]` | `number` (new order id) | signed in | checkout |
| `getOrdersForUser()` | none | `OrderWithItems[]` (newest first) | signed in | account page: order history |
| `getOrderById(id)` | `number` | `OrderWithItems \| null` | signed in (own), admin (any) | order confirmation |
| `getAllOrders()` | none | `AdminOrder[]` (includes customer name and email) | admin | admin All Orders page |

`placeOrder` takes the prices and total from the database, never from the browser. It checks and lowers stock in one step, so two people can't buy the last copy. Send only `book_id` and `quantity`.

### Library, dashboard and recently viewed (`lib/data/library.ts`)

| Function | Input | Returns | Who | Used for |
|---|---|---|---|---|
| `getLibrary()` | none | `LibraryBook[]` | signed in | personal library page |
| `getLibraryStats()` | none | `{ total_books, by_genre: [{ genre, count }] }` | signed in | dashboard |
| `addRecentlyViewed(bookId)` | `number` | nothing | signed in | when a signed-in user opens a book. The book page is pre-built, so it can't see who is signed in; a small client component on it should call Mary's `POST /api/recently-viewed`, which calls this. |
| `getRecentlyViewed(limit?)` | `number` (default 10) | `[{ viewed_at, book: Book }]` | signed in | account page |

### Profiles and roles (`lib/data/profiles.ts`)

| Function | Input | Returns | Who | Used for |
|---|---|---|---|---|
| `getCurrentProfile()` | none | `Profile \| null` | anyone (null if signed out) | navbar name, account page |
| `getUserRole()` | none | `"user" \| "admin" \| null` | anyone | admin checks on pages and API routes, showing admin links |
| `updateProfileName(name)` | `string` | `Profile` | signed in | account page |

## Errors

Every function throws a `DataError`. It has a `message` that's safe to show users and a `status` to send back from the API:

| `status` | Meaning |
|---|---|
| 400 | Bad input (empty cart, negative price, wrong file type) |
| 401 | Not signed in |
| 403 | Not allowed (not an admin) |
| 404 | Not found |
| 409 | Conflict: not enough stock, duplicate ISBN, or deleting a book that has been ordered (set its stock to 0 instead) |
| 500 | Unexpected; details are logged on the server |

**Mary, the API route pattern:**

```ts
// app/api/orders/route.ts
import { NextResponse } from "next/server";
import { placeOrder, DataError } from "@/lib/data";

export async function POST(request: Request) {
  try {
    const { items } = await request.json();
    const orderId = await placeOrder(items);
    return NextResponse.json({ orderId }, { status: 201 });
  } catch (err) {
    const status = err instanceof DataError ? err.status : 500;
    const message = err instanceof DataError ? err.message : "Something went wrong.";
    return NextResponse.json({ error: message }, { status });
  }
}
```

For admin routes, check `await getUserRole() === "admin"` first and return a 403 if not. The database blocks non-admins anyway, but checking first gives a clear message.

**Mary, sign-up:** pass the name so the profile gets it:

```ts
await supabase.auth.signUp({ email, password, options: { data: { full_name } } });
```

**Ryan, using functions in a Server Component:**

```tsx
// app/books/[id]/page.tsx
import { getBookById, getAllBookIds } from "@/lib/data";

export async function generateStaticParams() {
  return (await getAllBookIds()).map((id) => ({ id: String(id) }));
}

export default async function BookPage({ params }: { params: Promise<{ id: string }> }) {
  const book = await getBookById(Number((await params).id));
  // ...
}
```

`next.config.ts` already allows cover images from Open Library and Supabase Storage in `next/image`.

## Made-up data for building before the API is ready (Ryan)

```ts
const sampleBook: Book = {
  id: 1, title: "The Hobbit", author: "J.R.R. Tolkien", genre: "Fantasy",
  description: "A home-loving hobbit is swept into a quest...", price: 14.99, stock: 25,
  cover_url: "https://covers.openlibrary.org/b/isbn/9780547928227-L.jpg",
  isbn: "9780547928227", page_count: 300, published_date: "1937-09-21",
  created_at: "2026-12-01T00:00:00Z",
};

const sampleStats: LibraryStats = {
  total_books: 5,
  by_genre: [{ genre: "Fantasy", count: 3 }, { genre: "Science Fiction", count: 2 }],
};
```