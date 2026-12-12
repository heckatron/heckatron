import { clerkMiddleware } from "@clerk/nextjs/server";

// Bare middleware — routes are public by default.
// Protect individual pages/actions with `await auth.protect()`.
export default clerkMiddleware();

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
