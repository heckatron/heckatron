import { auth } from "@clerk/nextjs/server";
import { getOrCreateDbUser } from "@/lib/clerk-user";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import pool from "@/lib/pool";
import type { Trip, TripPost, Poll, TripMember } from "@/lib/trip-types";
import {
  acceptInviteIfPending,
  createPost,
  deletePost,
  vote,
  closePoll,
} from "./actions";

const TRIP_META = {
  bwca:   { icon: "🌲", label: "BWCA" },
  gaming: { icon: "🎮", label: "Gaming Weekend" },
};

const POST_META = {
  itinerary:    { label: "Itinerary",    icon: "📋", badge: "bg-brand-dim text-brand-light" },
  announcement: { label: "Announcement", icon: "📢", badge: "bg-surface-3 text-chrome" },
  note:         { label: "Note",         icon: "📝", badge: "bg-surface-2 text-muted" },
};

// ── inline forms ────────────────────────────────────────────────

function NewPostForm({ tripId, slug }: { tripId: number; slug: string }) {
  const action = createPost.bind(null, tripId, slug);
  return (
    <details className="group border border-border rounded-xl bg-surface">
      <summary className="cursor-pointer px-5 py-4 text-sm font-semibold text-muted hover:text-text transition-colors select-none list-none flex items-center gap-2">
        <span>+</span> Add a post
      </summary>
      <form action={action} className="px-5 pb-5 space-y-3 border-t border-border mt-0 pt-4">
        <div>
          <label className="block text-xs font-mono uppercase tracking-wide text-muted mb-1.5">Type</label>
          <select name="type" className="px-3 py-1.5 rounded-lg bg-surface-2 border border-border text-text text-sm focus:outline-none focus:border-brand">
            <option value="itinerary">📋 Itinerary</option>
            <option value="announcement">📢 Announcement</option>
            <option value="note">📝 Note</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-mono uppercase tracking-wide text-muted mb-1.5">Title</label>
          <input name="title" required placeholder="Day 1 — Ely to Entry Point 30"
            className="w-full px-3 py-2 rounded-lg bg-surface-2 border border-border text-text text-sm placeholder:text-muted focus:outline-none focus:border-brand" />
        </div>
        <div>
          <label className="block text-xs font-mono uppercase tracking-wide text-muted mb-1.5">Content</label>
          <textarea name="content" required rows={4} placeholder="Details..."
            className="w-full px-3 py-2 rounded-lg bg-surface-2 border border-border text-text text-sm placeholder:text-muted focus:outline-none focus:border-brand resize-y" />
        </div>
        <button type="submit"
          className="px-4 py-2 rounded-lg bg-brand text-text text-sm font-semibold hover:bg-brand-light transition-colors">
          Post
        </button>
      </form>
    </details>
  );
}

function NewPollForm({ tripId, slug }: { tripId: number; slug: string }) {
  // We need a client component for dynamic option fields; use a minimal approach with 6 static option slots
  const { createPoll } = require("./actions") as typeof import("./actions");
  const action = createPoll.bind(null, tripId, slug);
  return (
    <details className="group border border-border rounded-xl bg-surface">
      <summary className="cursor-pointer px-5 py-4 text-sm font-semibold text-muted hover:text-text transition-colors select-none list-none flex items-center gap-2">
        <span>+</span> Create a poll
      </summary>
      <form action={action} className="px-5 pb-5 space-y-3 border-t border-border mt-0 pt-4">
        <div>
          <label className="block text-xs font-mono uppercase tracking-wide text-muted mb-1.5">Question</label>
          <input name="question" required placeholder="Best weekend for the trip?"
            className="w-full px-3 py-2 rounded-lg bg-surface-2 border border-border text-text text-sm placeholder:text-muted focus:outline-none focus:border-brand" />
        </div>
        <div>
          <label className="block text-xs font-mono uppercase tracking-wide text-muted mb-1.5">
            Description <span className="text-muted/50">(optional)</span>
          </label>
          <input name="description" placeholder="Any extra context..."
            className="w-full px-3 py-2 rounded-lg bg-surface-2 border border-border text-text text-sm placeholder:text-muted focus:outline-none focus:border-brand" />
        </div>
        <div>
          <label className="block text-xs font-mono uppercase tracking-wide text-muted mb-1.5">
            Deadline <span className="text-muted/50">(optional)</span>
          </label>
          <input name="deadline" type="date"
            className="px-3 py-2 rounded-lg bg-surface-2 border border-border text-text text-sm focus:outline-none focus:border-brand" />
        </div>
        <div>
          <label className="block text-xs font-mono uppercase tracking-wide text-muted mb-2">
            Options <span className="text-muted/50">(leave blank to end the list)</span>
          </label>
          <div className="space-y-2">
            {Array.from({ length: 6 }, (_, i) => (
              <input key={i} name={`option_${i}`}
                placeholder={i < 2 ? `Option ${i + 1} (required)` : `Option ${i + 1}`}
                className="w-full px-3 py-2 rounded-lg bg-surface-2 border border-border text-text text-sm placeholder:text-muted focus:outline-none focus:border-brand" />
            ))}
          </div>
        </div>
        <button type="submit"
          className="px-4 py-2 rounded-lg bg-brand text-text text-sm font-semibold hover:bg-brand-light transition-colors">
          Create poll
        </button>
      </form>
    </details>
  );
}

// ── main page ──────────────────────────────────────────────────

export default async function TripPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { userId: clerkUserId } = await auth.protect();
  const dbUser = await getOrCreateDbUser(clerkUserId);
  const userId = dbUser.id;
  const userEmail = dbUser.email;

  // Load trip
  const { rows: tripRows } = await pool.query<Trip>(
    `SELECT * FROM "Trip" WHERE slug = $1`,
    [slug]
  );
  const trip = tripRows[0];
  if (!trip) notFound();

  // Check membership / invite
  const { rows: memberRows } = await pool.query(
    `SELECT role FROM "TripMember" WHERE "tripId" = $1 AND "userId" = $2`,
    [trip.id, userId]
  );
  let isMember = memberRows.length > 0;

  if (!isMember) {
    // Try auto-accepting a pending invite
    const accepted = await acceptInviteIfPending(trip.id, userEmail, userId);
    isMember = accepted;
    if (!isMember) {
      redirect("/trips");
    }
  }

  const isOrg =
    memberRows[0]?.role === "organizer" ||
    userEmail === process.env.ORGANIZER_EMAIL;

  // Load posts (all types), polls + options + vote counts
  const { rows: posts } = await pool.query<TripPost & { authorName: string | null }>(
    `SELECT tp.*, u.name AS "authorName"
     FROM "TripPost" tp
     JOIN "User" u ON u.id = tp."authorId"
     WHERE tp."tripId" = $1
     ORDER BY tp."createdAt" DESC`,
    [trip.id]
  );

  const { rows: polls } = await pool.query<Poll>(
    `SELECT * FROM "Poll" WHERE "tripId" = $1 ORDER BY "createdAt" DESC`,
    [trip.id]
  );

  for (const poll of polls) {
    const { rows: opts } = await pool.query(
      `SELECT po.*,
              COUNT(pv.id)::int AS "voteCount",
              BOOL_OR(pv."voterId" = $2) AS "userVoted"
       FROM "PollOption" po
       LEFT JOIN "PollVote" pv ON pv."optionId" = po.id
       WHERE po."pollId" = $1
       GROUP BY po.id
       ORDER BY po.id`,
      [poll.id, userId]
    );
    poll.options = opts;
  }

  const { rows: members } = await pool.query<TripMember>(
    `SELECT tm.*, u.name AS "userName", u.email AS "userEmail", u.image AS "userImage"
     FROM "TripMember" tm
     JOIN "User" u ON u.id = tm."userId"
     WHERE tm."tripId" = $1
     ORDER BY tm.role DESC, tm."joinedAt"`,
    [trip.id]
  );

  const meta = TRIP_META[trip.type as keyof typeof TRIP_META] ?? TRIP_META.bwca;

  const itinerary = posts.filter((p) => p.type === "itinerary");
  const announcements = posts.filter((p) => p.type === "announcement");
  const notes = posts.filter((p) => p.type === "note");

  return (
    <div className="max-w-4xl mx-auto px-6 py-16 space-y-14">

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link href="/trips" className="text-xs font-mono text-muted hover:text-brand-light transition-colors mb-3 inline-block">
            ← My trips
          </Link>
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl">{meta.icon}</span>
            <h1 className="text-4xl font-bold tracking-tight">{trip.name}</h1>
          </div>
          {trip.description && (
            <p className="text-muted text-sm max-w-xl leading-relaxed">{trip.description}</p>
          )}
          <p className="text-xs text-muted font-mono mt-2">
            {members.length} member{members.length !== 1 ? "s" : ""}
          </p>
        </div>
        {isOrg && (
          <Link
            href={`/trips/${slug}/invite`}
            className="shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border text-muted text-sm font-semibold hover:border-brand-dim hover:text-text transition-colors"
          >
            ✉ Invite people
          </Link>
        )}
      </div>

      {/* Polls */}
      <section>
        <div className="flex items-center gap-3 mb-5">
          <span className="text-xs font-mono uppercase tracking-widest text-brand">Polls</span>
          <div className="flex-1 h-px bg-border" />
        </div>

        {polls.length === 0 && !isOrg && (
          <p className="text-sm text-muted">No polls yet.</p>
        )}

        <div className="space-y-5">
          {polls.map((poll) => {
            const totalVotes = poll.options?.reduce((s, o) => s + (o.voteCount ?? 0), 0) ?? 0;
            const hasVoted = poll.options?.some((o) => o.userVoted) ?? false;
            return (
              <div key={poll.id} className="rounded-xl border border-border bg-surface p-5">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h3 className="font-semibold text-sm">{poll.question}</h3>
                  {poll.closed ? (
                    <span className="text-xs font-mono text-muted px-2 py-0.5 rounded-full border border-border">closed</span>
                  ) : (
                    <span className="text-xs font-mono text-brand px-2 py-0.5 rounded-full border border-brand-dim">open</span>
                  )}
                </div>
                {poll.description && <p className="text-xs text-muted mb-3">{poll.description}</p>}
                {poll.deadline && !poll.closed && (
                  <p className="text-xs text-muted font-mono mb-3">
                    Deadline: {new Date(poll.deadline).toLocaleDateString()}
                  </p>
                )}

                <div className="space-y-2 mt-4">
                  {poll.options?.map((opt) => {
                    const pct = totalVotes > 0 ? Math.round(((opt.voteCount ?? 0) / totalVotes) * 100) : 0;
                    const voteAction = vote.bind(null, opt.id, trip.id, slug);
                    return (
                      <div key={opt.id} className="space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className={opt.userVoted ? "text-brand-light font-semibold" : "text-text"}>
                            {opt.userVoted && "✓ "}{opt.label}
                          </span>
                          <span className="text-muted tabular-nums font-mono">
                            {opt.voteCount ?? 0} vote{(opt.voteCount ?? 0) !== 1 ? "s" : ""}
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-surface-3 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-brand transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        {!poll.closed && (
                          <form action={voteAction}>
                            <button type="submit"
                              className="text-xs text-muted hover:text-brand-light transition-colors mt-0.5">
                              {opt.userVoted ? "Remove vote" : "Vote"}
                            </button>
                          </form>
                        )}
                      </div>
                    );
                  })}
                </div>

                {isOrg && !poll.closed && (
                  <form action={closePoll.bind(null, poll.id, trip.id, slug)} className="mt-4">
                    <button type="submit"
                      className="text-xs font-mono text-muted hover:text-chrome transition-colors">
                      Close poll
                    </button>
                  </form>
                )}
              </div>
            );
          })}

          {isOrg && <NewPollForm tripId={trip.id} slug={slug} />}
        </div>
      </section>

      {/* Itinerary */}
      <PostSection
        title="Itinerary"
        posts={itinerary}
        tripId={trip.id}
        slug={slug}
        userId={userId}
        isOrg={isOrg}
        defaultType="itinerary"
        showAdd={isOrg}
      />

      {/* Announcements */}
      <PostSection
        title="Announcements"
        posts={announcements}
        tripId={trip.id}
        slug={slug}
        userId={userId}
        isOrg={isOrg}
        defaultType="announcement"
        showAdd={isOrg}
      />

      {/* Notes */}
      <PostSection
        title="Notes"
        posts={notes}
        tripId={trip.id}
        slug={slug}
        userId={userId}
        isOrg={isOrg}
        defaultType="note"
        showAdd={true}
      />

      {/* Members */}
      <section>
        <div className="flex items-center gap-3 mb-5">
          <span className="text-xs font-mono uppercase tracking-widest text-brand">
            Members ({members.length})
          </span>
          <div className="flex-1 h-px bg-border" />
        </div>
        <div className="flex flex-wrap gap-3">
          {members.map((m) => (
            <div key={m.id}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-border bg-surface text-xs">
              {m.userImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={m.userImage} alt="" className="w-5 h-5 rounded-full" />
              ) : (
                <span className="w-5 h-5 rounded-full bg-brand-dim flex items-center justify-center text-xs font-bold text-brand-light">
                  {(m.userName ?? m.userEmail ?? "?")[0].toUpperCase()}
                </span>
              )}
              <span className="text-text">{m.userName ?? m.userEmail}</span>
              {m.role === "organizer" && (
                <span className="text-brand font-mono text-xs">org</span>
              )}
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}

// ── reusable post section ──────────────────────────────────────

function PostSection({
  title, posts, tripId, slug, userId, isOrg, defaultType, showAdd,
}: {
  title: string;
  posts: (TripPost & { authorName: string | null })[];
  tripId: number;
  slug: string;
  userId: number;
  isOrg: boolean;
  defaultType: string;
  showAdd: boolean;
}) {
  return (
    <section>
      <div className="flex items-center gap-3 mb-5">
        <span className="text-xs font-mono uppercase tracking-widest text-brand">{title}</span>
        <div className="flex-1 h-px bg-border" />
      </div>

      {posts.length === 0 && !showAdd ? (
        <p className="text-sm text-muted">Nothing here yet.</p>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => {
            const meta = POST_META[post.type as keyof typeof POST_META] ?? POST_META.note;
            const canDelete = post.authorId === userId || isOrg;
            return (
              <div key={post.id} className="p-5 rounded-xl border border-border bg-surface">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <span className={`inline-block text-xs font-mono px-2 py-0.5 rounded-full mb-2 ${meta.badge} border border-transparent`}>
                      {meta.icon} {meta.label}
                    </span>
                    <h3 className="font-semibold text-sm">{post.title}</h3>
                  </div>
                  {canDelete && (
                    <form action={deletePost.bind(null, post.id, tripId, slug)}>
                      <button type="submit" className="text-xs text-muted hover:text-chrome transition-colors mt-1">
                        ×
                      </button>
                    </form>
                  )}
                </div>
                <p className="text-xs text-muted leading-relaxed whitespace-pre-wrap">{post.content}</p>
                <p className="text-xs text-muted font-mono mt-3">
                  {post.authorName ?? "unknown"} ·{" "}
                  {new Date(post.createdAt).toLocaleDateString()}
                </p>
              </div>
            );
          })}

          {showAdd && (
            <details className="group border border-border rounded-xl bg-surface">
              <summary className="cursor-pointer px-5 py-4 text-sm font-semibold text-muted hover:text-text transition-colors select-none list-none flex items-center gap-2">
                <span>+</span> Add {title.toLowerCase()} entry
              </summary>
              <form action={createPost.bind(null, tripId, slug)}
                className="px-5 pb-5 space-y-3 border-t border-border mt-0 pt-4">
                <input type="hidden" name="type" value={defaultType} />
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wide text-muted mb-1.5">Title</label>
                  <input name="title" required placeholder={`${title} entry title`}
                    className="w-full px-3 py-2 rounded-lg bg-surface-2 border border-border text-text text-sm placeholder:text-muted focus:outline-none focus:border-brand" />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase tracking-wide text-muted mb-1.5">Content</label>
                  <textarea name="content" required rows={4}
                    className="w-full px-3 py-2 rounded-lg bg-surface-2 border border-border text-text text-sm placeholder:text-muted focus:outline-none focus:border-brand resize-y" />
                </div>
                <button type="submit"
                  className="px-4 py-2 rounded-lg bg-brand text-text text-sm font-semibold hover:bg-brand-light transition-colors">
                  Post
                </button>
              </form>
            </details>
          )}
        </div>
      )}
    </section>
  );
}
