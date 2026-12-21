const crypto = require('crypto');
const path = require('path');
const express = require('express');
const cors = require('cors');
const { parseUpdate, upcoming, timeUntil } = require('./schedule');
const { createStore } = require('./store');

const ENDPOINTS = [
  'GET  /health',
  'GET  /api/tournaments',
  'GET  /api/tournaments/today',
  'GET  /api/tournaments/upcoming',
  'GET  /api/tournaments/next',
  'GET  /api/tournaments/mode/:mode',
  'POST /api/tournaments/update',
];

function sameSecret(given, expected) {
  const hash = (value) => crypto.createHash('sha256').update(String(value)).digest();
  return crypto.timingSafeEqual(hash(given), hash(expected));
}

function createApp({
  dataFile = process.env.DATA_FILE || path.join(__dirname, 'data', 'latest.json'),
  updateApiKey = process.env.UPDATE_API_KEY || '',
  now = () => new Date(),
} = {}) {
  const store = createStore(dataFile);
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/health', (req, res) => {
    res.json({
      status: 'ok',
      timestamp: now().toISOString(),
      service: 'RL Tournament API',
      tournamentsLoaded: store.get().tournaments.length,
    });
  });

  app.get('/api/tournaments', (req, res) => {
    const data = store.get();
    res.json({
      count: data.count,
      lastUpdated: data.last_updated || 'No data yet',
      scannedAt: data.scannedAt,
      tournaments: data.tournaments,
    });
  });

  // The whole latest scan (about the next 24 hours, despite the name).
  // Installed versions of the app depend on this response shape.
  app.get('/api/tournaments/today', (req, res) => {
    res.json(store.get());
  });

  app.get('/api/tournaments/upcoming', (req, res) => {
    const list = upcoming(store.get().tournaments, now());
    res.json({ currentTime: now().toISOString(), upcoming: list, count: list.length });
  });

  app.get('/api/tournaments/next', (req, res) => {
    const next = upcoming(store.get().tournaments, now())
      .find((t) => Date.parse(t.startsAt) > now().getTime());
    if (!next) {
      return res.json({ tournament: null, message: 'No upcoming tournaments in the latest scan' });
    }
    res.json({ tournament: next, timeUntil: timeUntil(next.startsAt, now()) });
  });

  app.get('/api/tournaments/mode/:mode', (req, res) => {
    const mode = req.params.mode.toLowerCase();
    const list = store.get().tournaments.filter((t) => t.mode.toLowerCase() === mode);
    res.json({ mode, tournaments: list, count: list.length });
  });

  // Called by the tracker (rocket-league-tracker) after every scan
  app.post('/api/tournaments/update', (req, res) => {
    if (updateApiKey && !sameSecret(req.get('x-api-key') || '', updateApiKey)) {
      return res.status(401).json({ error: 'Missing or wrong x-api-key' });
    }
    const { schedule, error } = parseUpdate(req.body, now());
    if (error) return res.status(400).json({ error });

    store.set(schedule);
    console.log(`Synced ${schedule.count} tournaments (scanned ${schedule.scannedAt || schedule.last_updated})`);
    res.json({ message: 'Success', count: schedule.count, timestamp: now().toISOString() });
  });

  app.use((req, res) => {
    res.status(404).json({ error: 'Endpoint not found', availableEndpoints: ENDPOINTS });
  });

  // Malformed JSON, oversized bodies, unexpected errors (4 arguments = error handler)
  app.use((err, req, res, next) => {
    const status = err.status || 500;
    if (status >= 500) console.error(err);
    res.status(status).json({ error: status >= 500 ? 'Internal server error' : err.message });
  });

  return app;
}

if (require.main === module) {
  const port = process.env.PORT || 3000;
  createApp().listen(port, () => {
    console.log(`Tournament API running on http://localhost:${port}`);
    ENDPOINTS.forEach((endpoint) => console.log(`  ${endpoint}`));
    if (!process.env.UPDATE_API_KEY) {
      console.warn('UPDATE_API_KEY is not set: anyone can overwrite the schedule');
    }
  });
}

module.exports = { createApp };
