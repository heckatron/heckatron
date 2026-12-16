'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import pool from '@/lib/pool';
import { requireTripAccess } from '@/lib/trip-access';
import { calendarHref, readCalendarEvent } from '@/lib/trip-calendar';

export async function createCalendarEvent(tripId: number, form: FormData) {
  const { userId, slug } = await requireTripAccess(tripId);
  const { date, title, details } = readCalendarEvent(form);
  const { rows } = await pool.query<{id: number}>(
    `INSERT INTO "TripCalendarEvent" ("tripId", "authorId", "eventDate", title, details)
     VALUES ($1, $2, $3::date, $4, $5) RETURNING id`, [tripId, userId, date, title, details],
  );
  revalidatePath(`/trips/${encodeURIComponent(slug)}`);
  redirect(calendarHref(slug, date.slice(0, 7), `event-${rows[0].id}`));
}

export async function deleteCalendarEvent(tripId: number, eventId: number) {
  const { slug, isPlanner } = await requireTripAccess(tripId);
  if (!isPlanner) throw new Error('Only the trip organizer can delete events.');
  await pool.query(`DELETE FROM "TripCalendarEvent" WHERE id = $1 AND "tripId" = $2`, [eventId, tripId]);
  revalidatePath(`/trips/${encodeURIComponent(slug)}`);
}
