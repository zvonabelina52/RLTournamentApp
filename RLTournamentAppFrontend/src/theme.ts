export const colors = {
  background: '#0a0a0a',
  card: '#151515',
  border: '#252525',
  text: '#FFFFFF',
  muted: '#9a9a9a',
  blue: '#0087ff',
  orange: '#ff7f00',
  green: '#06ffa5',
  red: '#ff4d8d',
};

const MODE_COLORS: Record<string, string> = {
  Soccar: '#0087ff',
  Pentathlon: '#FFD700',
  Heatseeker: '#b06bf0',
  Hoops: '#ff7f00',
  'Snow Day': '#48cae4',
  Rumble: '#ff4d8d',
  Dropshot: '#d946ef',
};

export const modeColor = (mode: string): string => MODE_COLORS[mode] ?? colors.blue;
