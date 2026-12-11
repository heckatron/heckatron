import Link from "next/link";

/* ─── Inline SVG icons (no extra dep) ──────────────────────── */
function GithubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M12 2C6.477 2 2 6.484 2 12.021c0 4.428 2.865 8.185 6.839 9.504.5.092.682-.217.682-.482 0-.237-.009-.868-.013-1.703-2.782.605-3.369-1.342-3.369-1.342-.454-1.154-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.203 22 16.447 22 12.021 22 6.484 17.523 2 12 2z" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25H4.5a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0-9.75 6.75L2.25 6.75" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-4 h-4">
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
    </svg>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-sm text-xs font-mono font-medium bg-surface-2 text-muted border border-border hover:border-brand hover:text-brand-light transition-colors">
      {children}
    </span>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3 mb-6">
      <span className="text-xs font-mono uppercase tracking-widest text-brand">{children}</span>
      <div className="flex-1 h-px bg-border" />
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-16 space-y-24">

      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-brand-dim bg-brand-dim/40 text-xs font-mono text-brand-light">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-light opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-brand" />
          </span>
          open to opportunities
        </div>

        <h1 className="text-4xl sm:text-6xl font-bold tracking-tight leading-none">
          heckatron
        </h1>

        <p className="text-xl text-muted max-w-xl leading-relaxed">
          Software engineer. I build things for the web — occasionally for fun,
          usually for people who need them to work.
        </p>

        <div className="flex flex-wrap items-center gap-4 pt-2">
          <Link
            href="/portfolio"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-brand text-text text-sm font-semibold hover:bg-brand-light transition-colors"
          >
            View portfolio <ArrowIcon />
          </Link>
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded border border-border text-muted text-sm font-semibold hover:border-brand-dim hover:text-text transition-colors"
          >
            Read the blog
          </Link>
        </div>

        <div className="flex items-center gap-4 pt-1">
          <a
            href="https://github.com/heckatron"
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted hover:text-chrome transition-colors"
            aria-label="GitHub"
          >
            <GithubIcon />
          </a>
          <a
            href="mailto:hey@heckatron.com"
            className="text-muted hover:text-chrome transition-colors"
            aria-label="Email"
          >
            <MailIcon />
          </a>
        </div>
      </section>

      {/* ── About ────────────────────────────────────────────── */}
      <section>
        <SectionLabel>About</SectionLabel>
        <div className="grid sm:grid-cols-2 gap-8">
          <div className="space-y-4 text-muted leading-relaxed text-sm">
            <p>
              I'm a full-stack engineer with a focus on web applications,
              developer tooling, and anything that makes complex systems feel
              simple to the people using them.
            </p>
            <p>
              When I'm not writing code, I'm usually playing bass — currently
              through a Yamaha in a finish that inspired this very website.
            </p>
          </div>
          <div className="space-y-4 text-muted leading-relaxed text-sm">
            <p>
              I care about clean architecture, honest trade-offs, and shipping
              things that actually work in production — not just in demos.
            </p>
            <p>
              This site is a living document: profile, portfolio, and a place
              to write about things I find interesting.
            </p>
          </div>
        </div>
      </section>

      {/* ── Skills ───────────────────────────────────────────── */}
      <section>
        <SectionLabel>Skills</SectionLabel>
        <div className="space-y-5">
          {[
            { label: "Languages",     tags: ["TypeScript", "Rust", "Python", "SQL", "Bash"] },
            { label: "Frontend",      tags: ["React", "Next.js", "Tailwind CSS", "Radix UI"] },
            { label: "Backend",       tags: ["Node.js", "Prisma", "PostgreSQL", "REST", "GraphQL"] },
            { label: "Infrastructure",tags: ["Railway", "Docker", "GitHub Actions", "Linux"] },
          ].map(({ label, tags }) => (
            <div key={label} className="flex gap-4 items-start">
              <span className="w-28 shrink-0 text-xs font-mono text-brand pt-0.5 uppercase tracking-wide">
                {label}
              </span>
              <div className="flex flex-wrap gap-2">
                {tags.map((t) => <Tag key={t}>{t}</Tag>)}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Recent work ──────────────────────────────────────── */}
      <section>
        <SectionLabel>Recent work</SectionLabel>
        <div className="grid sm:grid-cols-2 gap-4">
          {[
            {
              title: "heckatron.com",
              desc: "This site — Next.js, Prisma 8, PostgreSQL, deployed on Railway.",
              href: "https://github.com/heckatron/heckatron",
              tag: "open source",
            },
            {
              title: "More coming soon",
              desc: "Portfolio is a work in progress. Check back or watch the GitHub.",
              href: "/portfolio",
              tag: "in progress",
            },
          ].map(({ title, desc, href, tag }) => (
            <a
              key={title}
              href={href}
              target={href.startsWith("http") ? "_blank" : undefined}
              rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
              className="group block p-5 rounded-lg border border-border bg-surface hover:border-brand-dim hover:bg-surface-2 transition-all"
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <h3 className="font-semibold text-sm group-hover:text-brand-light transition-colors">
                  {title}
                </h3>
                <span className="shrink-0 text-xs font-mono text-brand px-2 py-0.5 rounded-full border border-brand-dim">
                  {tag}
                </span>
              </div>
              <p className="text-xs text-muted leading-relaxed">{desc}</p>
            </a>
          ))}
        </div>
        <div className="mt-4">
          <Link
            href="/portfolio"
            className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-brand-light transition-colors font-mono"
          >
            All projects <ArrowIcon />
          </Link>
        </div>
      </section>

      {/* ── Contact ──────────────────────────────────────────── */}
      <section className="border border-brand-dim rounded-xl bg-surface p-8">
        <SectionLabel>Get in touch</SectionLabel>
        <p className="text-muted text-sm mb-6 max-w-md">
          Have something interesting to work on? I'm always open to a conversation.
        </p>
        <a
          href="mailto:hey@heckatron.com"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-brand text-text text-sm font-semibold hover:bg-brand-light transition-colors"
        >
          <MailIcon /> Say hello
        </a>
      </section>

    </div>
  );
}
