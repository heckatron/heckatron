import TripProfileRefresh from "./trip-profile-refresh";

// All /trips/* routes require auth and live DB data — never prerender
export const dynamic = "force-dynamic";

export default function TripsLayout({ children }: { children: React.ReactNode }) {
  return <><TripProfileRefresh />{children}</>;
}
