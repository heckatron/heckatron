export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-8 p-8">
      <div className="text-center">
        <h1 className="text-5xl font-bold tracking-tight mb-3">heckatron</h1>
        <p className="text-lg text-gray-500">Next.js · Prisma · PostgreSQL · Railway</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full max-w-2xl text-sm">
        <a
          href="/api/health"
          className="rounded-xl border border-gray-200 p-5 hover:bg-gray-50 transition-colors"
        >
          <h2 className="font-semibold mb-1">Health ↗</h2>
          <p className="text-gray-500">GET /api/health — service status</p>
        </a>
        <a
          href="https://github.com/heckatron/heckatron"
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-xl border border-gray-200 p-5 hover:bg-gray-50 transition-colors"
        >
          <h2 className="font-semibold mb-1">Source ↗</h2>
          <p className="text-gray-500">github.com/heckatron/heckatron</p>
        </a>
        <a
          href="https://railway.com"
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-xl border border-gray-200 p-5 hover:bg-gray-50 transition-colors"
        >
          <h2 className="font-semibold mb-1">Deploy ↗</h2>
          <p className="text-gray-500">Hosted on Railway</p>
        </a>
      </div>
    </main>
  );
}
