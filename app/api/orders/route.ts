/*
 * File: app/api/orders/route.ts
 * Author: Mary Ann Coloma
 * Date: December 3, 2026
 * Project: BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: This API route handles the signed-in user's orders: viewing
 * their order history and placing a new order at checkout.
 * Inputs: GET needs no input. POST reads a JSON body { items }, where items is
 * a list of { book_id, quantity } taken from the cart.
 * Processing: GET calls getOrdersForUser(). POST checks that items is a
 * non-empty list of positive whole numbers, then calls placeOrder(), which
 * takes prices from the database and checks and lowers stock in one step so
 * two buyers can't get the last copy.
 * Outputs: GET returns { orders } (newest first) with status 200. POST returns
 * { orderId } with status 201. Errors return { error } with 400, 401, 409
 * (not enough stock) or 500.
 */

import { NextResponse } from "next/server";
import {
  getOrdersForUser,
  placeOrder,
  DataError,
  type CartItemInput,
} from "@/lib/data";
import { errorResponse, readJson } from "@/lib/api";

// ---------- GET /api/orders: order history ----------

export async function GET() {
  try {
    const orders = await getOrdersForUser();
    return NextResponse.json({ orders });
  } catch (err) {
    return errorResponse(err);
  }
}

// ---------- POST /api/orders: checkout ----------

export async function POST(request: Request) {
  try {
    const { items } = await readJson(request);

    // Input checks: a non-empty list of { book_id, quantity }
    if (!Array.isArray(items) || items.length === 0) {
      throw new DataError("Your cart is empty.", 400);
    }
    const cleanItems: CartItemInput[] = items.map((item) => {
      const bookId = item?.book_id;
      const quantity = item?.quantity;
      if (
        !Number.isInteger(bookId) ||
        bookId <= 0 ||
        !Number.isInteger(quantity) ||
        quantity <= 0
      ) {
        throw new DataError(
          "Each item needs a valid book_id and a quantity of at least 1.",
          400,
        );
      }
      // Only send book_id and quantity; prices always come from the database
      return { book_id: bookId, quantity };
    });

    const orderId = await placeOrder(cleanItems);
    return NextResponse.json({ orderId }, { status: 201 });
  } catch (err) {
    return errorResponse(err);
  }
}
