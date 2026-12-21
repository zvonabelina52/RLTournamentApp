import { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FilterBar from '../components/FilterBar';
import TournamentCard from '../components/TournamentCard';
import { useTournaments } from '../hooks/useTournaments';
import { colors } from '../theme';
import {
  applyFilters, formatAge, getUpcoming, NO_FILTERS, uniqueValues, type Filters,
} from '../utils/schedule';
import LoadingScreen from './LoadingScreen';

/** One scan covers about 24 hours, so after 12 the end of the list is missing. */
const OLD_SCAN_MS = 12 * 60 * 60 * 1000;
const SLOW_LOAD_MS = 5000;

export default function TournamentScreen() {
  const insets = useSafeAreaInsets();
  const { tournaments, scannedAt, now, error, loading, hasData, refresh } = useTournaments();
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [pulling, setPulling] = useState(false);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), SLOW_LOAD_MS);
    return () => clearTimeout(timer);
  }, []);

  const upcoming = useMemo(() => getUpcoming(tournaments, now), [tournaments, now]);
  const visible = useMemo(() => applyFilters(upcoming, filters, now), [upcoming, filters, now]);
  const nextId = upcoming.find((t) => t.start > now)?.id;

  if (loading && !hasData) {
    return <LoadingScreen message={slow ? 'Waking up the server, this can take a minute' : undefined} />;
  }

  const onPull = async () => {
    setPulling(true);
    await refresh();
    setPulling(false);
  };

  const isOld = scannedAt !== null && now.getTime() - scannedAt.getTime() > OLD_SCAN_MS;
  const age = scannedAt ? formatAge(scannedAt, now) : null;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={styles.title}>ROCKET LEAGUE</Text>
        <Text style={styles.subtitle}>Tourney Notifier</Text>
        <View style={styles.status}>
          <View style={[styles.dot, { backgroundColor: error ? colors.red : isOld ? colors.orange : colors.green }]} />
          <Text style={styles.statusText}>
            {error ? 'Offline' : 'Connected'}{age ? ` · scanned ${age}` : ''}
          </Text>
        </View>
      </View>

      {error && hasData && (
        <Text style={styles.notice}>Can’t reach the server, showing the last saved schedule. {error}.</Text>
      )}
      {!error && isOld && (
        <Text style={styles.notice}>This scan is old, so later tournaments may be missing.</Text>
      )}

      {upcoming.length > 0 && (
        <View style={styles.filters}>
          <FilterBar
            filters={filters}
            modes={uniqueValues(upcoming, 'mode')}
            teamSizes={uniqueValues(upcoming, 'teamSize')}
            onChange={setFilters}
          />
        </View>
      )}

      <FlatList
        data={visible}
        keyExtractor={(t) => t.id}
        renderItem={({ item }) => <TournamentCard tournament={item} now={now} isNext={item.id === nextId} />}
        contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 20 }]}
        refreshControl={
          <RefreshControl refreshing={pulling} onRefresh={onPull} tintColor={colors.blue} colors={[colors.blue]} />
        }
        ListEmptyComponent={
          <EmptyState
            filtered={upcoming.length > 0}
            error={error}
            onPress={() => (upcoming.length > 0 ? setFilters(NO_FILTERS) : onPull())}
          />
        }
      />
    </View>
  );
}

type EmptyProps = { filtered: boolean; error: string | null; onPress: () => void };

function EmptyState({ filtered, error, onPress }: EmptyProps) {
  const message = filtered
    ? 'No tournaments match these filters.'
    : error
      ? `Can’t load tournaments. ${error}.`
      : 'No upcoming tournaments. The next scan will add more.';
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyText}>{message}</Text>
      <Pressable accessibilityRole="button" onPress={onPress} style={styles.button}>
        <Text style={styles.buttonText}>{filtered ? 'Clear filters' : 'Try again'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { alignItems: 'center', paddingTop: 20, paddingBottom: 16 },
  title: {
    fontSize: 26,
    fontWeight: '900',
    color: colors.text,
    letterSpacing: 2,
    textShadowColor: colors.blue,
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  },
  subtitle: { fontSize: 14, fontWeight: '600', color: colors.orange, letterSpacing: 1.5, marginTop: 4 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { color: colors.muted, fontSize: 13, fontWeight: '600' },
  notice: { color: colors.orange, fontSize: 13, textAlign: 'center', paddingHorizontal: 24, paddingBottom: 12 },
  filters: { borderBottomWidth: 1, borderBottomColor: colors.border },
  list: { padding: 20, flexGrow: 1 },
  empty: { alignItems: 'center', paddingVertical: 48, gap: 20 },
  emptyText: { color: colors.muted, fontSize: 15, textAlign: 'center' },
  button: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 22,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.blue,
  },
  buttonText: { color: colors.text, fontSize: 15, fontWeight: '700' },
});
