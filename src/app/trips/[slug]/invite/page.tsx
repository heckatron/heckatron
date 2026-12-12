import { auth } from "@clerk/nextjs/server";
import { getOrCreateDbUser } from "@/lib/clerk-user";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import pool from "@/lib/pool";
import { inviteToTrip } from "../actions";

export default async function InvitePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { userId: clerkUserId } = await auth.protect();
  const dbUser = await getOrCreateDbUser(clerkUserId);
  const userEmail = dbUser.email;
  const userId = dbUser.id;

  // Load trip
  const { rows: tripRows } = await pool.query<{ id: number; name: string; slug: string; organizerId: number }>(
    `SELECT id, name, slug, "organizerId" FROM "Trip" WHERE slug = $1`,
    [slug]
  );
  const trip = tripRows[0];
  if (!trip) notFound();

  const isOrg = trip.organizerId === userId || userEmail === process.env.ORGANIZER_EMAIL;
  if (!isOrg) redirect(`/trips/${slug}`);

  // Load invites
  const { rows: invites } = await pool.query<{
    email: string; accepted: boolean; createdAt: Date;
  }>(
    `SELECT email, accepted, "createdAt" FROM "TripInvite" WHERE "tripId" = $1 ORDER BY "createdAt" DESC`,
    [trip.id]
  );

  const action = inviteToTrip.bind(null, trip.id);

  return (
    <div className="max-w-2xl mx-auto px-6 py-16 space-y-10">
      <div>
        <Link href={`/trips/${slug}`} className="text-xs font-mono text-muted hover:text-brand-light transition-colors mb-3 inline-block">
          ← {trip.name}
        </Link>
        <p className="text-xs font-mono uppercase tracking-widest text-brand mb-2">Invite</p>
        <h1 className="text-3xl font-bold tracking-tight">Invite people</h1>
      </div>

      {/* Invite form */}
      <div className="p-6 rounded-xl border border-border bg-surface">
        <h2 className="font-semibold text-sm mb-4">Add by email</h2>
        <form action={action} className="space-y-3">
          <div>
            <label className="block text-xs font-mono uppercase tracking-wide text-muted mb-1.5">
              Email addresses
            </label>
            <textarea
              name="emails"
              required
              rows={3}
              placeholder={"alice@example.com\nbob@example.com"}
              className="w-full px-3 py-2 rounded-lg bg-surface-2 border border-border text-text text-sm placeholder:text-muted focus:outline-none focus:border-brand font-mono resize-y"
            />
            <p className="text-xs text-muted mt-1">
              One email per line, or comma-separated.
              {!process.env.RESEND_API_KEY && (
                <span className="text-chrome"> (Email delivery disabled — set RESEND_API_KEY to enable.)</span>
              )}
            </p>
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-lg bg-brand text-text text-sm font-semibold hover:bg-brand-light transition-colors"
          >
            Send invites
          </button>
        </form>
      </div>

      {/* Invite list */}
      <div>
        <h2 className="font-semibold text-sm mb-4">
          Invites <span className="text-muted font-normal">({invites.length})</span>
        </h2>
        {invites.length === 0 ? (
          <p className="text-sm text-muted">No invites sent yet.</p>
        ) : (
          <div className="space-y-2">
            {invites.map((inv) => (
              <div key={inv.email}
                className="flex items-center justify-between gap-2 px-4 py-2.5 rounded-lg border border-border bg-surface text-sm">
                <span className="font-mono text-xs text-text">{inv.email}</span>
                <span className={`text-xs font-mono px-2 py-0.5 rounded-full border ${inv.accepted
                  ? "text-brand-light border-brand-dim"
                  : "text-muted border-border"}`}>
                  {inv.accepted ? "joined" : "pending"}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
