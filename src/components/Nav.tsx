"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signIn, signOut } from "next-auth/react";

const links = [
  { href: "/",          label: "Home" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/blog",      label: "Blog" },
  { href: "/trips",     label: "Trips" },
];

export default function Nav() {
  const pathname = usePathname();
  const { data: session, status } = useSession();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-bg/90 backdrop-blur-md">
      <nav className="max-w-4xl mx-auto px-6 h-14 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="font-mono text-sm font-semibold tracking-widest uppercase text-brand-light hover:text-chrome transition-colors shrink-0"
        >
          heckatron
        </Link>

        <ul className="flex items-center gap-1 overflow-x-auto">
          {links.map(({ href, label }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  className={`
                    whitespace-nowrap px-3 py-1.5 rounded text-sm font-medium transition-colors
                    ${active
                      ? "bg-brand-dim text-brand-light"
                      : "text-muted hover:text-text hover:bg-surface-2"
                    }
                  `}
                >
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="shrink-0">
          {status === "loading" ? null : session?.user ? (
            <div className="flex items-center gap-2">
              {session.user.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={session.user.image} alt="" className="w-7 h-7 rounded-full border border-border" />
              ) : (
                <span className="w-7 h-7 rounded-full bg-brand-dim flex items-center justify-center text-xs font-bold text-brand-light">
                  {(session.user.name ?? session.user.email ?? "?")[0].toUpperCase()}
                </span>
              )}
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="text-xs text-muted hover:text-text transition-colors"
              >
                Sign out
              </button>
            </div>
          ) : (
            <button
              onClick={() => signIn("google", { callbackUrl: "/trips" })}
              className="px-3 py-1.5 rounded text-xs font-medium text-muted hover:text-text hover:bg-surface-2 transition-colors"
            >
              Sign in
            </button>
          )}
        </div>
      </nav>
    </header>
  );
}
