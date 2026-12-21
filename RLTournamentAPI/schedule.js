// Pure helpers for validating and querying the schedule. No I/O, no Express.

const MAX_TOURNAMENTS = 200;
// A tournament still counts as current for a few minutes after it starts
const STARTED_GRACE_MS = 5 * 60 * 1000;

const isText = (value, max = 40) =>
  typeof value === 'string' && value.trim() !== '' && value.length <= max;

// Returns { schedule } or { error }. Unknown fields are dropped.
function parseUpdate(body, now = new Date()) {
  if (!body || !Array.isArray(body.tournaments)) {
    return { error: 'Invalid data format. Expected { tournaments: [...] }' };
  }
  if (body.tournaments.length > MAX_TOURNAMENTS) {
    return { error: `Too many tournaments (max ${MAX_TOURNAMENTS})` };
  }

  const tournaments = [];
  for (const [i, t] of body.tournaments.entries()) {
    if (!t || !isText(t.time) || !isText(t.mode) || !isText(t.teamSize)) {
      return { error: `Tournament ${i} needs text fields: time, mode, teamSize` };
    }
    const item = { time: t.time, mode: t.mode, teamSize: t.teamSize };
    if (isText(t.date)) item.date = t.date;
    if (t.startsAt !== undefined) {
      if (!isText(t.startsAt) || Number.isNaN(Date.parse(t.startsAt))) {
        return { error: `Tournament ${i} has an invalid startsAt` };
      }
      item.startsAt = t.startsAt;
    }
    tournaments.push(item);
  }

  return {
    schedule: {
      date: isText(body.date) ? body.date : now.toISOString().split('T')[0],
      last_updated: isText(body.lastUpdate) ? body.lastUpdate : now.toISOString(),
      scannedAt: isText(body.scannedAt) ? body.scannedAt : null,
      tournaments,
      count: tournaments.length,
    },
  };
}

// Tournaments that haven't started yet, soonest first. Only `startsAt` can be
// compared: `time` ("1:00PM") has no timezone, and this server runs in UTC.
function upcoming(tournaments, now = new Date()) {
  return tournaments
    .filter((t) => t.startsAt && Date.parse(t.startsAt) >= now.getTime() - STARTED_GRACE_MS)
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
}

function timeUntil(startsAt, now = new Date()) {
  const totalMinutes = Math.max(0, Math.floor((Date.parse(startsAt) - now.getTime()) / 60000));
  return { hours: Math.floor(totalMinutes / 60), minutes: totalMinutes % 60, totalMinutes };
}

module.exports = { parseUpdate, upcoming, timeUntil, MAX_TOURNAMENTS };
