import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';
import { formatClock, formatCountdown, formatTimeLeft, type Tournament } from '../utils/schedule';
import ModeIcon from './ModeIcon';
import TeamSize from './TeamSize';

type Props = { tournament: Tournament; now: Date; day: string; isNext: boolean; compact: boolean };

export default function TournamentRow({ tournament, now, day, isNext, compact }: Props) {
  const { start, mode, teamSize } = tournament;
  const clock = formatClock(start);

  return (
    <View
      accessible
      role="listitem"
      aria-label={`${isNext ? 'Next: ' : ''}${teamSize} ${mode}, ${day} at ${clock}, ${formatCountdown(start, now)}`}
      style={[styles.row, isNext && styles.next]}
    >
      <Text style={styles.time}>{clock}</Text>
      {!compact && <ModeIcon mode={mode} />}
      <View style={styles.name}>
        <Text style={[styles.mode, compact && styles.modeCompact]}>{mode}</Text>
        <TeamSize size={teamSize} />
      </View>
      <Text style={[styles.countdown, isNext && styles.countdownNext]}>
        {start > now ? formatTimeLeft(start, now) : 'Started'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.panel,
  },
  next: { backgroundColor: colors.panel, borderRadius: 8 },
  time: {
    color: colors.text,
    fontFamily: fonts.heading,
    fontSize: 24,
    lineHeight: 30,
    width: 82,
    fontVariant: ['tabular-nums'],
  },
  name: { flex: 1 },
  mode: { color: colors.text, fontFamily: fonts.strong, fontSize: 17, lineHeight: 24 },
  modeCompact: { fontSize: 15 },
  countdown: { color: colors.muted, fontFamily: fonts.body, fontSize: 15, fontVariant: ['tabular-nums'] },
  countdownNext: { color: colors.text, fontFamily: fonts.strong },
});
