import type { Pool } from 'pg';

// Identity is resolved by Clerk on the server; callers never supply another member's email.
export async function membership(db: Pool, tripId: number, userId: number) {
  const { rows } = await db.query<{slug: string; isPlanner: boolean}>(`
    SELECT t.slug, (t."organizerId" = m."userId" OR m.role = 'organizer') AS "isPlanner"
    FROM "TripMember" m JOIN "Trip" t ON t.id = m."tripId"
    WHERE m."tripId" = $1 AND m."userId" = $2`, [tripId, userId]);
  return rows[0];
}

export async function redeemTripInvite(db: Pool, tripId: number, userId: number) {
  const { rows } = await db.query(`WITH claimed AS (
    UPDATE "TripInvite" i SET accepted = TRUE FROM "User" u
    WHERE u.id = $2 AND i."tripId" = $1 AND lower(u.email) = i.email AND NOT i.accepted
    RETURNING i."tripId"
  ) INSERT INTO "TripMember" ("tripId", "userId") SELECT "tripId", $2 FROM claimed
    ON CONFLICT DO NOTHING RETURNING id`, [tripId, userId]);
  return rows.length > 0;
}

export async function removeParticipant(db: Pool, tripId: number, actor: number, target: number) {
  const { rowCount } = await db.query(`WITH removed AS (
    DELETE FROM "TripMember" m USING "Trip" t, "TripMember" planner
    WHERE t.id = $1 AND m."tripId" = t.id AND planner."tripId" = t.id AND planner."userId" = $2
      AND (t."organizerId" = $2 OR planner.role = 'organizer')
      AND m."userId" = $3 AND $3 <> $2 AND m."userId" <> t."organizerId" AND m.role <> 'organizer'
    RETURNING m."tripId", m."userId"
  ), revoked AS (
    DELETE FROM "TripInvite" i USING removed r, "User" u WHERE i."tripId" = r."tripId"
      AND u.id = r."userId" AND i.email = lower(u.email)
  ) SELECT 1 FROM removed`, [tripId, actor, target]);
  return rowCount === 1;
}

export const decisionSchema = `CREATE TABLE IF NOT EXISTS "TripDecision" (
  id SERIAL PRIMARY KEY, "tripId" INT NOT NULL REFERENCES "Trip" ON DELETE CASCADE,
  "authorId" INT NOT NULL REFERENCES "User", decision TEXT NOT NULL CHECK (length(trim(decision)) BETWEEN 1 AND 2000),
  rationale TEXT NOT NULL DEFAULT '', "createdAt" TIMESTAMPTZ NOT NULL DEFAULT now())`;

export async function recordDecision(db: Pool, tripId: number, actor: number, decision: string, rationale: string) {
  if (!decision.trim() || decision.trim().length > 2000 || rationale.trim().length > 4000) throw new Error('Invalid decision length.');
  const result = await db.query(`INSERT INTO "TripDecision" ("tripId", "authorId", decision, rationale)
    SELECT "tripId", "userId", $3, $4 FROM "TripMember" WHERE "tripId"=$1 AND "userId"=$2`,
    [tripId, actor, decision.trim(), rationale.trim()]);
  if (!result.rowCount) throw new Error('Trip membership required.');
}
