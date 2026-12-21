const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createApp } = require('../server');

// 22:25 in Zagreb: the moment the old string comparison went wrong
const NOW = new Date('2026-12-21T21:25:00Z');
const PAYLOAD = {
  date: '2026-12-21',
  lastUpdate: '2026-12-21T22:22:36.371000',
  scannedAt: '2026-12-21T22:22:36+01:00',
  tournaments: [
    { time: '9:00PM', mode: 'Soccar', teamSize: '2v2', startsAt: '2026-12-21T21:00:00+01:00' },
    { time: '11:00PM', mode: 'Soccar', teamSize: '3v3', startsAt: '2026-12-21T23:00:00+01:00' },
    { time: '1:00PM', mode: 'Pentathlon', teamSize: '3v3', startsAt: '2026-12-22T13:00:00+01:00' },
  ],
};

async function withServer(options, run) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rlapi-'));
  const dataFile = path.join(dir, 'latest.json');
  const start = (extra = {}) => new Promise((resolve) => {
    const server = createApp({ dataFile, updateApiKey: '', now: () => NOW, ...options, ...extra })
      .listen(0, () => resolve(server));
  });
  const server = await start();
  const client = (srv) => {
    const base = `http://127.0.0.1:${srv.address().port}`;
    return {
      get: async (url) => (await fetch(base + url)).json(),
      post: (body, headers = {}) => fetch(`${base}/api/tournaments/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: typeof body === 'string' ? body : JSON.stringify(body),
      }),
    };
  };
  const extraServers = [];
  try {
    await run(client(server), async () => {
      const again = await start();
      extraServers.push(again);
      return client(again);
    });
  } finally {
    [server, ...extraServers].forEach((s) => { s.closeAllConnections(); s.close(); });
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

test('update is served back in the shape installed apps expect', () => withServer({}, async (api) => {
  assert.equal((await api.post(PAYLOAD)).status, 200);
  const today = await api.get('/api/tournaments/today');
  assert.equal(today.count, 3);
  assert.equal(today.last_updated, PAYLOAD.lastUpdate);
  assert.deepEqual(today.tournaments[1], PAYLOAD.tournaments[1]);
  assert.equal((await api.get('/health')).tournamentsLoaded, 3);
}));

test('upcoming keeps tonight and tomorrow, drops finished', () => withServer({}, async (api) => {
  await api.post(PAYLOAD);
  const { upcoming } = await api.get('/api/tournaments/upcoming');
  assert.deepEqual(upcoming.map((t) => t.time), ['11:00PM', '1:00PM']);
}));

test('next has a real countdown', () => withServer({}, async (api) => {
  await api.post(PAYLOAD);
  const next = await api.get('/api/tournaments/next');
  assert.equal(next.tournament.time, '11:00PM');
  assert.deepEqual(next.timeUntil, { hours: 0, minutes: 35, totalMinutes: 35 });
}));

test('next with no data', () => withServer({}, async (api) => {
  assert.equal((await api.get('/api/tournaments/next')).tournament, null);
}));

test('schedule survives a restart', () => withServer({}, async (api, restart) => {
  await api.post(PAYLOAD);
  const after = await restart();
  assert.equal((await after.get('/api/tournaments/today')).count, 3);
}));

test('update needs the key when one is set', () => withServer({ updateApiKey: 'secret' }, async (api) => {
  assert.equal((await api.post(PAYLOAD)).status, 401);
  assert.equal((await api.post(PAYLOAD, { 'x-api-key': 'nope' })).status, 401);
  assert.equal((await api.post(PAYLOAD, { 'x-api-key': 'secret' })).status, 200);
}));

test('bad updates are rejected and keep the old data', () => withServer({}, async (api) => {
  await api.post(PAYLOAD);
  for (const bad of [{}, { tournaments: [{ time: '1:00PM' }] }, '{not json',
    { tournaments: [{ ...PAYLOAD.tournaments[0], startsAt: 'soon' }] }]) {
    assert.equal((await api.post(bad)).status, 400);
  }
  assert.equal((await api.get('/api/tournaments/today')).count, 3);
}));

test('mode filter ignores case', () => withServer({}, async (api) => {
  await api.post(PAYLOAD);
  assert.equal((await api.get('/api/tournaments/mode/SOCCAR')).count, 2);
}));
