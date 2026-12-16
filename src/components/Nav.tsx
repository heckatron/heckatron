"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useUser, UserButton, SignInButton } from "@clerk/nextjs";

const links = [
  { href: "/",          label: "Home" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/blog",      label: "Blog" },
  { href: "/trips",     label: "Trips" },
];

export default function Nav() {
  const pathname = usePathname();
  const { user, isLoaded } = useUser();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface">
      <nav className="site-nav">
        <Link
          href="/"
          className="font-mono text-sm font-semibold tracking-widest uppercase text-brand-light hover:text-chrome transition-colors shrink-0"
        >
          <span aria-hidden="true" className="compass-mark">✧</span> heckatron
        </Link>

        <ul className="nav-links">
          {links.map(({ href, label }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`block whitespace-nowrap px-3 py-2 rounded text-sm font-medium transition-colors ${
                    active ? "bg-brand-dim text-brand-light" : "text-muted hover:text-text hover:bg-surface-2"
                  }`}
                >
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="shrink-0">
          {!isLoaded ? null : user ? (
            <UserButton />
          ) : (
            <SignInButton mode="redirect">
              <button className="px-3 py-1.5 rounded text-xs font-medium text-muted hover:text-text hover:bg-surface-2 transition-colors">
                Sign in
              </button>
            </SignInButton>
          )}
        </div>
      </nav>
    </header>
  );
}
