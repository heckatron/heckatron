import test from 'node:test';
import assert from 'node:assert/strict';
import { calendarMonth, dateLabel, isEventDate, readCalendarEvent, calendarHref } from '../src/lib/trip-calendar.ts';

test('Sunday-first grid covers full weeks, includes leap day and aligns weekday labels', () => {
  const leap = calendarMonth('2024-02');
  assert.deepEqual(leap.cells.slice(0, 5), [null, null, null, null, '2024-02-01']);
  assert.deepEqual(leap.cells.slice(-3), ['2024-02-29', null, null]);
  assert.equal(leap.cells.length, 35);
  assert.equal(calendarMonth('2021-02').cells.filter(Boolean).length, 28);
  assert.equal(calendarMonth('2020-08').cells.length, 42);
  assert.equal(calendarMonth('2026-02').cells.length, 28);
});

test('month navigation crosses year boundaries but never leaves valid ISO years', () => {
  assert.equal(calendarMonth('2025-01').previous, '2024-12');
  assert.equal(calendarMonth('2025-12').next, '2026-01');
  assert.equal(calendarMonth('0001-01').previous, null);
  assert.equal(calendarMonth('9999-12').next, null);
  assert.equal(calendarMonth('0099-12').next, '0100-01');
});

test('invalid or missing month falls back to the current UTC month', () => {
  for (const candidate of [undefined, '', '2024-13', '2024-1', '0000-02', '2024-01-05']) {
    assert.equal(calendarMonth(candidate, new Date('2024-03-31T23:59:59-04:00')).month, '2024-04');
  }
  assert.equal(dateLabel('2024-03-10'), 'Sunday, March 10, 2024');
});

test('dates must be real, exact Gregorian dates', () => {
  for (const date of ['2024-02-29', '2000-02-29', '0099-12-31']) assert.ok(isEventDate(date));
  for (const date of ['2023-02-29', '1900-02-29', '2024-04-31', '2024-01-00', '2024-2-01', '2024-01-01Z', null]) assert.equal(isEventDate(date), false);
});

test('submission trims text and enforces the same limits as the form', () => {
  const form = new FormData();
  form.set('date', '2025-06-01');
  form.set('title', '  Portage  ');
  assert.deepEqual(readCalendarEvent(form), {date: '2025-06-01', title: 'Portage', details: ''});
  form.set('details', 'x'.repeat(1501));
  assert.throws(() => readCalendarEvent(form), /details/);
  form.delete('details');
  for (const title of ['  ', 'x'.repeat(121)]) {
    form.set('title', title);
    assert.throws(() => readCalendarEvent(form), /title/);
  }
  form.set('date', '2025-02-30');
  assert.throws(() => readCalendarEvent(form), /date/);
});

test('navigation encodes the slug and lands on the selected event', () => {
  assert.equal(calendarHref('camp & lake', '2025-06', 'event-42'), '/trips/camp%20%26%20lake?month=2025-06#event-42');
});
