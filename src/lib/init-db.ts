import pool from "./pool";

/** Run once at startup — fully self-contained, idempotent schema for all app tables.
 *  Creates User + Post if they don't exist, then extends/creates trip tables.
 *  Does NOT depend on Prisma having run first.
 */
export async function initTripSchema() {
  await pool.query(`
    -- ── Core tables (created by Prisma contract, but guard here too) ──────────
    CREATE TABLE IF NOT EXISTS "User" (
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
    );
    CREATE UNIQUE INDEX IF NOT EXISTS "User_clerkId_key" ON "User"("clerkId");

    CREATE TABLE IF NOT EXISTS "Post" (
      id          SERIAL PRIMARY KEY,
      title       TEXT NOT NULL,
      content     TEXT,
      "authorId"  INT  NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
      "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    -- ── Idempotent column additions (safe if columns already exist) ──────────
    ALTER TABLE "User" ADD COLUMN IF NOT EXISTS image      TEXT;
    ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "googleId" TEXT;
    ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "clerkId"  TEXT;
    ALTER TABLE "User" ADD COLUMN IF NOT EXISTS role       TEXT NOT NULL DEFAULT 'member';

    -- ── Trip tables ───────────────────────────────────────────────────────────
    CREATE TABLE IF NOT EXISTS "Trip" (
      id            SERIAL PRIMARY KEY,
      slug          TEXT UNIQUE NOT NULL,
      name          TEXT NOT NULL,
      type          TEXT NOT NULL,
      year          INT  NOT NULL,
      description   TEXT,
      "organizerId" INT  NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
      "createdAt"   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      "updatedAt"   TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS "TripMember" (
      id         SERIAL PRIMARY KEY,
      role       TEXT NOT NULL DEFAULT 'member',
      "tripId"   INT  NOT NULL REFERENCES "Trip"(id) ON DELETE CASCADE,
      "userId"   INT  NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
      "joinedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE("tripId", "userId")
    );

    CREATE TABLE IF NOT EXISTS "TripInvite" (
      id          SERIAL PRIMARY KEY,
      email       TEXT NOT NULL,
      accepted    BOOLEAN NOT NULL DEFAULT FALSE,
      "tripId"    INT  NOT NULL REFERENCES "Trip"(id) ON DELETE CASCADE,
      "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE("tripId", email)
    );

    CREATE TABLE IF NOT EXISTS "TripPost" (
      id          SERIAL PRIMARY KEY,
      title       TEXT NOT NULL,
      content     TEXT NOT NULL,
      type        TEXT NOT NULL DEFAULT 'note',
      "tripId"    INT  NOT NULL REFERENCES "Trip"(id) ON DELETE CASCADE,
      "authorId"  INT  NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
      "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS "Poll" (
      id          SERIAL PRIMARY KEY,
      question    TEXT NOT NULL,
      description TEXT,
      deadline    TIMESTAMPTZ,
      closed      BOOLEAN NOT NULL DEFAULT FALSE,
      "tripId"    INT  NOT NULL REFERENCES "Trip"(id) ON DELETE CASCADE,
      "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS "PollOption" (
      id       SERIAL PRIMARY KEY,
      label    TEXT NOT NULL,
      "pollId" INT  NOT NULL REFERENCES "Poll"(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS "PollVote" (
      id         SERIAL PRIMARY KEY,
      "optionId" INT NOT NULL REFERENCES "PollOption"(id) ON DELETE CASCADE,
      "voterId"  INT NOT NULL REFERENCES "User"(id)       ON DELETE CASCADE,
      "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE("optionId", "voterId")
    );
  `);
}
