import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { getOrCreateDbUser } from "@/lib/clerk-user";
import { redirect } from "next/navigation";
import { createTrip } from "../[slug]/actions";

export default async function NewTripPage() {
  const { userId: clerkUserId } = await auth.protect();
  const dbUser = await getOrCreateDbUser(clerkUserId, true);
  if (dbUser.email !== process.env.ORGANIZER_EMAIL) redirect("/trips");

  return (
    <div className="max-w-2xl mx-auto px-6 py-16">
      <div className="mb-8">
        <Link href="/trips" className="text-xs font-mono text-muted hover:text-brand-light transition-colors">
          ← My trips
        </Link>
      </div>
      <p className="text-xs font-mono uppercase tracking-widest text-brand mb-3">New trip</p>
      <h1 className="text-3xl font-bold tracking-tight mb-8">Create a trip</h1>

      <form action={createTrip} className="space-y-5">
        <div>
          <label className="block text-xs font-mono uppercase tracking-wide text-muted mb-1.5">Trip name</label>
          <input
            name="name"
            required
            placeholder="e.g. BWCA 2027"
            className="w-full px-3 py-2 rounded-lg bg-surface border border-border text-text text-sm placeholder:text-muted focus:outline-none focus:border-brand"
          />
        </div>

        <div>
          <label className="block text-xs font-mono uppercase tracking-wide text-muted mb-1.5">Type</label>
          <div className="flex gap-3">
            {[
              { value: "bwca",   label: "🌲 BWCA" },
              { value: "gaming", label: "🎮 Gaming Weekend" },
            ].map(({ value, label }) => (
              <label key={value} className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="type" value={value} required
                  className="accent-brand"
                  defaultChecked={value === "bwca"}
                />
                <span className="text-sm">{label}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-mono uppercase tracking-wide text-muted mb-1.5">Year</label>
          <input
            name="year"
            type="number"
            required
            defaultValue={new Date().getFullYear() + 1}
            min={2024}
            max={2040}
            className="w-32 px-3 py-2 rounded-lg bg-surface border border-border text-text text-sm focus:outline-none focus:border-brand"
          />
        </div>

        <div>
          <label className="block text-xs font-mono uppercase tracking-wide text-muted mb-1.5">
            Description <span className="text-muted/50">(optional)</span>
          </label>
          <textarea
            name="description"
            rows={3}
            placeholder="A brief description of this trip..."
            className="w-full px-3 py-2 rounded-lg bg-surface border border-border text-text text-sm placeholder:text-muted focus:outline-none focus:border-brand resize-y"
          />
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-brand text-text text-sm font-semibold hover:bg-brand-light transition-colors"
        >
          Create trip →
        </button>
      </form>
    </div>
  );
}
