"use client";
/**
 * File:        components/BookGridPage.tsx
 * Author:      Ryan Dezall
 * Date:        2026-12-01
 * Project:     BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: Reusable page layout component shared by Browse, Library, and Dashboard.
 * Input: page title/subtitle, books list, optional genres, optional topSection (e.g.
 * Dashboard stats), and optional pagination/filter callbacks.
 * Processing: debounces search input by 300 ms, filters books by search query and genre
 * (or delegates filtering to the parent via URL params), and renders a responsive BookCard grid.
 * Output: responsive page header, search/filter bar, grid of BookCards, and pagination.
 */

import { useEffect, useMemo, useState } from "react";
import BookCard, { type BookCardItem } from "@/components/BookCard";

/* ===================== Types ===================== */

interface BookGridPageProps {
  title: string;
  subtitle?: string;
  books: BookCardItem[];
  genres?: string[];
  topSection?: React.ReactNode;
  showSearch?: boolean;
  showGenreFilter?: boolean;
  emptyMessage?: string;
  // Optional server-driven props (for Browse pagination / server search)
  initialQuery?: string;
  initialGenre?: string;
  page?: number;
  total?: number;
  pageSize?: number;
  onFiltersChange?: (next: { q: string; genre: string; page: number }) => void;
}

/* ===================== BookGridPage Component ===================== */

export default function BookGridPage({
  title,
  subtitle,
  books,
  genres,
  topSection,
  showSearch = true,
  showGenreFilter = true,
  emptyMessage = "No books found.",
  initialQuery = "",
  initialGenre = "",
  page = 1,
  total,
  pageSize = 12,
  onFiltersChange,
}: BookGridPageProps) {
  const [searchInput, setSearchInput] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [selectedGenre, setSelectedGenre] = useState(initialGenre);

  // Wait 300 ms after typing stops before searching
  useEffect(() => {
    const timer = setTimeout(() => {
      const trimmed = searchInput.trim();
      setDebouncedQuery(trimmed);
      if (onFiltersChange && trimmed !== initialQuery.trim()) {
        onFiltersChange({ q: trimmed, genre: selectedGenre, page: 1 });
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput, initialQuery, selectedGenre, onFiltersChange]);

  // Use provided genres (from getGenres) or derive them from the books list
  const genreOptions = useMemo(
    () => genres ?? Array.from(new Set(books.map((b) => b.genre))).sort(),
    [genres, books]
  );

  // Client-side filter when not using server-driven onFiltersChange
  const displayedBooks = useMemo(() => {
    if (onFiltersChange) return books;
    const q = debouncedQuery.toLowerCase();
    return books.filter((book) => {
      const matchesGenre = !selectedGenre || book.genre === selectedGenre;
      const matchesQuery =
        !q ||
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        book.genre.toLowerCase().includes(q);
      return matchesGenre && matchesQuery;
    });
  }, [books, debouncedQuery, selectedGenre, onFiltersChange]);

  const resultCount = total ?? displayedBooks.length;
  const totalPages = Math.max(1, Math.ceil(resultCount / pageSize));

  function handleGenreClick(genre: string) {
    const nextGenre = genre === selectedGenre ? "" : genre;
    setSelectedGenre(nextGenre);
    if (onFiltersChange) {
      onFiltersChange({ q: searchInput.trim(), genre: nextGenre, page: 1 });
    }
  }

  function handleReset() {
    setSearchInput("");
    setDebouncedQuery("");
    setSelectedGenre("");
    if (onFiltersChange) {
      onFiltersChange({ q: "", genre: "", page: 1 });
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">{title}</h1>
        {subtitle && <p className="text-sm text-slate-600 mt-1">{subtitle}</p>}
      </div>

      {/* Optional Top Section (e.g. Dashboard stats) */}
      {topSection}

      {/* Search & Genre Filter Bar */}
      {(showSearch || showGenreFilter) && (
        <div className="bg-white rounded-lg border border-slate-200 p-4 space-y-3 shadow-sm">
          {showSearch && (
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <input
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by title, author, or genre..."
                className="flex-1 rounded border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-blue-500"
              />
              <span className="text-xs text-slate-500 shrink-0">
                {resultCount} {resultCount === 1 ? "book" : "books"}
              </span>
            </div>
          )}

          {showGenreFilter && genreOptions.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleGenreClick("")}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
                  !selectedGenre
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                All Genres
              </button>
              {genreOptions.map((genre) => (
                <button
                  key={genre}
                  type="button"
                  onClick={() => handleGenreClick(genre)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
                    selectedGenre === genre
                      ? "bg-blue-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {genre}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Book Grid or Empty State */}
      {displayedBooks.length === 0 ? (
        <div className="bg-white rounded-lg border border-slate-200 p-10 text-center space-y-3">
          <p className="text-slate-600 text-sm">{emptyMessage}</p>
          {(searchInput || selectedGenre) && (
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded transition"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {displayedBooks.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}

      {/* Optional Pagination (used on Browse) */}
      {onFiltersChange && totalPages > 1 && (
        <div className="flex items-center justify-between bg-white rounded-lg border border-slate-200 px-4 py-3 text-sm">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() =>
              onFiltersChange({ q: searchInput.trim(), genre: selectedGenre, page: page - 1 })
            }
            className="px-3 py-1.5 rounded border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
          >
            &larr; Previous
          </button>
          <span className="text-xs font-medium text-slate-600">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() =>
              onFiltersChange({ q: searchInput.trim(), genre: selectedGenre, page: page + 1 })
            }
            className="px-3 py-1.5 rounded border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
          >
            Next &rarr;
          </button>
        </div>
      )}
    </div>
  );
}