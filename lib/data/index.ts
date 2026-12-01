/*
 * File:        lib/data/index.ts
 * Author:      Matthew
 * Date:        December 1, 2026
 * Project:     BookByte (Team Byte-Sized) - CPRG 306 Phase 2
 *
 * Description:
 * The single entry point to the data layer, so everyone imports from "@/lib/data".
 * Input: nothing; it only re-exports.
 * Processing: it gathers the functions from books, orders, library and profiles, plus the shared types.
 * Output: every data function and type. These run on the server only (API routes,
 * Server Components, Server Actions); Client Components should call the API routes instead.
 * Only these files talk to the database tables, which keeps all database work in one place.
 */

export * from "./types";
export * from "./books";
export * from "./orders";
export * from "./library";
export * from "./profiles";
