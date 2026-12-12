import pool from "./pool";

/** Run once at startup — idempotent CREATE TABLE IF NOT EXISTS for trip schema */
export async function initTripSchema() {
  await pool.query(`
    -- Extend User table for OAuth sign-in
    ALTER TABLE "User" ADD COLUMN IF NOT EXISTS image      TEXT;
    ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "googleId" TEXT;
    ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "clerkId"  TEXT;
    CREATE UNIQUE INDEX IF NOT EXISTS "User_clerkId_key" ON "User"("clerkId");
    ALTER TABLE "User" ADD COLUMN IF NOT EXISTS role       TEXT NOT NULL DEFAULT 'member';

    -- Trips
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

    -- Trip members (accepted invitees)
    CREATE TABLE IF NOT EXISTS "TripMember" (
      id         SERIAL PRIMARY KEY,
      role       TEXT NOT NULL DEFAULT 'member',
      "tripId"   INT  NOT NULL REFERENCES "Trip"(id) ON DELETE CASCADE,
      "userId"   INT  NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
      "joinedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE("tripId", "userId")
    );

    -- Pending email invitations
    CREATE TABLE IF NOT EXISTS "TripInvite" (
      id          SERIAL PRIMARY KEY,
      email       TEXT NOT NULL,
      accepted    BOOLEAN NOT NULL DEFAULT FALSE,
      "tripId"    INT  NOT NULL REFERENCES "Trip"(id) ON DELETE CASCADE,
      "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE("tripId", email)
    );

    -- Posts/itinerary entries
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

    -- Scheduling polls
    CREATE TABLE IF NOT EXISTS "Poll" (
      id            SERIAL PRIMARY KEY,
      question      TEXT NOT NULL,
      description   TEXT,
      deadline      TIMESTAMPTZ,
      closed        BOOLEAN NOT NULL DEFAULT FALSE,
      "tripId"      INT  NOT NULL REFERENCES "Trip"(id) ON DELETE CASCADE,
      "createdAt"   TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    -- Poll answer options
    CREATE TABLE IF NOT EXISTS "PollOption" (
      id       SERIAL PRIMARY KEY,
      label    TEXT NOT NULL,
      "pollId" INT  NOT NULL REFERENCES "Poll"(id) ON DELETE CASCADE
    );

    -- Individual votes
    CREATE TABLE IF NOT EXISTS "PollVote" (
      id          SERIAL PRIMARY KEY,
      "optionId"  INT NOT NULL REFERENCES "PollOption"(id) ON DELETE CASCADE,
      "voterId"   INT NOT NULL REFERENCES "User"(id) ON DELETE CASCADE,
      "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE("optionId", "voterId")
    );
  `);
}
