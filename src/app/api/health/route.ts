import { NextResponse } from "next/server";
import { db } from "@/prisma/db";

export async function GET() {
  try {
    // Simple connectivity check — count users
    const count = await db.orm.public.User.count();
    return NextResponse.json({
      status: "ok",
      db: "connected",
      users: count,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        status: "error",
        db: "unreachable",
        message: err instanceof Error ? err.message : String(err),
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}
