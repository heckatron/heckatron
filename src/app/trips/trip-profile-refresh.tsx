"use client";

import { useEffect, useRef } from "react";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";

export default function TripProfileRefresh() {
  const { user } = useUser();
  const router = useRouter();
  const profile = user ? JSON.stringify([user.id, user.firstName, user.lastName]) : null;
  const previous = useRef<string | null>(null);
  useEffect(() => {
    if (profile && previous.current && previous.current !== profile) router.refresh();
    previous.current = profile;
  }, [profile, router]);
  useEffect(() => {
    // Hosted profile edits may happen in another tab, outside this Clerk client.
    const onReturn = () => { if (document.visibilityState === "visible") router.refresh(); };
    document.addEventListener("visibilitychange", onReturn);
    return () => document.removeEventListener("visibilitychange", onReturn);
  }, [router]);
  return null;
}
