import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Portfolio — heckatron",
  description: "Projects and work by heckatron.",
};

type Project = {
  title: string;
  desc: string;
  tags: string[];
  href?: string;
  status: "live" | "wip" | "archived";
};

const projects: Project[] = [
  {
    title: "heckatron.com",
    desc: "Personal site built with Next.js 16, Prisma 8, and PostgreSQL. Deployed on Railway with a custom domain.",
    tags: ["Next.js", "Prisma", "PostgreSQL", "Railway", "TypeScript"],
    href: "https://github.com/heckatron/heckatron",
    status: "live",
  },
  {
    title: "More projects coming",
    desc: "This section grows over time. Each entry here is something I actually shipped or am actively working on.",
    tags: [],
    status: "wip",
  },
];

const statusStyles: Record<Project["status"], string> = {
  live:     "text-brand-light border-brand-dim",
  wip:      "text-chrome border-chrome/30",
  archived: "text-muted border-border",
};

export default function PortfolioPage() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-16">

      {/* Header */}
      <div className="mb-14">
        <p className="text-xs font-mono uppercase tracking-widest text-brand mb-3">Portfolio</p>
        <h1 className="text-4xl font-bold tracking-tight mb-4">Things I've built</h1>
        <p className="text-muted max-w-lg leading-relaxed text-sm">
          A selection of projects — personal, professional, and open-source.
          Source code linked where available.
        </p>
      </div>

      {/* Grid */}
      <div className="grid sm:grid-cols-2 gap-5">
        {projects.map((p) => (
          <div
            key={p.title}
            className="group flex flex-col p-6 rounded-xl border border-border bg-surface hover:border-brand-dim hover:bg-surface-2 transition-all"
          >
            <div className="flex items-start justify-between gap-2 mb-3">
              <h2 className="font-semibold text-sm group-hover:text-brand-light transition-colors">
                {p.title}
              </h2>
              <span className={`shrink-0 text-xs font-mono px-2 py-0.5 rounded-full border ${statusStyles[p.status]}`}>
                {p.status}
              </span>
            </div>

            <p className="text-xs text-muted leading-relaxed flex-1 mb-4">{p.desc}</p>

            {p.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-4">
                {p.tags.map((t) => (
                  <span key={t} className="text-xs font-mono px-2 py-0.5 rounded-sm bg-surface-3 text-muted border border-border">
                    {t}
                  </span>
                ))}
              </div>
            )}

            {p.href && (
              <a
                href={p.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-mono text-brand hover:text-brand-light transition-colors"
              >
                View source →
              </a>
            )}
          </div>
        ))}
      </div>

      {/* Back link */}
      <div className="mt-12">
        <Link href="/" className="text-sm text-muted hover:text-brand-light font-mono transition-colors">
          ← Back home
        </Link>
      </div>
    </div>
  );
}
