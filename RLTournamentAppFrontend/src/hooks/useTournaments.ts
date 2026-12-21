import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import {
  cacheSchedule, fetchSchedule, loadCachedSchedule, type ScheduleResponse,
} from '../services/tournamentApi';
import { parseScanTime, parseTournaments } from '../utils/schedule';

const REFRESH_MS = 5 * 60 * 1000;
const TICK_MS = 15 * 1000;

/** Loads the cached schedule, then keeps it fresh while the app is open. */
export function useTournaments() {
  const [schedule, setSchedule] = useState<ScheduleResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(() => new Date());
  const inFlight = useRef<Promise<void> | null>(null);

  const refresh = useCallback((): Promise<void> => {
    // Pull-to-refresh, the timer and app resume can overlap: share one request
    inFlight.current ??= (async () => {
      try {
        const fresh = await fetchSchedule();
        // A server that just restarted is empty: keep what we already have
        setSchedule((current) => (fresh.tournaments.length === 0 && current ? current : fresh));
        setError(null);
        if (fresh.tournaments.length > 0) await cacheSchedule(fresh);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Unknown error');
      } finally {
        setLoading(false);
        setNow(new Date());
        inFlight.current = null;
      }
    })();
    return inFlight.current;
  }, []);

  useEffect(() => {
    // Never let the cache overwrite real data that arrived first
    loadCachedSchedule().then((cached) => {
      if (cached) setSchedule((current) => (current?.tournaments.length ? current : cached));
    });
    refresh();

    const ifActive = (run: () => void) => () => {
      if (AppState.currentState === 'active') run();
    };
    const refreshTimer = setInterval(ifActive(refresh), REFRESH_MS);
    const clockTimer = setInterval(ifActive(() => setNow(new Date())), TICK_MS);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        setNow(new Date());
        refresh();
      }
    });
    return () => {
      clearInterval(refreshTimer);
      clearInterval(clockTimer);
      subscription.remove();
    };
  }, [refresh]);

  const tournaments = useMemo(() => parseTournaments(schedule?.tournaments ?? []), [schedule]);
  const scannedAt = useMemo(
    () => parseScanTime(schedule?.scannedAt, schedule?.last_updated),
    [schedule],
  );

  return { tournaments, scannedAt, now, error, loading, hasData: schedule !== null, refresh };
}
