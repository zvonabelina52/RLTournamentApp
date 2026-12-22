import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';
import type { DayFilter, Filters } from '../utils/schedule';
import ModeIcon from './ModeIcon';

const DAYS: { value: DayFilter; label: string }[] = [
  { value: 'all', label: 'Any day' },
  { value: 'today', label: 'Today' },
  { value: 'tomorrow', label: 'Tomorrow' },
];

type ChipProps = { label: string; selected: boolean; onPress: () => void; icon?: ReactNode };

function Chip({ label, selected, onPress, icon }: ChipProps) {
  return (
    <Pressable
      role="checkbox"
      aria-checked={selected}
      aria-label={label}
      onPress={onPress}
      style={[styles.chip, selected && styles.chipSelected]}
    >
      {icon}
      <Text style={[styles.label, selected && styles.labelSelected]}>{label}</Text>
    </Pressable>
  );
}

type Props = {
  filters: Filters;
  modes: string[];
  teamSizes: string[];
  /** Wrap the chips when there is room; otherwise they scroll sideways. */
  wrap: boolean;
  onChange: (filters: Filters) => void;
};

/** Tapping a selected mode or team size clears it. */
export default function FilterBar({ filters, modes, teamSizes, wrap, onChange }: Props) {
  const toggle = (key: 'mode' | 'teamSize', value: string) =>
    onChange({ ...filters, [key]: filters[key] === value ? null : value });

  const chips = (
    <>
      {teamSizes.map((size) => (
        <Chip key={size} label={size} selected={filters.teamSize === size} onPress={() => toggle('teamSize', size)} />
      ))}
      {modes.map((mode) => (
        <Chip
          key={mode}
          label={mode}
          icon={<ModeIcon mode={mode} size={18} />}
          selected={filters.mode === mode}
          onPress={() => toggle('mode', mode)}
        />
      ))}
    </>
  );

  return (
    <View style={styles.container}>
      <View role="radiogroup" aria-label="Day" style={styles.days}>
        {DAYS.map(({ value, label }) => {
          const selected = filters.day === value;
          return (
            <Pressable
              key={value}
              role="radio"
              aria-checked={selected}
              onPress={() => onChange({ ...filters, day: value })}
              style={[styles.day, selected && styles.daySelected]}
            >
              <Text style={[styles.label, selected && styles.dayLabelSelected]}>{label}</Text>
            </Pressable>
          );
        })}
      </View>
      {wrap ? (
        <View style={[styles.chips, styles.wrap]}>{chips}</View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.scroller}
          contentContainerStyle={[styles.chips, styles.scrollerContent]}
        >
          {chips}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 12 },
  days: { flexDirection: 'row', padding: 4, borderRadius: 10, backgroundColor: colors.panel },
  day: { flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 7 },
  daySelected: { backgroundColor: colors.text },
  dayLabelSelected: { color: colors.pitch },
  chips: { flexDirection: 'row', gap: 8 },
  wrap: { flexWrap: 'wrap' },
  // Runs to the screen edges, past the page's 20px padding
  scroller: { marginHorizontal: -20, flexGrow: 0 },
  scrollerContent: { paddingHorizontal: 20 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 22,
    borderWidth: 1.5,
    borderColor: colors.line,
  },
  chipSelected: { borderColor: colors.text, backgroundColor: colors.panel },
  label: { color: colors.muted, fontFamily: fonts.strong, fontSize: 15, lineHeight: 22 },
  labelSelected: { color: colors.text },
});
