import pool from "./pool";
import { clerkClient } from "@clerk/nextjs/server";

/**
 * Find or create a DB User row keyed on Clerk's userId.
 * Returns { id, email } — id is our PostgreSQL integer PK.
 */
export async function getOrCreateDbUser(
  clerkUserId: string,
  refreshDisplayName = false
): Promise<{ id: number; email: string }> {
  // Fast path: already in DB
  const { rows: existing } = await pool.query<{ id: number; email: string }>(
    `SELECT id, email FROM "User" WHERE "clerkId" = $1`,
    [clerkUserId]
  );
  if (existing[0] && !refreshDisplayName) return existing[0];

  // Fetch user data from Clerk and upsert
  const fetchUser = async () => (await clerkClient()).users.getUser(clerkUserId);
  let user: Awaited<ReturnType<typeof fetchUser>>;
  try {
    user = await fetchUser();
  } catch (error) {
    // A display-only refresh must not make an existing trip unavailable.
    if (!existing[0]) throw error;
    console.warn("[trips] Clerk name refresh unavailable; using stored name");
    return existing[0];
  }
  const email =
    user.emailAddresses[0]?.emailAddress ?? `${clerkUserId}@clerk.internal`;
  const name =
    user.fullName?.trim() ||
    ([user.firstName, user.lastName].filter(Boolean).join(" ").trim() || null);

  if (existing[0]) {
    await pool.query(`UPDATE "User" SET name = $2, "updatedAt" = NOW()
      WHERE "clerkId" = $1 AND name IS DISTINCT FROM $2`, [clerkUserId, name]);
    return existing[0];
  }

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
