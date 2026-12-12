import pool from "./pool";
import { clerkClient } from "@clerk/nextjs/server";

/**
 * Find or create a DB User row keyed on Clerk's userId.
 * Returns { id, email } — id is our PostgreSQL integer PK.
 */
export async function getOrCreateDbUser(
  clerkUserId: string
): Promise<{ id: number; email: string }> {
  // Fast path: already in DB
  const { rows: existing } = await pool.query<{ id: number; email: string }>(
    `SELECT id, email FROM "User" WHERE "clerkId" = $1`,
    [clerkUserId]
  );
  if (existing[0]) return existing[0];

  // Fetch user data from Clerk and upsert
  const client = await clerkClient();
  const user = await client.users.getUser(clerkUserId);
  const email =
    user.emailAddresses[0]?.emailAddress ?? `${clerkUserId}@clerk.internal`;
  const name =
    user.fullName ??
    ([user.firstName, user.lastName].filter(Boolean).join(" ") || null);

  const { rows } = await pool.query<{ id: number; email: string }>(
    `INSERT INTO "User" (email, name, image, "clerkId", "updatedAt")
     VALUES ($1, $2, $3, $4, NOW())
     ON CONFLICT (email) DO UPDATE SET
       "clerkId"   = EXCLUDED."clerkId",
       name        = COALESCE(EXCLUDED.name,  "User".name),
       image       = COALESCE(EXCLUDED.image, "User".image),
       "updatedAt" = NOW()
     RETURNING id, email`,
    [email, name, user.imageUrl ?? null, clerkUserId]
  );
  return rows[0];
}
