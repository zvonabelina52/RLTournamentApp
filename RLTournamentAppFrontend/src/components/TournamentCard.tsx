import { StyleSheet, Text, View } from 'react-native';
import { colors, modeColor } from '../theme';
import { formatClock, formatCountdown, formatDay, type Tournament } from '../utils/schedule';

type Props = { tournament: Tournament; now: Date; isNext: boolean };

export default function TournamentCard({ tournament, now, isNext }: Props) {
  const { start, mode, teamSize } = tournament;
  const accent = modeColor(mode);
  const clock = formatClock(start);
  const day = formatDay(start, now);
  const countdown = formatCountdown(start, now);

  return (
    <View
      accessible
      accessibilityLabel={`${isNext ? 'Next: ' : ''}${teamSize} ${mode}, ${day} at ${clock}, ${countdown}`}
      style={[styles.card, isNext && { borderColor: accent }]}
    >
      <View style={[styles.accent, { backgroundColor: accent }]} />
      <View style={styles.row}>
        <Text style={[styles.time, isNext && styles.timeNext]}>{clock}</Text>
        {isNext && <Text style={[styles.nextTag, { backgroundColor: accent }]}>NEXT</Text>}
        <Text style={[styles.countdown, isNext && { color: accent }]}>{countdown}</Text>
      </View>
      <View style={styles.row}>
        <Text style={[styles.mode, { color: accent }]}>{mode.toUpperCase()}</Text>
        <Text style={styles.size}>{teamSize}</Text>
        <Text style={styles.day}>{day}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 12,
    marginBottom: 12,
    paddingVertical: 16,
    paddingLeft: 22,
    paddingRight: 18,
    gap: 10,
    overflow: 'hidden',
  },
  accent: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  time: { color: colors.text, fontSize: 22, fontWeight: '800' },
  timeNext: { fontSize: 30 },
  nextTag: {
    color: '#000000',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    overflow: 'hidden',
  },
  countdown: { marginLeft: 'auto', color: colors.muted, fontSize: 15, fontWeight: '700' },
  mode: { fontSize: 15, fontWeight: '800', letterSpacing: 0.5 },
  size: { color: colors.text, fontSize: 15, fontWeight: '700' },
  day: { marginLeft: 'auto', color: colors.muted, fontSize: 13, fontWeight: '600' },
});
