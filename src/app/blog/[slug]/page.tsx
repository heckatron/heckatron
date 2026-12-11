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

const posts: Post[] = [
  {
    slug: "hello-world",
    title: "Hello, world",
    date: "2026-12-10",
    tags: ["meta", "embedded", "web"],
    content: `
Most of my career has lived in the parts of software that don't have a UI.

Seventeen years of firmware, real-time operating systems, safety-critical avionics, medical device software — code that runs on hardware you can hold, in environments where a bug doesn't just cause a bad user experience. It causes a problem.

That background shapes how I think about software: requirements matter, testing is not optional, and "it works on my machine" is never a shipping criterion.

## Why this site

In 2021 I founded Backburner Labs, an engineering services company. I spend most of my time helping other companies solve hard technical problems — but I wanted a place that was mine. Somewhere to write, document projects, and have a presence on the web that isn't a LinkedIn profile.

So here we are.

## The stack

Building a personal site in 2026 is an interesting exercise in restraint. There are approximately one million options. I picked things I actually use or wanted to learn properly:

- **Next.js 16** (App Router) — React server components are genuinely useful once you stop fighting the mental model
- **Prisma 8** — the new PSL-contract ORM is a significant departure from Prisma 7; more on that in a future post
- **PostgreSQL** on Railway — straightforward managed Postgres, no ops overhead
- **Tailwind CSS 4** — the CSS-first approach is a big improvement

The color palette came from my Yamaha bass. Near-black teal for the background, the body's mid-green as the accent, the string hardware's silver for links and icons. Seemed like a reasonable way to make a site feel like mine.

## What comes next

More posts on embedded systems, software engineering practices, and whatever I'm currently working on. Occasional project write-ups when I have something worth documenting.

If you found this and want to talk — email is on the home page.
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
  return {
    title: `${post.title} — Taylor Heck`,
    description: post.content.slice(0, 160) + "…",
  };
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

  // Minimal markdown → HTML (replace with remark/MDX when the blog grows)
  const lines = post.content.split("\n");
  let html = "";
  let inUl = false;

  for (const raw of lines) {
    const line = raw
      .replace(/\*\*(.+?)\*\*/g, '<strong class="text-text font-semibold">$1</strong>');

    if (line.startsWith("## ")) {
      if (inUl) { html += "</ul>"; inUl = false; }
      html += `<h2 class="text-xl font-bold mt-10 mb-3 text-text">${line.slice(3)}</h2>`;
    } else if (line.startsWith("- ")) {
      if (!inUl) { html += '<ul class="list-disc ml-5 space-y-1 my-4">'; inUl = true; }
      html += `<li class="text-sm text-muted leading-relaxed">${line.slice(2)}</li>`;
    } else if (line.trim() === "") {
      if (inUl) { html += "</ul>"; inUl = false; }
    } else {
      if (inUl) { html += "</ul>"; inUl = false; }
      html += `<p class="text-sm text-muted leading-7 mb-4">${line}</p>`;
    }
  }
  if (inUl) html += "</ul>";

  return (
    <div className="max-w-2xl mx-auto px-6 py-16">
      <Link
        href="/blog"
        className="inline-flex items-center gap-1.5 text-xs font-mono text-muted hover:text-brand-light transition-colors mb-10"
      >
        ← All posts
      </Link>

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

      <article dangerouslySetInnerHTML={{ __html: html }} />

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
