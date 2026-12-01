/*
 * File:        lib/data/orders.ts
 * Author:      Matthew
 * Date:        December 1, 2026
 * Project:     BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 *
 * Description:
 * Checkout and order history.
 * Input: the cart (a list of book ids and quantities) and the signed-in user's session.
 * Processing: placeOrder() calls the database function place_order(), which checks stock,
 * locks the book rows, lowers stock and saves the order and its items in one transaction,
 * so simultaneous checkouts can never oversell a book. Prices and the total are always taken
 * from the database, never from the browser. The history functions read orders with their items;
 * Row Level Security limits regular users to their own orders and lets admins read every order.
 * Output: the new order id, or lists of orders with their items.
 */

import { createClient } from "@/lib/supabase/server";
import { requireUserId, toDataError } from "./helpers";
import {
  DataError,
  type AdminOrder,
  type CartItemInput,
  type OrderWithItems,
} from "./types";

const ORDER_WITH_ITEMS = "*, order_items(*, books(id, title, author, cover_url))";

/** Checks out the cart for the signed-in user. Returns the new order id.
 *  Throws 400 (bad cart), 401 (not signed in), 404 (book gone), 409 (not enough stock). */
export async function placeOrder(items: CartItemInput[]): Promise<number> {
  if (!Array.isArray(items) || items.length === 0) {
    throw new DataError("Your cart is empty.", 400);
  }

  const cleanItems = items.map((item) => ({
    book_id: Number(item.book_id),
    quantity: Number(item.quantity),
  }));
  if (cleanItems.some((i) => !Number.isInteger(i.book_id) || !Number.isInteger(i.quantity) || i.quantity <= 0)) {
    throw new DataError("Each cart item needs a book_id and a quantity above 0.", 400);
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("place_order", { p_items: cleanItems });
  if (error) throw toDataError(error, "Could not place your order.");
  return Number(data);
}

/** The signed-in user's orders, newest first, with their items. */
export async function getOrdersForUser(): Promise<OrderWithItems[]> {
  const supabase = await createClient();
  const userId = await requireUserId(supabase);

  const { data, error } = await supabase
    .from("orders")
    .select(ORDER_WITH_ITEMS)
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw toDataError(error, "Could not load your orders.");
  return (data ?? []) as OrderWithItems[];
}

/** One order (with items) if it belongs to the signed-in user, or any order for admins. Null if not found. */
export async function getOrderById(id: number): Promise<OrderWithItems | null> {
  const supabase = await createClient();
  await requireUserId(supabase);

  const { data, error } = await supabase.from("orders").select(ORDER_WITH_ITEMS).eq("id", id).maybeSingle();
  if (error) throw toDataError(error, "Could not load this order.");
  return data as OrderWithItems | null;
}

/** Admin only: every order, newest first, with the customer's name and email.
 *  Check the role first (getUserRole) — for a regular user RLS would just return their own orders. */
export async function getAllOrders(): Promise<AdminOrder[]> {
  const supabase = await createClient();
  await requireUserId(supabase);

  const { data, error } = await supabase
    .from("orders")
    .select(`${ORDER_WITH_ITEMS}, profiles(email, full_name)`)
    .order("created_at", { ascending: false });
  if (error) throw toDataError(error, "Could not load orders.");
  return (data ?? []) as AdminOrder[];
}
