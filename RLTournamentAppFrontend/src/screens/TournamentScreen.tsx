import { useEffect, useMemo, useState } from 'react';
import {
  Platform, RefreshControl, ScrollView, StyleSheet, Text, useWindowDimensions, View, type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Button from '../components/Button';
import FilterBar from '../components/FilterBar';
import NextUp from '../components/NextUp';
import StatusView from '../components/StatusView';
import TournamentRow from '../components/TournamentRow';
import { useTournaments } from '../hooks/useTournaments';
import { colors, fonts, WIDE } from '../theme';
import {
  applyFilters, formatAge, getUpcoming, groupByDay, NO_FILTERS, uniqueValues, type Filters,
} from '../utils/schedule';
import LoadingScreen from './LoadingScreen';

/** One scan covers about 24 hours, so after 12 the end of the list is missing. */
const OLD_SCAN_MS = 12 * 60 * 60 * 1000;
const SLOW_LOAD_MS = 5000;

export default function TournamentScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { tournaments, scannedAt, now, error, loading, hasData, refresh } = useTournaments();
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [refreshing, setRefreshing] = useState(false);
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), SLOW_LOAD_MS);
    return () => clearTimeout(timer);
  }, []);

  const upcoming = useMemo(() => getUpcoming(tournaments, now), [tournaments, now]);
  const visible = useMemo(() => applyFilters(upcoming, filters, now), [upcoming, filters, now]);
  const groups = useMemo(() => groupByDay(visible, now), [visible, now]);
  const next = visible.find((t) => t.start > now) ?? upcoming.find((t) => t.start > now);

  if (loading && !hasData) {
    return <LoadingScreen message={slow ? 'Waking up the server. This can take a minute.' : undefined} />;
  }

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const wide = width >= WIDE;
  const isOld = scannedAt !== null && now.getTime() - scannedAt.getTime() > OLD_SCAN_MS;
  const age = scannedAt && `Scanned ${formatAge(scannedAt, now)}`;
  const status = error ? ['Offline', age].filter(Boolean).join('. ') : (age ?? 'Not scanned yet');

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.page,
        wide && styles.pageWide,
        { paddingTop: insets.top + (wide ? 32 : 16), paddingBottom: insets.bottom + 40 },
      ]}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.text} colors={[colors.blue]} />
      }
    >
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text role="heading" aria-level={1} style={styles.title}>Tourney Notifier</Text>
          <Text style={styles.age}>{status}</Text>
        </View>
        <Button label={refreshing ? 'Refreshing' : 'Refresh'} disabled={refreshing} onPress={onRefresh} />
      </View>

      {error && upcoming.length > 0 && (
        <Text role="alert" style={styles.notice}>
          Can’t reach the server, so this is the last saved schedule. {error}.
        </Text>
      )}
      {!error && isOld && (
        <Text style={styles.notice}>This scan is old, so later tournaments may be missing.</Text>
      )}

      {upcoming.length === 0 ? (
        <StatusView
          title={error ? 'Can’t load tournaments' : 'No upcoming tournaments'}
          message={error ? `${error}. Refresh to try again.` : 'New ones appear here after the next scan.'}
        />
      ) : (
        <View style={wide ? styles.columns : styles.stack}>
          <View style={wide && styles.side}>
            <View style={wide && styles.sticky}>
              {next && <NextUp tournament={next} now={now} size={wide ? 340 : Math.min(width - 60, 290)} />}
            </View>
          </View>

          <View style={wide ? styles.main : styles.stack}>
            <FilterBar
              filters={filters}
              modes={uniqueValues(upcoming, 'mode')}
              teamSizes={uniqueValues(upcoming, 'teamSize')}
              wrap={width >= 600}
              onChange={setFilters}
            />
            {groups.map(({ day, tournaments: list }) => (
              <View key={day}>
                <Text role="heading" aria-level={2} style={styles.day}>{day}</Text>
                <View role="list">
                  {list.map((t) => (
                    <TournamentRow
                      key={t.id}
                      tournament={t}
                      now={now}
                      day={day}
                      isNext={t.id === next?.id}
                      compact={width < 360}
                    />
                  ))}
                </View>
              </View>
            ))}
            {groups.length === 0 && (
              <View style={styles.noMatch}>
                <Text style={styles.noMatchText}>No tournaments match these filters.</Text>
                <Button label="Clear filters" onPress={() => setFilters(NO_FILTERS)} />
              </View>
            )}
          </View>
        </View>
      )}
    </ScrollView>
  );
}

// Keeps the countdown in view while the schedule scrolls; web only
const sticky = Platform.select({ web: { position: 'sticky', top: 32 } as unknown as ViewStyle, default: {} });

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.pitch },
  page: { flexGrow: 1, width: '100%', maxWidth: 640, alignSelf: 'center', paddingHorizontal: 20, gap: 20 },
  pageWide: { maxWidth: 1120, paddingHorizontal: 40, gap: 36 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16 },
  headerText: { flex: 1 },
  title: { color: colors.text, fontFamily: fonts.display, fontSize: 28, lineHeight: 34 },
  age: { color: colors.muted, fontFamily: fonts.body, fontSize: 15, lineHeight: 22 },
  notice: {
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 22,
    padding: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.orange,
  },
  stack: { gap: 24 },
  columns: { flexDirection: 'row', gap: 64 },
  side: { width: 360 },
  sticky,
  main: { flex: 1, gap: 28 },
  day: { color: colors.text, fontFamily: fonts.heading, fontSize: 22, lineHeight: 30, marginBottom: 4, paddingHorizontal: 14 },
  noMatch: { alignItems: 'center', gap: 16, paddingVertical: 40 },
  noMatchText: { color: colors.muted, fontFamily: fonts.body, fontSize: 16, lineHeight: 24 },
});
