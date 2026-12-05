/*
 * File: components/admin/BookForm.tsx
 * Author: Mary Ann Coloma
 * Date: December 4, 2026
 * Project: BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: This reusable form lets an admin add a new book or edit an
 * existing one on the Manage Books page, including uploading a cover image.
 * Inputs: An optional book to edit (empty for a new book), the values the
 * admin types into each field, and an optional image file for the cover.
 * Processing: It keeps every field in React state, uploads a chosen cover to
 * POST /api/books/cover and stores the returned URL, checks the required
 * fields, then sends the book to POST /api/books (new) or PUT /api/books/[id]
 * (edit) using fetch with async/await.
 * Outputs: On success it calls onSaved with the saved book so the page can
 * refresh its list. On failure it shows the API's error message above the
 * form. Cancel calls onCancel without saving.
 */

"use client";

import { useState } from "react";
import type { Book } from "@/lib/data/types";

// ---------- Props and constants ----------

type BookFormProps = {
  book: Book | null;
  onSaved: (book: Book) => void;
  onCancel: () => void;
};

const GENRES = [
  "Classics",
  "Fantasy",
  "Horror",
  "Mystery & Thriller",
  "Non-Fiction",
  "Romance",
  "Science Fiction",
  "Young Adult",
];

const inputClass =
  "w-full rounded border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none";
const labelClass = "mb-1 block text-xs font-semibold text-slate-700";

// ---------- Component ----------

export default function BookForm({ book, onSaved, onCancel }: BookFormProps) {
  const isEditing = book !== null;

  // Form fields (kept as text so inputs can be empty while typing)
  const [title, setTitle] = useState(book?.title ?? "");
  const [author, setAuthor] = useState(book?.author ?? "");
  const [genre, setGenre] = useState(book?.genre ?? "");
  const [price, setPrice] = useState(book ? String(book.price) : "");
  const [stock, setStock] = useState(book ? String(book.stock) : "0");
  const [description, setDescription] = useState(book?.description ?? "");
  const [isbn, setIsbn] = useState(book?.isbn ?? "");
  const [pageCount, setPageCount] = useState(
    book?.page_count ? String(book.page_count) : "",
  );
  const [publishedDate, setPublishedDate] = useState(
    book?.published_date ?? "",
  );
  const [coverUrl, setCoverUrl] = useState(book?.cover_url ?? "");

  const [errorMessage, setErrorMessage] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // ---------- Cover upload ----------

  async function handleCoverChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setErrorMessage("");
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await fetch("/api/books/cover", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error ?? "Could not upload the cover.");
      setCoverUrl(data.url);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not upload the cover.",
      );
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  }

  // ---------- Save ----------

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    // Input checks before sending
    if (!title.trim() || !author.trim() || !genre.trim() || price === "") {
      setErrorMessage("Title, author, genre and price are required.");
      return;
    }

    const payload = {
      title: title.trim(),
      author: author.trim(),
      genre: genre.trim(),
      price: Number(price),
      stock: Number(stock || 0),
      description: description.trim() || null,
      isbn: isbn.trim() || null,
      page_count: pageCount ? Number(pageCount) : null,
      published_date: publishedDate || null,
      cover_url: coverUrl.trim() || null,
    };

    setIsSaving(true);
    try {
      const response = await fetch(
        isEditing ? `/api/books/${book.id}` : "/api/books",
        {
          method: isEditing ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error ?? "Could not save the book.");
      onSaved(data.book);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not save the book.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  // ---------- Layout ----------

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
    >
      <h2 className="text-xl font-semibold text-slate-900">
        {isEditing ? `Edit "${book.title}"` : "Add a book"}
      </h2>

      {errorMessage && (
        <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-700">
          {errorMessage}
        </p>
      )}

      {/* Main details */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="title" className={labelClass}>
            Title *
          </label>
          <input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={inputClass}
            required
          />
        </div>
        <div>
          <label htmlFor="author" className={labelClass}>
            Author *
          </label>
          <input
            id="author"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            className={inputClass}
            required
          />
        </div>
        <div>
          <label htmlFor="genre" className={labelClass}>
            Genre *
          </label>
          <input
            id="genre"
            list="genre-options"
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            className={inputClass}
            required
          />
          <datalist id="genre-options">
            {GENRES.map((option) => (
              <option key={option} value={option} />
            ))}
          </datalist>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="price" className={labelClass}>
              Price ($) *
            </label>
            <input
              id="price"
              type="number"
              min="0"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className={inputClass}
              required
            />
          </div>
          <div>
            <label htmlFor="stock" className={labelClass}>
              Stock
            </label>
            <input
              id="stock"
              type="number"
              min="0"
              step="1"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="description" className={labelClass}>
          Description
        </label>
        <textarea
          id="description"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className={inputClass}
        />
      </div>

      {/* Extra details */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="isbn" className={labelClass}>
            ISBN
          </label>
          <input
            id="isbn"
            value={isbn}
            onChange={(e) => setIsbn(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="pageCount" className={labelClass}>
            Page count
          </label>
          <input
            id="pageCount"
            type="number"
            min="1"
            step="1"
            value={pageCount}
            onChange={(e) => setPageCount(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="publishedDate" className={labelClass}>
            Published date
          </label>
          <input
            id="publishedDate"
            type="date"
            value={publishedDate}
            onChange={(e) => setPublishedDate(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      {/* Cover image */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        {coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={coverUrl}
            alt="Cover preview"
            className="h-32 w-24 rounded border border-slate-200 object-cover"
          />
        ) : (
          <div className="flex h-32 w-24 items-center justify-center rounded border border-dashed border-slate-300 text-xs text-slate-400">
            No cover
          </div>
        )}
        <div className="flex-1 space-y-2">
          <div>
            <label htmlFor="coverFile" className={labelClass}>
              Upload cover (jpg, png or webp, max 2 MB)
            </label>
            <input
              id="coverFile"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleCoverChange}
              disabled={isUploading}
              className="text-sm text-slate-700"
            />
            {isUploading && (
              <p className="mt-1 text-xs text-slate-500">Uploading...</p>
            )}
          </div>
          <div>
            <label htmlFor="coverUrl" className={labelClass}>
              Or paste a cover URL
            </label>
            <input
              id="coverUrl"
              value={coverUrl}
              onChange={(e) => setCoverUrl(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="rounded bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-200"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSaving || isUploading}
          className="rounded bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
        >
          {isSaving ? "Saving..." : isEditing ? "Save changes" : "Add book"}
        </button>
      </div>
    </form>
  );
}
