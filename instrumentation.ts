// Next.js instrumentation hook — runs once on server startup
// https://nextjs.org/docs/app/building-your-application/optimizing/instrumentation

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    if (process.env.DATABASE_URL && !process.env.DATABASE_URL.includes("placeholder")) {
      const { initTripSchema } = await import("./src/lib/init-db");
      await initTripSchema().catch((err) =>
        console.warn("[init-db] schema init skipped:", err.message)
      );
    }
  }
}
