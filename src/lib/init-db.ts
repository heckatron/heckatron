import { decisionSchema } from './trip-planning';
import { todoSchema } from './trip-todos';
import { calendarSchema } from './trip-calendar';
import pool from "./pool";

/** Run once at startup — fully self-contained, idempotent schema for all app tables.
 *  Each statement is a separate pool.query() so a failure in one does NOT
 *  silently abort the rest (unlike a multi-statement single query).
 */
export async function initTripSchema() {
  const run = async (sql: string) => {
    try {
      await pool.query(sql);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (!msg.includes("already exists")) {
        console.error("[init-db] statement failed:", msg.slice(0, 200));
      }
    }
  };

  // ── Core tables ───────────────────────────────────────────────────────────
  await run(`CREATE TABLE IF NOT EXISTS "User" (
    id          SERIAL PRIMARY KEY,
    email       TEXT UNIQUE NOT NULL,
    username    TEXT,
    name        TEXT,
    image       TEXT,
    "googleId"  TEXT,
    "clerkId"   TEXT,
    role        TEXT NOT NULL DEFAULT 'member',
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`);

  await run(`CREATE UNIQUE INDEX IF NOT EXISTS "User_clerkId_key" ON "User"("clerkId")`);

  await run(`CREATE TABLE IF NOT EXISTS "Post" (
    id          SERIAL PRIMARY KEY,
    title       TEXT NOT NULL,
    content     TEXT,
    "authorId"  INT  NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`);

  // ── Idempotent column additions (safe if Prisma already created User) ─────
  await run(`ALTER TABLE "User" ADD COLUMN IF NOT EXISTS image      TEXT`);
  await run(`ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "googleId" TEXT`);
  await run(`ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "clerkId"  TEXT`);
  await run(`ALTER TABLE "User" ADD COLUMN IF NOT EXISTS role       TEXT NOT NULL DEFAULT 'member'`);

  // ── Trip tables ───────────────────────────────────────────────────────────
  await run(`CREATE TABLE IF NOT EXISTS "Trip" (
    id            SERIAL PRIMARY KEY,
    slug          TEXT UNIQUE NOT NULL,
    name          TEXT NOT NULL,
    type          TEXT NOT NULL,
    year          INT  NOT NULL,
    description   TEXT,
    "organizerId" INT  NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
    "createdAt"   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt"   TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`);

  await run(`CREATE TABLE IF NOT EXISTS "TripMember" (
    id         SERIAL PRIMARY KEY,
    role       TEXT NOT NULL DEFAULT 'member',
    "tripId"   INT  NOT NULL REFERENCES "Trip"(id) ON DELETE CASCADE,
    "userId"   INT  NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
    "joinedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE("tripId", "userId")
  )`);

  await run(`CREATE TABLE IF NOT EXISTS "TripInvite" (
    id          SERIAL PRIMARY KEY,
    email       TEXT NOT NULL,
    accepted    BOOLEAN NOT NULL DEFAULT FALSE,
    "tripId"    INT  NOT NULL REFERENCES "Trip"(id) ON DELETE CASCADE,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE("tripId", email)
  )`);

  await run(`CREATE TABLE IF NOT EXISTS "TripPost" (
    id          SERIAL PRIMARY KEY,
    title       TEXT NOT NULL,
    content     TEXT NOT NULL,
    type        TEXT NOT NULL DEFAULT 'note',
    "tripId"    INT  NOT NULL REFERENCES "Trip"(id) ON DELETE CASCADE,
    "authorId"  INT  NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`);

  await run(`CREATE TABLE IF NOT EXISTS "Poll" (
    id          SERIAL PRIMARY KEY,
    question    TEXT NOT NULL,
    description TEXT,
    deadline    TIMESTAMPTZ,
    closed      BOOLEAN NOT NULL DEFAULT FALSE,
    "tripId"    INT  NOT NULL REFERENCES "Trip"(id) ON DELETE CASCADE,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`);

  await run(`CREATE TABLE IF NOT EXISTS "PollOption" (
    id       SERIAL PRIMARY KEY,
    label    TEXT NOT NULL,
    "pollId" INT  NOT NULL REFERENCES "Poll"(id) ON DELETE CASCADE
  )`);

  await run(`CREATE TABLE IF NOT EXISTS "PollVote" (
    id          SERIAL PRIMARY KEY,
    "optionId"  INT NOT NULL REFERENCES "PollOption"(id) ON DELETE CASCADE,
    "voterId"   INT NOT NULL REFERENCES "User"(id)       ON DELETE CASCADE,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE("optionId", "voterId")
  )`);

  for (const sql of [decisionSchema, ...todoSchema, ...calendarSchema]) await pool.query(sql);

  console.log("[init-db] schema check complete");
}
