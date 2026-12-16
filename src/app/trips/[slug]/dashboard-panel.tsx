import type { ReactNode } from "react";

export function DashboardPanel({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="min-w-0 scroll-mt-24 rounded-xl border border-border bg-surface p-4 sm:p-6">
      <header className="mb-5 flex items-center gap-3">
        <h2 id={`${id}-title`} className="section-title">{title}</h2>
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
      </header>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

export function AddEntry({ label, children }: { label: string; children: ReactNode }) {
  return (
    <details className="group rounded-xl border border-border bg-surface">
      <summary className="flex cursor-pointer list-none items-center gap-2 px-5 py-4 text-sm font-semibold text-muted hover:text-text">
        <span aria-hidden="true" className="group-open:hidden">+</span><span aria-hidden="true" className="hidden group-open:inline">−</span> {label}
      </summary>
      <div className="border-t border-border px-5 pb-5 pt-4">{children}</div>
    </details>
  );
}
