// Run with `npm test` (Node 22.18+ reads TypeScript directly)
process.env.TZ = 'Europe/Zagreb';
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  applyFilters, dayOffset, formatAge, formatClock, formatCountdown, formatTimeLeft, gaugeLevel,
  getUpcoming, groupByDay, NO_FILTERS,
  parseScanTime, parseTournaments, uniqueValues,
} from '../src/utils/schedule.ts';

const NOW = new Date('2026-12-21T22:25:00+01:00');
const LIST = parseTournaments([
  { time: '1:00PM', mode: 'Pentathlon', teamSize: '3v3', startsAt: '2026-12-22T13:00:00+01:00' },
  { time: '9:00PM', mode: 'Soccar', teamSize: '2v2', startsAt: '2026-12-21T21:00:00+01:00' },
  { time: '11:00PM', mode: 'Soccar', teamSize: '3v3', startsAt: '2026-12-21T23:00:00+01:00' },
]);
const clocks = (list) => list.map((t) => formatClock(t.start));

test('sorts, and hides finished tournaments', () => {
  assert.deepEqual(clocks(LIST), ['9:00 PM', '11:00 PM', '1:00 PM']);
  assert.deepEqual(clocks(getUpcoming(LIST, NOW)), ['11:00 PM', '1:00 PM']);
});

test('keeps a tournament for 5 minutes after it starts', () => {
  assert.equal(getUpcoming(LIST, new Date('2026-12-21T23:04:00+01:00')).length, 2);
  assert.equal(getUpcoming(LIST, new Date('2026-12-21T23:06:00+01:00')).length, 1);
});

test('reads old payloads without startsAt, skips unreadable ones', () => {
  const list = parseTournaments([
    { time: '12:00PM', mode: 'Hoops', teamSize: '2v2', date: '2026-12-22' },
    { time: '12:00AM', mode: 'Hoops', teamSize: '2v2', date: '2026-12-22' },
    { time: '??', mode: 'Hoops', teamSize: '2v2', date: '2026-12-22' },
  ]);
  assert.deepEqual(clocks(list), ['12:00 AM', '12:00 PM']);
});

test('filters combine', () => {
  const run = (filters) => clocks(applyFilters(LIST, { ...NO_FILTERS, ...filters }, NOW));
  assert.deepEqual(run({ day: 'tomorrow' }), ['1:00 PM']);
  assert.deepEqual(run({ mode: 'Soccar', teamSize: '3v3' }), ['11:00 PM']);
  assert.deepEqual(uniqueValues(LIST, 'mode'), ['Pentathlon', 'Soccar']);
});

test('day offset survives a clock change', () => {
  // Clocks go back on 25 October 2026, making that day 25 hours long
  assert.equal(dayOffset(new Date('2026-10-26T00:30:00+01:00'), new Date('2026-10-25T00:30:00+02:00')), 1);
});

test('countdown and age', () => {
  assert.equal(formatCountdown(new Date('2026-12-21T23:00:00+01:00'), NOW), 'in 35m');
  assert.equal(formatCountdown(new Date('2026-12-22T13:00:00+01:00'), NOW), 'in 14h 35m');
  assert.equal(formatCountdown(NOW, NOW), 'Started');
  assert.equal(formatAge(new Date('2026-12-21T20:20:00+01:00'), NOW), '2h 5m ago');
});

test('gauge drains by quarter hours, then by minutes in the final hour', () => {
  const at = (minutes) => gaugeLevel(new Date(NOW.getTime() + minutes * 60_000), NOW);
  assert.deepEqual(at(24 * 60), { lit: 60, finalHour: false });
  assert.deepEqual(at(120), { lit: 8, finalHour: false });
  assert.deepEqual(at(60), { lit: 60, finalHour: true });
  assert.deepEqual(at(0.5), { lit: 1, finalHour: true });
  assert.deepEqual(at(-3), { lit: 0, finalHour: true });
  assert.equal(formatTimeLeft(new Date(NOW.getTime() + 30_000), NOW), '<1m');
});

test('groups by day in order', () => {
  const groups = groupByDay(getUpcoming(LIST, NOW), NOW);
  assert.deepEqual(groups.map((g) => [g.day, clocks(g.tournaments)]), [
    ['Today', ['11:00 PM']], ['Tomorrow', ['1:00 PM']],
  ]);
});

test('scan time from new and old payloads', () => {
  assert.equal(parseScanTime('2026-12-21T22:22:36+01:00').toISOString(), '2026-12-21T21:22:36.000Z');
  assert.equal(parseScanTime(null, '2026-12-21T22:22:36.371123').toISOString(), '2026-12-21T21:22:36.371Z');
  assert.equal(parseScanTime(null, null), null);
});
