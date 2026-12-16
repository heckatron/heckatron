export const calendarSchema: string[] = [
  `CREATE TABLE IF NOT EXISTS "TripCalendarEvent" (
    id SERIAL PRIMARY KEY,
    "tripId" INTEGER NOT NULL REFERENCES "Trip"(id) ON DELETE CASCADE,
    "authorId" INTEGER REFERENCES "User"(id) ON DELETE SET NULL,
    "eventDate" DATE NOT NULL,
    title VARCHAR(120) NOT NULL CHECK (length(trim(title)) > 0),
    details VARCHAR(1500) NOT NULL DEFAULT ''
  )`,
  `CREATE INDEX IF NOT EXISTS "TripCalendarEvent_trip_date" ON "TripCalendarEvent" ("tripId", "eventDate", id)`,
];

const validMonth = /^(?!0000)\d{4}-(0[1-9]|1[0-2])$/;
const dateFormat = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', dateStyle: 'full' });
const monthFormat = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'long', year: 'numeric' });
const midnight = (iso: string) => new Date(`${iso}T00:00:00Z`);
export const dateLabel = (iso: string) => dateFormat.format(midnight(iso));

export function isEventDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || !validMonth.test(value.slice(0, 7))) return false;
  const date = midnight(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function calendarMonth(requested?: string, today = new Date()) {
  const current = today.toISOString().slice(0, 10);
  const month = requested && validMonth.test(requested) ? requested : current.slice(0, 7);
  const first = `${month}-01`;
  const start = midnight(first);
  const end = midnight(first);
  end.setUTCMonth(end.getUTCMonth() + 1, 0);
  const last = end.toISOString().slice(0, 10);
  const days = Array.from({ length: end.getUTCDate() }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`);
  const cells: (string | null)[] = [...Array(start.getUTCDay()).fill(null), ...days, ...Array(6 - end.getUTCDay()).fill(null)];
  const adjacent = (offset: number) => {
    const d = midnight(first);
    d.setUTCMonth(d.getUTCMonth() + offset);
    return d.getUTCFullYear() < 1 || d.getUTCFullYear() > 9999 ? null : d.toISOString().slice(0, 7);
  };
  return { month, label: monthFormat.format(start), first, last, current, cells, previous: adjacent(-1), next: adjacent(1) };
}

export function readCalendarEvent(form: FormData) {
  const date = form.get('date');
  const rawTitle = form.get('title');
  const rawDetails = form.get('details') ?? '';
  if (!isEventDate(date)) throw new Error('Choose a valid event date.');
  if (typeof rawTitle !== 'string' || !rawTitle.trim() || rawTitle.trim().length > 120) throw new Error('Enter an event title of 1–120 characters.');
  if (typeof rawDetails !== 'string' || rawDetails.trim().length > 1500) throw new Error('Limit event details to 1500 characters.');
  return { date, title: rawTitle.trim(), details: rawDetails.trim() };
}

export function calendarHref(slug: string, month: string, anchor = 'calendar') {
  return `/trips/${encodeURIComponent(slug)}?month=${encodeURIComponent(month)}#${anchor}`;
}
