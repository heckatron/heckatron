import Link from "next/link";

export default function NotFound() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-32 flex flex-col items-center text-center gap-6">
      <p className="text-xs font-mono uppercase tracking-widest text-brand">404</p>
      <h1 className="text-4xl font-bold tracking-tight">Page not found</h1>
      <p className="text-muted max-w-sm leading-relaxed text-sm">
        That URL doesn't exist. It may have moved, or you may have followed a
        stale link.
      </p>
      <Link
        href="/"
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-brand text-text text-sm font-semibold hover:bg-brand-light transition-colors"
      >
        ← Back home
      </Link>
    </div>
  );
}
