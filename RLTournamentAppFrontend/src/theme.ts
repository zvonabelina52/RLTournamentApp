/** Floodlit arena: a navy pitch at night, with the two team colors on top. */
export const colors = {
  pitch: '#0E1A38',
  panel: '#182850',
  line: '#30467F',
  text: '#F2F6FF',
  muted: '#A9B8DC',
  blue: '#3BA4FF',
  orange: '#FF9233',
};

/** One type family in two widths: condensed for times and names, normal for reading. */
export const fonts = {
  display: 'SairaCondensed_700Bold',
  heading: 'SairaCondensed_600SemiBold',
  body: 'Saira_400Regular',
  strong: 'Saira_600SemiBold',
};

/** From this width the next tournament sits beside the schedule instead of above it. */
export const WIDE = 900;

const MODE_COLORS: Record<string, string> = {
  Soccar: '#6BBCFF',
  Pentathlon: '#FFD35C',
  Heatseeker: '#C79BFF',
  Hoops: '#FFA95C',
  'Snow Day': '#9BE8F5',
  Rumble: '#FF92B4',
  Dropshot: '#F19CFF',
};

export const modeColor = (mode: string): string => MODE_COLORS[mode] ?? colors.muted;
