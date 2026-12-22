import type { ReactNode } from 'react';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import { modeColor } from '../theme';

const GLYPHS: Record<string, ReactNode> = {
  // Ball
  Soccar: (
    <>
      <Circle cx={12} cy={12} r={9} />
      <Path d="M12 8l3.8 2.8-1.4 4.4H9.600l-1.4-4.400z M12 8V3 M15.8 10.800l4.8-1.5 M14.4 15.200l3 4 M9.6 15.200l-3 4 M8.2 10.800L3.4 9.3" />
    </>
  ),
  // Rim and net
  Hoops: (
    <>
      <Ellipse cx={12} cy={7} rx={9} ry={3} />
      <Path d="M4 8.500L8 20h8l4-11.5 M8.5 10L14 20 M15.5 10L10 20" />
    </>
  ),
  // Puck
  'Snow Day': (
    <>
      <Ellipse cx={12} cy={9} rx={9} ry={4} />
      <Path d="M3 9v6c0 2.2 4 4 9 4s9-1.8 9-4V9" />
    </>
  ),
  // Floor tile, cracked
  Dropshot: <Path d="M12 2.500l8.2 4.750v9.500L12 21.500l-8.2-4.750v-9.500z M12 7l-2.5 4.5 4.5 2-2 4" />,
  // Homing ball with a trail
  Heatseeker: (
    <>
      <Circle cx={15.5} cy={8.5} r={5.5} />
      <Path d="M9 9.500L3 15.5 M11 13L4.5 19.5 M14.5 15.500L10 20" />
    </>
  ),
  // Power-up
  Rumble: <Path d="M13.5 2.500L5 13.500h6l-1 8 8.5-11h-6z" />,
  // Five events
  Pentathlon: (
    <>
      <Circle cx={12} cy={4.5} r={2.5} />
      <Circle cx={19.5} cy={10} r={2.5} />
      <Circle cx={16.5} cy={18.5} r={2.5} />
      <Circle cx={7.5} cy={18.5} r={2.5} />
      <Circle cx={4.5} cy={10} r={2.5} />
    </>
  ),
};

/** Decorative: the mode's name is always written next to it. */
export default function ModeIcon({ mode, size = 24 }: { mode: string; size?: number }) {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={modeColor(mode)}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {GLYPHS[mode] ?? <Circle cx={12} cy={12} r={8} />}
    </Svg>
  );
}
