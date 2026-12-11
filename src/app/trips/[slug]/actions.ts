"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import pool from "@/lib/pool";
import type { TripType } from "@/lib/trip-types";

// ── helpers ────────────────────────────────────────────────────

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

async function requireSession() {
  const session = await auth();
  if (!session?.user?.id) redirect("/signin");
  return session;
}

/** Is this user the organizer of a trip OR the global organizer? */
async function isOrganizer(userId: number, tripId: number) {
  const { rows } = await pool.query<{ organizerId: number }>(
    `SELECT "organizerId" FROM "Trip" WHERE id = $1`,
    [tripId]
  );
  const trip = rows[0];
  if (!trip) return false;
  if (trip.organizerId === userId) return true;
  // Also allow the ORGANIZER_EMAIL override
  const { rows: u } = await pool.query<{ email: string }>(
    `SELECT email FROM "User" WHERE id = $1`,
    [userId]
  );
  return u[0]?.email === process.env.ORGANIZER_EMAIL;
}

// ── trips ──────────────────────────────────────────────────────

export async function createTrip(formData: FormData) {
  const session = await requireSession();
  const userId = parseInt(session.user.id);

  // Only organizer can create trips
  const userRow = await pool.query<{ email: string }>(
    `SELECT email FROM "User" WHERE id = $1`,
    [userId]
  );
  const isGlobalOrg =
    userRow.rows[0]?.email === process.env.ORGANIZER_EMAIL;
  if (!isGlobalOrg) {
    throw new Error("Only the organizer can create trips.");
  }

  const name = String(formData.get("name") ?? "").trim();
  const type = String(formData.get("type") ?? "") as TripType;
  const year = parseInt(String(formData.get("year") ?? new Date().getFullYear()));
  const description = String(formData.get("description") ?? "").trim() || null;

  const baseSlug = `${type}-${year}`;
  let slug = baseSlug;
  let attempt = 0;
  while (true) {
    const { rows } = await pool.query(
      `SELECT id FROM "Trip" WHERE slug = $1`,
      [slug]
    );
    if (rows.length === 0) break;
    attempt++;
    slug = `${baseSlug}-${attempt}`;
  }

  const { rows } = await pool.query<{ id: number; slug: string }>(
    `INSERT INTO "Trip" (slug, name, type, year, description, "organizerId")
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, slug`,
    [slug, name, type, year, description, userId]
  );
  const trip = rows[0];

  // Add organizer as a member
  await pool.query(
    `INSERT INTO "TripMember" ("tripId", "userId", role)
     VALUES ($1, $2, 'organizer')
     ON CONFLICT DO NOTHING`,
    [trip.id, userId]
  );

  redirect(`/trips/${trip.slug}`);
}

// ── invite ─────────────────────────────────────────────────────

export async function inviteToTrip(tripId: number, formData: FormData) {
  const session = await requireSession();
  const userId = parseInt(session.user.id);
  if (!(await isOrganizer(userId, tripId))) {
    throw new Error("Only the organizer can send invites.");
  }

  const rawEmails = String(formData.get("emails") ?? "");
  const emails = rawEmails
    .split(/[\s,;]+/)
    .map((e) => e.trim().toLowerCase())
    .filter((e) => e.includes("@"));

  if (emails.length === 0) return;

  const { rows: tripRow } = await pool.query<{ slug: string; name: string }>(
    `SELECT slug, name FROM "Trip" WHERE id = $1`,
    [tripId]
  );
  const trip = tripRow[0];

  for (const email of emails) {
    // Upsert invite
    await pool.query(
      `INSERT INTO "TripInvite" ("tripId", email)
       VALUES ($1, $2)
       ON CONFLICT ("tripId", email) DO NOTHING`,
      [tripId, email]
    );

    // Send invite email via Resend (if configured)
    if (process.env.RESEND_API_KEY && trip) {
      try {
        const { Resend } = await import("resend");
        const resend = new Resend(process.env.RESEND_API_KEY);
        const url = `${process.env.NEXTAUTH_URL ?? "https://heckatron.com"}/trips/${trip.slug}`;
        await resend.emails.send({
          from: `Taylor Heck <noreply@heckatron.com>`,
          to: email,
          subject: `You're invited to ${trip.name}`,
          html: `
            <p>Taylor Heck has invited you to <strong>${trip.name}</strong>.</p>
            <p><a href="${url}">Click here to view the trip</a></p>
            <p>Sign in with the Google account associated with this email address.</p>
          `,
        });
      } catch (err) {
        console.error("[invite] email send failed:", err);
      }
    }
  }

  revalidatePath(`/trips/${trip?.slug}/invite`);
}

// ── auto-accept invite on first visit ──────────────────────────

export async function acceptInviteIfPending(tripId: number, userEmail: string, userId: number) {
  const { rows } = await pool.query(
    `SELECT id FROM "TripInvite" WHERE "tripId" = $1 AND email = $2 AND accepted = FALSE`,
    [tripId, userEmail.toLowerCase()]
  );
  if (rows.length === 0) return false;

  await pool.query(
    `UPDATE "TripInvite" SET accepted = TRUE WHERE "tripId" = $1 AND email = $2`,
    [tripId, userEmail.toLowerCase()]
  );
  await pool.query(
    `INSERT INTO "TripMember" ("tripId", "userId", role)
     VALUES ($1, $2, 'member')
     ON CONFLICT DO NOTHING`,
    [tripId, userId]
  );
  return true;
}

// ── posts ──────────────────────────────────────────────────────

export async function createPost(tripId: number, slug: string, formData: FormData) {
  const session = await requireSession();
  const userId = parseInt(session.user.id);

  const title = String(formData.get("title") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();
  const type = String(formData.get("type") ?? "note");

  if (!title || !content) throw new Error("Title and content required.");

  await pool.query(
    `INSERT INTO "TripPost" (title, content, type, "tripId", "authorId")
     VALUES ($1, $2, $3, $4, $5)`,
    [title, content, type, tripId, userId]
  );

  revalidatePath(`/trips/${slug}`);
}

export async function deletePost(postId: number, tripId: number, slug: string) {
  const session = await requireSession();
  const userId = parseInt(session.user.id);

  const { rows } = await pool.query<{ authorId: number }>(
    `SELECT "authorId" FROM "TripPost" WHERE id = $1 AND "tripId" = $2`,
    [postId, tripId]
  );
  const post = rows[0];
  if (!post) return;

  const org = await isOrganizer(userId, tripId);
  if (post.authorId !== userId && !org) {
    throw new Error("Not authorized.");
  }

  await pool.query(`DELETE FROM "TripPost" WHERE id = $1`, [postId]);
  revalidatePath(`/trips/${slug}`);
}

// ── polls ──────────────────────────────────────────────────────

export async function createPoll(tripId: number, slug: string, formData: FormData) {
  const session = await requireSession();
  const userId = parseInt(session.user.id);
  if (!(await isOrganizer(userId, tripId))) {
    throw new Error("Only the organizer can create polls.");
  }

  const question = String(formData.get("question") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  const deadlineRaw = String(formData.get("deadline") ?? "").trim();
  const deadline = deadlineRaw ? new Date(deadlineRaw) : null;

  // Options come as option_0, option_1, ...
  const options: string[] = [];
  for (let i = 0; ; i++) {
    const v = String(formData.get(`option_${i}`) ?? "").trim();
    if (!v) break;
    options.push(v);
  }

  if (!question || options.length < 2) {
    throw new Error("Question and at least 2 options required.");
  }

  const { rows } = await pool.query<{ id: number }>(
    `INSERT INTO "Poll" (question, description, deadline, "tripId")
     VALUES ($1, $2, $3, $4) RETURNING id`,
    [question, description, deadline, tripId]
  );
  const pollId = rows[0].id;

  for (const label of options) {
    await pool.query(
      `INSERT INTO "PollOption" (label, "pollId") VALUES ($1, $2)`,
      [label, pollId]
    );
  }

  revalidatePath(`/trips/${slug}`);
}

export async function vote(optionId: number, tripId: number, slug: string) {
  const session = await requireSession();
  const userId = parseInt(session.user.id);

  // Verify option belongs to this trip
  const { rows } = await pool.query(
    `SELECT po.id FROM "PollOption" po
     JOIN "Poll" p ON p.id = po."pollId"
     WHERE po.id = $1 AND p."tripId" = $2 AND p.closed = FALSE`,
    [optionId, tripId]
  );
  if (rows.length === 0) throw new Error("Invalid option.");

  // Toggle: if already voted for this option, remove; otherwise upsert
  const existing = await pool.query(
    `SELECT id FROM "PollVote" WHERE "optionId" = $1 AND "voterId" = $2`,
    [optionId, userId]
  );
  if (existing.rows.length > 0) {
    await pool.query(
      `DELETE FROM "PollVote" WHERE "optionId" = $1 AND "voterId" = $2`,
      [optionId, userId]
    );
  } else {
    await pool.query(
      `INSERT INTO "PollVote" ("optionId", "voterId") VALUES ($1, $2)
       ON CONFLICT DO NOTHING`,
      [optionId, userId]
    );
  }

  revalidatePath(`/trips/${slug}`);
}

export async function closePoll(pollId: number, tripId: number, slug: string) {
  const session = await requireSession();
  const userId = parseInt(session.user.id);
  if (!(await isOrganizer(userId, tripId))) throw new Error("Not authorized.");

  await pool.query(`UPDATE "Poll" SET closed = TRUE WHERE id = $1 AND "tripId" = $2`, [
    pollId,
    tripId,
  ]);
  revalidatePath(`/trips/${slug}`);
}
