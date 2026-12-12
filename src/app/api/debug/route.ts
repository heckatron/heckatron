import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import pool from "@/lib/pool";
import { clerkClient } from "@clerk/nextjs/server";

export const dynamic = "force-dynamic";

/** GET /api/debug — auth-gated diagnostic: DB tables + Clerk API check */
export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Not signed in" }, { status: 401 });
    }

    const results: Record<string, unknown> = { clerkUserId: userId };

    // 1. Raw DB connection
    try {
      await pool.query("SELECT 1");
      results.db = "connected";
    } catch (e) {
      results.db = `FAILED: ${e instanceof Error ? e.message : String(e)}`;
    }

    // 2. Check User table + clerkId column
    try {
      const { rows } = await pool.query<{ column_name: string }>(
        `SELECT column_name FROM information_schema.columns
         WHERE table_name = 'User' AND table_schema = 'public'`
      );
      results.userTableColumns = rows.map((r) => r.column_name);
    } catch (e) {
      results.userTableColumns = `FAILED: ${e instanceof Error ? e.message : String(e)}`;
    }

    // 3. Check trip tables exist
    try {
      const { rows } = await pool.query<{ table_name: string }>(
        `SELECT table_name FROM information_schema.tables
         WHERE table_schema = 'public' ORDER BY table_name`
      );
      results.tables = rows.map((r) => r.table_name);
    } catch (e) {
      results.tables = `FAILED: ${e instanceof Error ? e.message : String(e)}`;
    }

    // 4. Clerk backend API — look up current user
    try {
      const client = await clerkClient();
      const user = await client.users.getUser(userId);
      results.clerkApi = "ok";
      results.clerkEmail = user.emailAddresses[0]?.emailAddress ?? "(none)";
    } catch (e) {
      results.clerkApi = `FAILED: ${e instanceof Error ? e.message : String(e)}`;
    }

    // 5. User in DB
    try {
      const { rows } = await pool.query(
        `SELECT id, email, "clerkId" FROM "User" WHERE "clerkId" = $1`,
        [userId]
      );
      results.dbUser = rows[0] ?? "not found (will be created on first trips visit)";
    } catch (e) {
      results.dbUser = `FAILED: ${e instanceof Error ? e.message : String(e)}`;
    }

    return NextResponse.json(results, { status: 200 });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : String(e) },
      { status: 500 }
    );
  }
}
