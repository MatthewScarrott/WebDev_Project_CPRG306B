"use client";
/**
 * File:        context/CartContext.tsx
 * Author:      Ryan Dezall
 * Date:        2026-12-01
 * Project:     BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: Client-side shopping cart state persisted to localStorage using
 * useSyncExternalStore so SSR hydration and cross-component updates stay in sync.
 * Input: CartBook items and quantity updates from BookCard, BookDetail, and Cart pages.
 * Processing: validates and clamps quantities against available book stock, persists
 * changes to localStorage ("bookbyte_cart"), and notifies subscribed components.
 * Output: CartProvider component and useCart() hook exposing cart items and actions.
 */

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

/* ===================== Types & External Store ===================== */

export interface CartBook {
  id: number;
  title: string;
  author: string;
  genre: string;
  cover_url: string | null;
  price: number;
  stock: number;
}

export interface CartItem {
  book: CartBook;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  addItem: (book: CartBook, quantity?: number) => void;
  updateQuantity: (bookId: number, quantity: number) => void;
  removeItem: (bookId: number) => void;
  clearCart: () => void;
  getItemQuantity: (bookId: number) => number;
}

const CART_STORAGE_KEY = "bookbyte_cart";
const EMPTY_CART: CartItem[] = [];

const listeners = new Set<() => void>();
let cachedItems: CartItem[] = EMPTY_CART;
let hasLoadedStorage = false;

function isValidCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<CartItem>;
  return (
    Boolean(item.book) &&
    typeof item.book?.id === "number" &&
    typeof item.book?.title === "string" &&
    typeof item.book?.price === "number" &&
    typeof item.book?.stock === "number" &&
    typeof item.quantity === "number" &&
    item.quantity > 0
  );
}

function readStorage(): CartItem[] {
  if (typeof window === "undefined") return EMPTY_CART;
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return EMPTY_CART;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return EMPTY_CART;
    return parsed.filter(isValidCartItem);
  } catch {
    return EMPTY_CART;
  }
}

function emitChange() {
  listeners.forEach((listener) => listener());
}

function writeCart(nextItems: CartItem[]) {
  cachedItems = nextItems;
  hasLoadedStorage = true;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(nextItems));
    } catch {
      // Ignore storage quota errors
    }
  }
  emitChange();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window === "undefined") {
    return () => listeners.delete(listener);
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === CART_STORAGE_KEY) {
      cachedItems = readStorage();
      hasLoadedStorage = true;
      emitChange();
    }
  };

  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

function getSnapshot(): CartItem[] {
  if (!hasLoadedStorage && typeof window !== "undefined") {
    cachedItems = readStorage();
    hasLoadedStorage = true;
  }
  return cachedItems;
}

function getServerSnapshot(): CartItem[] {
  return EMPTY_CART;
}

/* ===================== Context & Provider ===================== */

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const addItem = useCallback((book: CartBook, quantity = 1) => {
    const stock = Number(book.stock);
    const price = Number(book.price);
    const id = Number(book.id);
    if (!Number.isFinite(stock) || stock <= 0 || quantity <= 0) return;

    const normalizedBook: CartBook = {
      ...book,
      id,
      price: Number.isFinite(price) ? price : 0,
      stock,
    };

    const current = getSnapshot();
    const index = current.findIndex((item) => item.book.id === id);

    if (index === -1) {
      const clamped = Math.min(Math.floor(quantity), stock);
      if (clamped <= 0) return;
      writeCart([...current, { book: normalizedBook, quantity: clamped }]);
      return;
    }

    const updated = current.map((item, i) => {
      if (i !== index) return item;
      const nextQty = Math.min(item.quantity + Math.floor(quantity), stock);
      return { book: normalizedBook, quantity: nextQty };
    });
    writeCart(updated);
  }, []);

  const updateQuantity = useCallback((bookId: number, quantity: number) => {
    const current = getSnapshot();
    if (quantity <= 0) {
      writeCart(current.filter((item) => item.book.id !== bookId));
      return;
    }

    const updated = current.map((item) => {
      if (item.book.id !== bookId) return item;
      const maxStock = Math.max(1, item.book.stock);
      return { ...item, quantity: Math.min(Math.floor(quantity), maxStock) };
    });
    writeCart(updated);
  }, []);

  const removeItem = useCallback((bookId: number) => {
    const current = getSnapshot();
    writeCart(current.filter((item) => item.book.id !== bookId));
  }, []);

  const clearCart = useCallback(() => {
    writeCart(EMPTY_CART);
  }, []);

  const getItemQuantity = useCallback(
    (bookId: number) => items.find((item) => item.book.id === bookId)?.quantity ?? 0,
    [items]
  );

  const value = useMemo<CartContextValue>(() => {
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce(
      (sum, item) => sum + item.book.price * item.quantity,
      0
    );
    return {
      items,
      itemCount,
      subtotal,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      getItemQuantity,
    };
  }, [items, addItem, updateQuantity, removeItem, clearCart, getItemQuantity]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider.");
  }
  return ctx;
}
