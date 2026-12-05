/*
 * File: app/admin/books/page.tsx
 * Author: Mary Ann Coloma
 * Date: December 4, 2026
 * Project: BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: This admin-only page lets administrators manage the BookByte
 * catalogue: search books, add new ones, edit details, change stock and
 * delete books. Access is checked by app/admin/layout.tsx.
 * Inputs: The admin's search text, page changes, stock values typed into the
 * table, and clicks on the Add, Edit, Save stock and Delete buttons.
 * Processing: It loads books from GET /api/books with React hooks (useState,
 * useEffect, useCallback). Stock changes are sent to PATCH /api/books/[id]
 * and deletions to DELETE /api/books/[id]. Adding and editing use the shared
 * BookForm component (POST and PUT). Every request is asynchronous.
 * Outputs: A responsive table of books with action buttons, a form for adding
 * or editing, and success or error messages. If a book has already been
 * ordered, the API refuses to delete it and the page explains to set its
 * stock to 0 instead.
 */

"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import BookForm from "@/components/admin/BookForm";
import type { Book } from "@/lib/data/types";

const PAGE_SIZE = 20;

export default function ManageBooksPage() {
  // ---------- State ----------
  const [books, setBooks] = useState<Book[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [stockDrafts, setStockDrafts] = useState<Record<number, string>>({});
  const [busyBookId, setBusyBookId] = useState<number | null>(null);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  // ---------- Load books ----------

  const loadBooks = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage("");
    try {
      const params = new URLSearchParams({
        page: String(page),
        pageSize: String(PAGE_SIZE),
      });
      if (searchQuery) params.set("q", searchQuery);

      const response = await fetch(`/api/books?${params.toString()}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not load books.");

      setBooks(data.books);
      setTotal(data.total);
      setStockDrafts({});
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not load books.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [page, searchQuery]);

  useEffect(() => {
    loadBooks();
  }, [loadBooks]);

  // ---------- Search ----------

  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearchQuery(searchInput.trim());
  }

  // ---------- Add and edit ----------

  function openAddForm() {
    setEditingBook(null);
    setIsFormOpen(true);
    setSuccessMessage("");
  }

  function openEditForm(book: Book) {
    setEditingBook(book);
    setIsFormOpen(true);
    setSuccessMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleSaved(book: Book) {
    setSuccessMessage(
      editingBook
        ? `Saved changes to "${book.title}".`
        : `Added "${book.title}".`,
    );
    setIsFormOpen(false);
    setEditingBook(null);
    loadBooks();
  }

  // ---------- Change stock (PATCH) ----------

  async function handleSaveStock(book: Book) {
    const draft = stockDrafts[book.id];
    const stock = Number(draft);
    if (
      draft === undefined ||
      draft === "" ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      setErrorMessage("Stock must be a whole number of 0 or more.");
      return;
    }

    setBusyBookId(book.id);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      const response = await fetch(`/api/books/${book.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stock }),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error ?? "Could not update the stock.");

      setSuccessMessage(`Stock for "${book.title}" is now ${data.book.stock}.`);
      await loadBooks();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not update the stock.",
      );
    } finally {
      setBusyBookId(null);
    }
  }

  // ---------- Delete (DELETE) ----------

  async function handleDelete(book: Book) {
    if (!window.confirm(`Delete "${book.title}"? This can't be undone.`))
      return;

    setBusyBookId(book.id);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      const response = await fetch(`/api/books/${book.id}`, {
        method: "DELETE",
      });
      const data = await response.json();
      if (!response.ok) {
        if (response.status === 409) {
          throw new Error(
            `"${book.title}" has already been ordered, so it can't be deleted. Set its stock to 0 instead.`,
          );
        }
        throw new Error(data.error ?? "Could not delete the book.");
      }

      setSuccessMessage(`Deleted "${book.title}".`);
      await loadBooks();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not delete the book.",
      );
    } finally {
      setBusyBookId(null);
    }
  }

  // ---------- Layout ----------

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/admin"
            className="text-xs font-semibold text-blue-600 hover:underline"
          >
            &larr; Admin
          </Link>
          <h1 className="text-3xl font-bold text-slate-900">Manage Books</h1>
          <p className="text-sm text-slate-600">
            {total} books in the catalogue
          </p>
        </div>
        {!isFormOpen && (
          <button
            type="button"
            onClick={openAddForm}
            className="rounded bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            + Add book
          </button>
        )}
      </div>

      {/* Messages */}
      {errorMessage && (
        <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-700">
          {errorMessage}
        </p>
      )}
      {successMessage && (
        <p
          role="status"
          className="rounded bg-green-50 p-3 text-sm text-green-700"
        >
          {successMessage}
        </p>
      )}

      {/* Add / edit form */}
      {isFormOpen && (
        <BookForm
          key={editingBook?.id ?? "new"}
          book={editingBook}
          onSaved={handleSaved}
          onCancel={() => {
            setIsFormOpen(false);
            setEditingBook(null);
          }}
        />
      )}

      {/* Search */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <input
          type="search"
          placeholder="Search by title, author or genre"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          className="w-full rounded border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none sm:max-w-sm"
        />
        <button
          type="submit"
          className="rounded bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-200"
        >
          Search
        </button>
      </form>

      {/* Book table */}
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-600">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Author</th>
              <th className="px-4 py-3">Genre</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {isLoading ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-slate-500"
                >
                  Loading books...
                </td>
              </tr>
            ) : books.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-slate-500"
                >
                  No books found.
                </td>
              </tr>
            ) : (
              books.map((book) => {
                const isBusy = busyBookId === book.id;
                return (
                  <tr key={book.id} className="align-middle">
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {book.title}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{book.author}</td>
                    <td className="px-4 py-3 text-slate-700">{book.genre}</td>
                    <td className="px-4 py-3 text-slate-700">
                      ${book.price.toFixed(2)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="0"
                          step="1"
                          aria-label={`Stock for ${book.title}`}
                          value={stockDrafts[book.id] ?? String(book.stock)}
                          onChange={(e) =>
                            setStockDrafts((prev) => ({
                              ...prev,
                              [book.id]: e.target.value,
                            }))
                          }
                          className="w-20 rounded border border-slate-300 px-2 py-1 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                        />
                        {stockDrafts[book.id] !== undefined &&
                          stockDrafts[book.id] !== String(book.stock) && (
                            <button
                              type="button"
                              onClick={() => handleSaveStock(book)}
                              disabled={isBusy}
                              className="rounded bg-blue-600 px-2 py-1 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
                            >
                              Save
                            </button>
                          )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditForm(book)}
                          disabled={isBusy}
                          className="rounded bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-200 disabled:opacity-60"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(book)}
                          disabled={isBusy}
                          className="rounded bg-red-50 px-3 py-1 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-60"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between text-sm text-slate-600">
        <button
          type="button"
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page <= 1 || isLoading}
          className="rounded bg-slate-100 px-3 py-1.5 font-semibold text-slate-700 transition hover:bg-slate-200 disabled:opacity-50"
        >
          Previous
        </button>
        <span>
          Page {page} of {totalPages}
        </span>
        <button
          type="button"
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          disabled={page >= totalPages || isLoading}
          className="rounded bg-slate-100 px-3 py-1.5 font-semibold text-slate-700 transition hover:bg-slate-200 disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </section>
  );
}
