import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';
import { formatClock, formatDay, formatTimeLeft, gaugeLevel, type Tournament } from '../utils/schedule';
import BoostGauge from './BoostGauge';
import ModeIcon from './ModeIcon';
import TeamSize from './TeamSize';

type Props = { tournament: Tournament; now: Date; size: number };

/** Countdown to the next tournament: blue while hours away, orange in the final hour. */
export default function NextUp({ tournament, now, size }: Props) {
  const { start, mode, teamSize } = tournament;
  const { lit, finalHour } = gaugeLevel(start, now);
  const timeLeft = formatTimeLeft(start, now);
  const when = `${formatDay(start, now)} at ${formatClock(start)}`;

  return (
    <View accessible aria-label={`Next up: ${teamSize} ${mode}, ${when}, starts in ${timeLeft}`} style={styles.container}>
      <BoostGauge size={size} lit={lit} color={finalHour ? colors.orange : colors.blue}>
        <Text style={styles.caption}>Starts in</Text>
        <Text style={[styles.time, { fontSize: size * 0.21, lineHeight: size * 0.25 }]}>{timeLeft}</Text>
        <Text style={styles.caption}>{when}</Text>
      </BoostGauge>
      <View style={styles.name}>
        <ModeIcon mode={mode} size={34} />
        <Text style={styles.mode}>{mode}</Text>
      </View>
      <TeamSize size={teamSize} large />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center' },
  caption: { color: colors.muted, fontFamily: fonts.body, fontSize: 15, lineHeight: 22 },
  time: { color: colors.text, fontFamily: fonts.display, fontVariant: ['tabular-nums'] },
  // Pulled up into the gauge's open bottom
  name: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: -22, marginBottom: 4 },
  mode: { color: colors.text, fontFamily: fonts.display, fontSize: 40, lineHeight: 48 },
});
