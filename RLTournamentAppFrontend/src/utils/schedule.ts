// Pure schedule logic: no React Native imports, so it can be tested with plain Node.

/** A tournament as the backend sends it. */
export type RawTournament = {
  time: string;
  teamSize: string;
  mode: string;
  date?: string;
  /** ISO time with UTC offset; missing if an old tracker sent the scan. */
  startsAt?: string;
};

export type Tournament = {
  id: string;
  mode: string;
  teamSize: string;
  start: Date;
};

export type DayFilter = 'all' | 'today' | 'tomorrow';
export type Filters = { day: DayFilter; mode: string | null; teamSize: string | null };

export const NO_FILTERS: Filters = { day: 'all', mode: null, teamSize: null };

/** Keep a tournament on screen for a few minutes after it starts. */
const STARTED_GRACE_MS = 5 * 60 * 1000;
const MINUTE = 60 * 1000;

function parseStart(raw: RawTournament): Date | null {
  if (raw.startsAt) {
    const start = new Date(raw.startsAt);
    return Number.isNaN(start.getTime()) ? null : start;
  }
  // Old payloads: "1:00PM" + "2026-01-23", assumed to be in the phone's timezone
  const time = /^(\d{1,2}):(\d{2})\s*([AP])M$/i.exec(raw.time);
  const date = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw.date ?? '');
  if (!time || !date) return null;
  const hour = (Number(time[1]) % 12) + (time[3].toUpperCase() === 'P' ? 12 : 0);
  return new Date(Number(date[1]), Number(date[2]) - 1, Number(date[3]), hour, Number(time[2]));
}

/** Convert the backend's list, dropping unreadable entries, soonest first. */
export function parseTournaments(raw: RawTournament[]): Tournament[] {
  return raw
    .flatMap((t) => {
      const start = parseStart(t);
      if (!start) return [];
      return [{ id: `${start.getTime()}-${t.mode}-${t.teamSize}`, mode: t.mode, teamSize: t.teamSize, start }];
    })
    .sort((a, b) => a.start.getTime() - b.start.getTime());
}

export function getUpcoming(tournaments: Tournament[], now: Date): Tournament[] {
  return tournaments.filter((t) => t.start.getTime() >= now.getTime() - STARTED_GRACE_MS);
}

/** Calendar days from now to date in the phone's timezone: 0 today, 1 tomorrow. */
export function dayOffset(date: Date, now: Date): number {
  const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  return Math.round((midnight(date) - midnight(now)) / (24 * 60 * MINUTE));
}

export function applyFilters(tournaments: Tournament[], filters: Filters, now: Date): Tournament[] {
  return tournaments.filter((t) => {
    if (filters.day !== 'all' && dayOffset(t.start, now) !== (filters.day === 'today' ? 0 : 1)) return false;
    if (filters.mode && t.mode !== filters.mode) return false;
    return !filters.teamSize || t.teamSize === filters.teamSize;
  });
}

export function uniqueValues(tournaments: Tournament[], key: 'mode' | 'teamSize'): string[] {
  return [...new Set(tournaments.map((t) => t[key]))].sort();
}

export function formatClock(date: Date): string {
  const hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours % 12 || 12}:${minutes} ${hours < 12 ? 'AM' : 'PM'}`;
}

export function formatDay(date: Date, now: Date): string {
  const offset = dayOffset(date, now);
  if (offset === 0) return 'Today';
  if (offset === 1) return 'Tomorrow';
  return date.toDateString().slice(0, 10);
}

function formatDuration(ms: number): string {
  const total = Math.floor(ms / MINUTE);
  const hours = Math.floor(total / 60);
  if (hours >= 48) return `${Math.floor(hours / 24)}d`;
  return hours > 0 ? `${hours}h ${total % 60}m` : `${total}m`;
}

/** The gauge has 60 segments: one per 15 minutes, then one per minute in the final hour. */
export const GAUGE_TICKS = 60;

export function gaugeLevel(start: Date, now: Date): { lit: number; finalHour: boolean } {
  const minutes = Math.max(0, (start.getTime() - now.getTime()) / MINUTE);
  const finalHour = minutes <= 60;
  return { lit: Math.min(GAUGE_TICKS, Math.ceil(finalHour ? minutes : minutes / 15)), finalHour };
}

export function formatTimeLeft(start: Date, now: Date): string {
  const ms = start.getTime() - now.getTime();
  return ms < MINUTE ? '<1m' : formatDuration(ms);
}

/** Split a sorted list into days: "Today", "Tomorrow", ... */
export function groupByDay(tournaments: Tournament[], now: Date): { day: string; tournaments: Tournament[] }[] {
  const groups: { day: string; tournaments: Tournament[] }[] = [];
  for (const t of tournaments) {
    const day = formatDay(t.start, now);
    const last = groups.at(-1);
    if (last?.day === day) last.tournaments.push(t);
    else groups.push({ day, tournaments: [t] });
  }
  return groups;
}

export function formatCountdown(start: Date, now: Date): string {
  const ms = start.getTime() - now.getTime();
  if (ms <= 0) return 'Started';
  return ms < MINUTE ? 'Starting now' : `in ${formatDuration(ms)}`;
}

export function formatAge(date: Date, now: Date): string {
  const ms = now.getTime() - date.getTime();
  return ms < MINUTE ? 'just now' : `${formatDuration(ms)} ago`;
}

/** Scan time, from the new `scannedAt` or the old timezone-less `last_updated`. */
export function parseScanTime(scannedAt?: string | null, lastUpdated?: string | null): Date | null {
  // Some JS engines reject Python's 6-digit fractions
  const text = scannedAt || lastUpdated?.replace(/(\.\d{3})\d+/, '$1');
  if (!text) return null;
  const date = new Date(text);
  return Number.isNaN(date.getTime()) ? null : date;
}
