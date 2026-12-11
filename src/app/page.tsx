import Link from "next/link";

/* ─── Icons ────────────────────────────────────────────────── */
function GithubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M12 2C6.477 2 2 6.484 2 12.021c0 4.428 2.865 8.185 6.839 9.504.5.092.682-.217.682-.482 0-.237-.009-.868-.013-1.703-2.782.605-3.369-1.342-3.369-1.342-.454-1.154-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.578.688.48C19.138 20.203 22 16.447 22 12.021 22 6.484 17.523 2 12 2z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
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
          President · Backburner Labs
        </div>

        <h1 className="text-4xl sm:text-6xl font-bold tracking-tight leading-none">
          Taylor Heck
        </h1>

        <p className="text-xl text-muted max-w-xl leading-relaxed">
          Software engineer with 17+ years building safety-critical embedded
          systems, aerospace software, and IoT platforms — now running{" "}
          <a
            href="https://backburnerlabs.io"
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand-light hover:text-chrome transition-colors underline underline-offset-4 decoration-brand-dim"
          >
            Backburner Labs
          </a>
          .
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
            href="https://linkedin.com/in/taylor-heck"
            target="_blank"
            rel="noopener noreferrer"
            className="text-muted hover:text-chrome transition-colors"
            aria-label="LinkedIn"
          >
            <LinkedInIcon />
          </a>
          <a
            href="mailto:taylor@backburnerlabs.io"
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
              I'm a software engineer specializing in embedded systems,
              safety-critical software, and IoT. Over 17 years I've worked
              across aerospace (DO-178B), medical devices (IEC 62304), oil
              &amp; gas, and industrial IoT — from low-level firmware in C/C++
              to full-stack web applications.
            </p>
            <p>
              In 2021 I founded{" "}
              <a
                href="https://backburnerlabs.io"
                target="_blank"
                rel="noopener noreferrer"
                className="text-brand-light hover:text-chrome transition-colors underline underline-offset-2 decoration-brand-dim"
              >
                Backburner Labs
              </a>
              , an engineering services firm that helps companies design,
              build, and ship complex software systems.
            </p>
          </div>
          <div className="space-y-4 text-muted leading-relaxed text-sm">
            <p>
              I hold a B.S. in Software Engineering from the Milwaukee School
              of Engineering and have spent most of my career where the
              software can't just be patched — it has to be right the first
              time.
            </p>
            <p>
              Outside of work I'm usually playing bass — currently through a
              Yamaha in a finish that inspired this site's color palette.
            </p>
          </div>
        </div>
      </section>

      {/* ── Skills ───────────────────────────────────────────── */}
      <section>
        <SectionLabel>Skills</SectionLabel>
        <div className="space-y-5">
          {[
            {
              label: "Systems",
              tags: ["C", "C++", "Embedded Linux", "BLE", "RTOS", "Firmware"],
            },
            {
              label: "Standards",
              tags: ["DO-178B", "IEC 62304", "Agile", "Automated Testing"],
            },
            {
              label: "Web / Cloud",
              tags: ["Node.js", "JavaScript", "TypeScript", "Python", "MySQL", "Redis"],
            },
            {
              label: "Domains",
              tags: ["Aerospace", "Medical Devices", "IoT", "Telecom", "Oil & Gas"],
            },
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

      {/* ── Experience ───────────────────────────────────────── */}
      <section>
        <SectionLabel>Experience</SectionLabel>
        <div className="space-y-0">
          {[
            {
              role: "President",
              company: "Backburner Labs",
              url: "https://backburnerlabs.io",
              period: "2021 – present",
              desc: "Founded and run an engineering services company delivering embedded, IoT, and software solutions across multiple industries.",
            },
            {
              role: "Senior Software Engineer",
              company: "Multi-Tech Systems",
              url: "https://multitech.com",
              period: "2019 – 2021",
              desc: "IoT and industrial telecommunications firmware and platform software.",
            },
            {
              role: "Senior Software Engineer",
              company: "Esterline Avista",
              url: "https://avistainc.com",
              period: "2010 – 2019",
              desc: "Safety-critical aerospace software to DO-178B standards over nine years.",
            },
            {
              role: "Software Engineer",
              company: "Ensco",
              url: "https://enscoplc.com",
              period: "2007 – 2010",
              desc: "Software engineering for the oil and gas industry.",
            },
          ].map(({ role, company, url, period, desc }, i, arr) => (
            <div
              key={company}
              className={`flex gap-5 py-6 ${i < arr.length - 1 ? "border-b border-border" : ""}`}
            >
              {/* Timeline dot */}
              <div className="flex flex-col items-center pt-1">
                <div className="w-2 h-2 rounded-full bg-brand shrink-0" />
                {i < arr.length - 1 && <div className="w-px flex-1 bg-border mt-2" />}
              </div>
              <div className="flex-1 min-w-0 pb-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
                  <div>
                    <span className="font-semibold text-sm text-text">{role}</span>
                    <span className="text-muted text-sm"> · </span>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-brand-light text-sm hover:text-chrome transition-colors"
                    >
                      {company}
                    </a>
                  </div>
                  <span className="text-xs font-mono text-muted tabular-nums">{period}</span>
                </div>
                <p className="text-xs text-muted leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Education */}
        <div className="mt-6 flex gap-5">
          <div className="flex flex-col items-center pt-1">
            <div className="w-2 h-2 rounded-full border border-brand shrink-0" />
          </div>
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
              <div>
                <span className="font-semibold text-sm text-text">B.S. Software Engineering</span>
                <span className="text-muted text-sm"> · </span>
                <a
                  href="https://msoe.edu"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand-light text-sm hover:text-chrome transition-colors"
                >
                  Milwaukee School of Engineering
                </a>
              </div>
              <span className="text-xs font-mono text-muted">2003 – 2007</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Hobbies ──────────────────────────────────────────── */}
      <section>
        <SectionLabel>Beyond the keyboard</SectionLabel>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { icon: "🏹", label: "Bow making",    desc: "Traditional longbows and recurves, hand-shaped from stave to string." },
            { icon: "📷", label: "Photography",   desc: "Landscapes, wildlife, and whatever catches the light on the trail." },
            { icon: "🎒", label: "Backpacking",   desc: "Multi-day trips into the backcountry — the further in, the better." },
            { icon: "🛶", label: "Canoeing",      desc: "Flatwater and moving water, solo and tandem." },
            { icon: "🎯", label: "Shooting",      desc: "Precision rifle and handgun, plus reloading my own ammunition." },
            { icon: "🪵", label: "Woodworking",   desc: "Hand tools, power tools, and figuring out what the wood wants to be." },
            { icon: "🎸", label: "Bass guitar",   desc: "Currently through a Yamaha in a finish that inspired this site." },
            { icon: "🎮", label: "Video games",   desc: "Strategy, RPGs, and the occasional time-sink that justifies a good headset." },
          ].map(({ icon, label, desc }) => (
            <div
              key={label}
              className="group flex flex-col gap-2 p-4 rounded-lg border border-border bg-surface hover:border-brand-dim hover:bg-surface-2 transition-all"
            >
              <span className="text-2xl">{icon}</span>
              <span className="text-xs font-semibold text-text group-hover:text-brand-light transition-colors">
                {label}
              </span>
              <p className="text-xs text-muted leading-relaxed hidden sm:block">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Contact ──────────────────────────────────────────── */}
      <section className="border border-brand-dim rounded-xl bg-surface p-8">
        <SectionLabel>Get in touch</SectionLabel>
        <p className="text-muted text-sm mb-6 max-w-md">
          Have a project that needs embedded expertise, a consulting engagement,
          or just want to talk shop? I'm always open to a conversation.
        </p>
        <div className="flex flex-wrap gap-3">
          <a
            href="mailto:taylor@backburnerlabs.io"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-brand text-text text-sm font-semibold hover:bg-brand-light transition-colors"
          >
            <MailIcon /> Say hello
          </a>
          <a
            href="https://backburnerlabs.io"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded border border-border text-muted text-sm font-semibold hover:border-brand-dim hover:text-text transition-colors"
          >
            Backburner Labs <ArrowIcon />
          </a>
        </div>
      </section>

    </div>
  );
}
