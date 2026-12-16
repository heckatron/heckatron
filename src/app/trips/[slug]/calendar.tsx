import Link from 'next/link';
import pool from '@/lib/pool';
import { calendarMonth, calendarHref, dateLabel } from '@/lib/trip-calendar';
import { createCalendarEvent, deleteCalendarEvent } from './calendar-actions';

type Props = { tripId: number; slug: string; isPlanner: boolean; month?: string };
type CalendarEvent = { id: number; date: string; title: string; details: string };
const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const field = 'mt-1 block w-full min-w-0 rounded-lg border border-border-2 bg-surface-2 px-3 py-2 text-text';
const navLink = 'inline-flex min-h-11 items-center px-2 text-sm text-brand-light underline underline-offset-4';

export async function TripCalendar({ tripId, slug, isPlanner, month }: Props) {
  const view = calendarMonth(month);
  const { rows: events } = await pool.query<CalendarEvent>(
    `SELECT id, to_char("eventDate", 'YYYY-MM-DD') AS date, title, details FROM "TripCalendarEvent"
     WHERE "tripId" = $1 AND "eventDate" BETWEEN $2::date AND $3::date ORDER BY "eventDate", id`,
    [tripId, view.first, view.last],
  );
  const byDate = new Map<string, CalendarEvent[]>();
  for (const event of events) {
    const day = byDate.get(event.date);
    if (day) day.push(event); else byDate.set(event.date, [event]);
  }
  return (
    <section id="calendar" aria-labelledby="calendar-title" className="min-w-0 space-y-5 rounded-xl border border-border bg-surface p-3 sm:p-6">
      <header>
        <h2 id="calendar-title" className="text-xl font-semibold">Trip calendar</h2>
        <p className="mt-1 text-sm text-muted">Add a date to the shared itinerary. Select a highlighted day to read its events.</p>
      </header>
      <div className="flex flex-wrap items-center justify-between gap-x-3">
        <h3 className="text-lg font-semibold">{view.label}</h3>
        <nav aria-label="Calendar months" className="flex flex-wrap gap-1">
          {view.previous && <Link className={navLink} aria-label="Previous month" href={calendarHref(slug, view.previous)}>← Previous</Link>}
          <Link className={navLink} href={calendarHref(slug, view.current.slice(0, 7))}>This month</Link>
          {view.next && <Link className={navLink} aria-label="Next month" href={calendarHref(slug, view.next)}>Next →</Link>}
        </nav>
      </div>
      <table className="w-full table-fixed border-collapse text-center text-sm tabular-nums">
        <caption className="sr-only">{view.label} trip calendar</caption>
        <thead><tr>{weekdays.map(day => <th key={day} scope="col" className="pb-2 text-xs text-muted"><span aria-hidden="true">{day.slice(0, 2)}</span><span className="sr-only">{day}</span></th>)}</tr></thead>
        <tbody>{Array.from({ length: view.cells.length / 7 }, (_, week) => (
          <tr key={week}>{view.cells.slice(week * 7, week * 7 + 7).map((date, index) => {
            const items = date && byDate.get(date);
            return <td key={index} className="h-12 border border-border p-0">
              {date && (items ? <a href={`#event-${items[0].id}`} className="flex min-h-11 flex-col items-center justify-center bg-brand-dim font-bold text-brand-light underline" aria-label={`${dateLabel(date)}: ${items.length} ${items.length === 1 ? 'event' : 'events'}`} aria-current={date === view.current ? 'date' : undefined}>
                {Number(date.slice(-2))}<span aria-hidden="true" className="text-xs leading-none">•</span>
              </a> : <time dateTime={date} aria-current={date === view.current ? 'date' : undefined} className={date === view.current ? 'font-bold text-chrome' : undefined}>{Number(date.slice(-2))}</time>)}
            </td>;
          })}</tr>
        ))}</tbody>
      </table>
      <div>
        <h3 className="font-semibold">Events in {view.label}</h3>
        {!events.length && <p className="mt-2 text-sm text-muted">No events scheduled this month.</p>}
        {!!events.length && <ol className="mt-2 divide-y divide-border">{events.map(event => (
          <li key={event.id} id={`event-${event.id}`} tabIndex={-1} className="flex flex-wrap items-start justify-between gap-2 py-3">
            <div className="min-w-0 flex-1 basis-48 break-words">
              <time dateTime={event.date} className="text-xs text-chrome">{dateLabel(event.date)}</time>
              <h4 className="font-semibold">{event.title}</h4>
              {event.details && <p className="mt-1 whitespace-pre-wrap text-sm text-muted">{event.details}</p>}
            </div>
            {isPlanner && <form action={deleteCalendarEvent.bind(null, tripId, event.id)}><button className="min-h-11 px-2 text-sm text-muted underline hover:text-text" aria-label={`Delete ${event.title} on ${dateLabel(event.date)}`}>Delete</button></form>}
          </li>
        ))}</ol>}
      </div>
      <details className="rounded-lg border border-border-2">
        <summary className="cursor-pointer p-3 font-semibold text-brand-light">Add a dated event</summary>
        <form action={createCalendarEvent.bind(null, tripId)} className="grid gap-3 px-3 pb-4 text-sm">
          <label>Event title<input name="title" required maxLength={120} pattern=".*\S.*" className={field} /></label>
          <label>Date<input type="date" name="date" min="0001-01-01" max="9999-12-31" defaultValue={view.current.startsWith(view.month) ? view.current : view.first} required className={`${field} [color-scheme:dark]`} /></label>
          <label>Details (optional)<textarea name="details" maxLength={1500} rows={3} className={field} /></label>
          <button className="min-h-11 justify-self-start rounded-lg bg-brand px-4 py-2 font-semibold hover:bg-brand-light">Add event</button>
        </form>
      </details>
    </section>
  );
}
