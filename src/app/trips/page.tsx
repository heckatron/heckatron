import { auth } from "@clerk/nextjs/server";
import { getOrCreateDbUser } from "@/lib/clerk-user";
import { redirect } from "next/navigation";
import Link from "next/link";
import pool from "@/lib/pool";
import type { Trip } from "@/lib/trip-types";
import { createTrip } from "./[slug]/actions";

const TRIP_META = {
  bwca:   { icon: "🌲", label: "BWCA",            color: "text-brand-light" },
  gaming: { icon: "🎮", label: "Gaming Weekend",   color: "text-chrome" },
};

export default async function TripsPage() {
  try {
  const { userId: clerkUserId } = await auth.protect();
  const dbUser = await getOrCreateDbUser(clerkUserId);
  const userId = dbUser.id;
  const userEmail = dbUser.email;
  const isGlobalOrg = userEmail === process.env.ORGANIZER_EMAIL;

  // Fetch trips this user is a member of
  const { rows: trips } = await pool.query<Trip & { memberCount: number }>(
    `SELECT t.*,
            (SELECT COUNT(*) FROM "TripMember" m WHERE m."tripId" = t.id) AS "memberCount"
     FROM "Trip" t
     JOIN "TripMember" m ON m."tripId" = t.id AND m."userId" = $1
     ORDER BY t.year DESC, t.type`,
    [userId]
  );

  return (
    <div className="max-w-4xl mx-auto px-6 py-16">
      <div className="flex items-start justify-between mb-10 gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-brand mb-2">Trips</p>
          <h1 className="text-4xl font-bold tracking-tight">My trips</h1>
        </div>
        {isGlobalOrg && (
          <Link
            href="/trips/new"
            className="shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-brand text-text text-sm font-semibold hover:bg-brand-light transition-colors mt-2"
          >
            + New trip
          </Link>
        )}
      </div>

      {trips.length === 0 ? (
        <div className="py-20 text-center border border-dashed border-border rounded-xl">
          <p className="text-muted text-sm">No trips yet.</p>
          {isGlobalOrg && (
            <Link
              href="/trips/new"
              className="inline-flex items-center gap-2 mt-4 px-5 py-2.5 rounded-lg bg-brand text-text text-sm font-semibold hover:bg-brand-light transition-colors"
            >
              Create your first trip
            </Link>
          )}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {trips.map((trip) => {
            const meta = TRIP_META[trip.type as keyof typeof TRIP_META] ?? TRIP_META.bwca;
            return (
              <Link
                key={trip.id}
                href={`/trips/${trip.slug}`}
                className="group block p-6 rounded-xl border border-border bg-surface hover:border-brand-dim hover:bg-surface-2 transition-all"
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <span className="text-2xl">{meta.icon}</span>
                  <span className="text-xs font-mono text-muted">{trip.year}</span>
                </div>
                <h2 className={`font-bold text-lg mb-1 group-hover:${meta.color} transition-colors`}>
                  {trip.name}
                </h2>
                {trip.description && (
                  <p className="text-xs text-muted leading-relaxed line-clamp-2 mb-3">
                    {trip.description}
                  </p>
                )}
                <p className="text-xs text-muted font-mono">
                  {Number(trip.memberCount)} member{Number(trip.memberCount) !== 1 ? "s" : ""}
                </p>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    const stack = err instanceof Error ? err.stack ?? "" : "";
    console.error("[trips/page] render error:", msg, stack);
    return (
      <div className="max-w-2xl mx-auto px-6 py-16 font-mono text-sm">
        <p className="text-chrome mb-2">⚠ Trips page error (temporary debug view)</p>
        <pre className="text-xs text-text bg-surface p-4 rounded-lg overflow-auto whitespace-pre-wrap border border-border">
          {msg}{"\n\n"}{stack}
        </pre>
      </div>
    );
  }
}
