/*
 * File: app/api/admin/orders/route.ts
 * Author: Mary Ann Coloma
 * Date: December 3, 2026
 * Project: BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 * Description: This admin-only API route returns every order placed in
 * BookByte, for the admin All Orders page.
 * Inputs: A GET request and the signed-in user's session.
 * Processing: It checks that the user is an admin, then calls getAllOrders(),
 * which includes each order's items plus the customer's name and email.
 * Outputs: { orders } with status 200, or { error } with 401 (not signed in),
 * 403 (not an admin) or 500.
 */

import { NextResponse } from "next/server";
import { getAllOrders } from "@/lib/data";
import { errorResponse, requireAdmin } from "@/lib/api";

// ---------- GET /api/admin/orders: all orders (admin) ----------

export async function GET() {
  try {
    await requireAdmin();
    const orders = await getAllOrders();
    return NextResponse.json({ orders });
  } catch (err) {
    return errorResponse(err);
  }
}
