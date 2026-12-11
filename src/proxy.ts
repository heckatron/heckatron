import { auth } from "@/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const isTrips = req.nextUrl.pathname.startsWith("/trips");
  if (isTrips && !req.auth) {
    const signIn = new URL("/signin", req.url);
    signIn.searchParams.set("callbackUrl", req.nextUrl.pathname);
    return NextResponse.redirect(signIn);
  }
});

export const config = {
  matcher: ["/trips/:path*"],
};
