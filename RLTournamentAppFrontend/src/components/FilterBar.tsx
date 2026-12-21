import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { colors, modeColor } from '../theme';
import type { DayFilter, Filters } from '../utils/schedule';

const DAYS: { value: DayFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'today', label: 'Today' },
  { value: 'tomorrow', label: 'Tomorrow' },
];

type ChipProps = { label: string; selected: boolean; color?: string; onPress: () => void };

function Chip({ label, selected, color = colors.blue, onPress }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      hitSlop={4}
      onPress={onPress}
      style={[styles.chip, selected && { borderColor: color, backgroundColor: `${color}26` }]}
    >
      <Text style={[styles.label, selected && { color: colors.text }]}>{label}</Text>
    </Pressable>
  );
}

type Props = {
  filters: Filters;
  modes: string[];
  teamSizes: string[];
  onChange: (filters: Filters) => void;
};

/** Two scrolling rows of chips; tapping a selected mode or size clears it. */
export default function FilterBar({ filters, modes, teamSizes, onChange }: Props) {
  const toggle = (key: 'mode' | 'teamSize', value: string) =>
    onChange({ ...filters, [key]: filters[key] === value ? null : value });

  return (
    <>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {DAYS.map(({ value, label }) => (
          <Chip
            key={value}
            label={label}
            selected={filters.day === value}
            onPress={() => onChange({ ...filters, day: value })}
          />
        ))}
        {teamSizes.map((size) => (
          <Chip
            key={size}
            label={size}
            color={colors.orange}
            selected={filters.teamSize === size}
            onPress={() => toggle('teamSize', size)}
          />
        ))}
      </ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {modes.map((mode) => (
          <Chip
            key={mode}
            label={mode}
            color={modeColor(mode)}
            selected={filters.mode === mode}
            onPress={() => toggle('mode', mode)}
          />
        ))}
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  row: { gap: 8, paddingHorizontal: 20, paddingBottom: 10 },
  chip: {
    minHeight: 38,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  label: { color: colors.muted, fontSize: 14, fontWeight: '700' },
});
