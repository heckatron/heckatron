import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

type Post = {
  slug: string;
  title: string;
  date: string;
  tags: string[];
  content: string;
};

/* Swap for real DB/MDX source later */
const posts: Post[] = [
  {
    slug: "hello-world",
    title: "Hello, world",
    date: "2026-12-10",
    tags: ["meta", "next.js", "railway"],
    content: `
This is the first post on heckatron.com. I built this site as a personal home on the web — a profile, a portfolio, and a place to write.

## The stack

- **Next.js 16** with the App Router and TypeScript
- **Prisma 8** (the new PSL-contract ORM — quite different from Prisma 7)
- **PostgreSQL 15** via Railway's managed service
- **Tailwind CSS 4** with custom design tokens pulled from the color of my Yamaha bass

## What comes next

I'll be adding real portfolio entries, more blog posts, and eventually hooking the blog up to a proper CMS or MDX pipeline. For now, posts live in code — simple and fast.

If you're reading this: hello. More soon.
    `.trim(),
  },
];

export async function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);
  if (!post) return {};
  return { title: `${post.title} — heckatron`, description: post.title };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);
  if (!post) notFound();

  const formatted = new Date(post.date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  /* Render ultra-simple markdown — swap for remark/MDX later */
  const html = post.content
    .replace(/^## (.+)$/gm, '<h2 class="text-xl font-bold mt-10 mb-3 text-text">$1</h2>')
    .replace(/\*\*(.+?)\*\*/g, '<strong class="text-text font-semibold">$1</strong>')
    .replace(/^- (.+)$/gm, '<li class="list-disc ml-5">$1</li>')
    .replace(/(<li[^>]*>.*<\/li>\n?)+/g, (m) => `<ul class="space-y-1 my-4">${m}</ul>`)
    .replace(/\n\n/g, '</p><p class="mb-4">');

  return (
    <div className="max-w-2xl mx-auto px-6 py-16">
      {/* Back */}
      <Link
        href="/blog"
        className="inline-flex items-center gap-1.5 text-xs font-mono text-muted hover:text-brand-light transition-colors mb-10"
      >
        ← All posts
      </Link>

      {/* Header */}
      <header className="mb-10">
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <time className="text-xs font-mono text-muted">{formatted}</time>
          {post.tags.map((t) => (
            <span
              key={t}
              className="text-xs font-mono px-2 py-0.5 rounded-sm bg-surface-2 text-muted border border-border"
            >
              {t}
            </span>
          ))}
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">{post.title}</h1>
      </header>

      {/* Body */}
      <article
        className="prose-custom text-muted text-sm leading-7 space-y-4"
        dangerouslySetInnerHTML={{ __html: `<p class="mb-4">${html}</p>` }}
      />

      {/* Footer */}
      <div className="mt-16 pt-8 border-t border-border">
        <Link
          href="/blog"
          className="text-sm text-muted hover:text-brand-light font-mono transition-colors"
        >
          ← Back to blog
        </Link>
      </div>
    </div>
  );
}
