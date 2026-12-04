/*
 * File: app/api/orders/[id]/route.ts
 * Author: Mary Ann Coloma
 * Date: December 3, 2026
 * Project: BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: This API route returns one BookByte order with its items, for
 * example on the order confirmation page.
 * Inputs: The order id from the URL and the signed-in user's session.
 * Processing: It turns the id into a number and checks it, then calls
 * getOrderById(). Regular users can only see their own orders, while admins
 * can see any order; the database enforces this rule.
 * Outputs: { order } with status 200, or { error } with 400 (bad id), 401
 * (not signed in), 404 (order not found or not theirs) or 500.
 */

import { NextResponse } from "next/server";
import { getOrderById, DataError } from "@/lib/data";
import { errorResponse, parseId } from "@/lib/api";

type RouteContext = { params: Promise<{ id: string }> };

// ---------- GET /api/orders/[id]: one order ----------

export async function GET(_request: Request, { params }: RouteContext) {
  try {
    const id = parseId((await params).id);
    const order = await getOrderById(id);
    if (!order) {
      throw new DataError("Order not found.", 404);
    }
    return NextResponse.json({ order });
  } catch (err) {
    return errorResponse(err);
  }
}
