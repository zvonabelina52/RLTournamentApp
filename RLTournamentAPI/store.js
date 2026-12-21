// Keeps the latest schedule in memory and mirrors it to disk, so a crash or
// restart doesn't lose it. NOTE: Render's free tier also wipes the disk when it
// spins down or redeploys; the tracker's keep_server_alive.py re-sends the last
// scan when it finds the server empty, and the app caches its last schedule.
const fs = require('fs');
const path = require('path');

const EMPTY = { date: null, last_updated: null, scannedAt: null, tournaments: [], count: 0 };

function createStore(file) {
  let data = EMPTY;
  try {
    const saved = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (Array.isArray(saved.tournaments)) data = { ...EMPTY, ...saved };
  } catch (error) {
    if (error.code !== 'ENOENT') console.error('Ignoring unreadable saved schedule:', error.message);
  }

  return {
    get: () => data,
    set(next) {
      data = next;
      try {
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(`${file}.tmp`, JSON.stringify(next));
        fs.renameSync(`${file}.tmp`, file);
      } catch (error) {
        console.error('Could not save schedule to disk:', error.message);
      }
    },
  };
}

module.exports = { createStore };
