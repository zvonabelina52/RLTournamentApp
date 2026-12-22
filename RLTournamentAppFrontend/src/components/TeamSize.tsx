import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';

/** "3v3" with one dot per player: blue team, then orange team. */
export default function TeamSize({ size, large = false }: { size: string; large?: boolean }) {
  const [blue, orange] = size.split('v').map((n) => Math.min(Number(n) || 0, 4));
  const dot = large ? 11 : 7;
  const team = (count: number, backgroundColor: string) =>
    Array.from({ length: count }, (_, i) => (
      <View key={i} style={{ width: dot, height: dot, borderRadius: dot / 2, backgroundColor }} />
    ));
  return (
    <View style={[styles.row, large && styles.rowLarge]}>
      <View style={[styles.team, large && styles.teamLarge]}>{team(blue, colors.blue)}</View>
      <Text style={[styles.text, large && styles.textLarge]}>{size}</Text>
      <View style={[styles.team, large && styles.teamLarge]}>{team(orange, colors.orange)}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  rowLarge: { gap: 12 },
  team: { flexDirection: 'row', gap: 3 },
  teamLarge: { gap: 5 },
  text: { color: colors.muted, fontFamily: fonts.strong, fontSize: 14, lineHeight: 20 },
  textLarge: { color: colors.text, fontSize: 18, lineHeight: 26 },
});
