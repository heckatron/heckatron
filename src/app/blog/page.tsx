import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Blog — Taylor Heck",
  description: "Writing by Taylor Heck on embedded systems, software engineering, and things worth documenting.",
};

type Post = {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  tags: string[];
};

/* Replace with real DB query once posts exist */
const posts: Post[] = [
  {
    slug: "hello-world",
    title: "Hello, world",
    date: "2026-12-10",
    excerpt: "Most of my career has lived in the parts of software that don't have a UI. Seventeen years of firmware, avionics, and medical devices — and now a personal site.",
    tags: ["meta", "embedded", "web"],
  },
];

export default function BlogPage() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-16">

      {/* Header */}
      <div className="mb-14">
        <p className="text-xs font-mono uppercase tracking-widest text-brand mb-3">Blog</p>
        <h1 className="font-serif text-5xl tracking-tight mb-4">Writing</h1>
        <p className="text-muted max-w-lg leading-relaxed text-base">
          Notes on software, systems, tools, and anything else worth writing
          down long-form.
        </p>
      </div>

      {/* Posts */}
      <div className="space-y-px">
        {posts.map((post) => (
          <Link
            key={post.slug}
            href={`/blog/${post.slug}`}
            className="group flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-6 py-5 border-b border-border hover:bg-surface-2/50 -mx-4 px-4 rounded transition-colors"
          >
            {/* Date */}
            <time className="shrink-0 text-xs font-mono text-muted tabular-nums sm:w-24">
              {new Date(post.date).toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
            </time>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-semibold group-hover:text-brand-light transition-colors mb-1">
                {post.title}
              </h2>
              <p className="text-base text-muted leading-relaxed line-clamp-2">{post.excerpt}</p>
              {post.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {post.tags.map((t) => (
                    <span key={t} className="text-xs font-mono px-1.5 py-0 rounded-sm bg-surface-2 text-muted border border-border">
                      {t}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Arrow */}
            <span className="hidden sm:block text-muted group-hover:text-brand-light transition-colors text-xs">→</span>
          </Link>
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
