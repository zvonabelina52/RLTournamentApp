import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { colors } from '../theme';
import { GAUGE_TICKS } from '../utils/schedule';

const SWEEP_DEGREES = 270; // open at the bottom, like the boost meter in the game
const START_DEGREES = -SWEEP_DEGREES / 2;
const COMET_TICKS = 24;
const FILL_MS = 800;

const TICKS = Array.from({ length: GAUGE_TICKS }, (_, i) => {
  const angle = ((START_DEGREES + (i * SWEEP_DEGREES) / (GAUGE_TICKS - 1)) * Math.PI) / 180;
  const point = (radius: number) => ({
    x: Number((100 + radius * Math.sin(angle)).toFixed(2)),
    y: Number((100 - radius * Math.cos(angle)).toFixed(2)),
  });
  return { outer: point(97), inner: point(83) };
});

/** Moves from the number on screen to the new one, so the gauge fills when it appears. */
function useFill(target: number): number {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(0);
  const from = useRef(0);

  useEffect(() => {
    if (reduced) return;
    const start = Date.now();
    const origin = from.current;
    let frame = requestAnimationFrame(function step() {
      const t = Math.min(1, (Date.now() - start) / FILL_MS);
      from.current = Math.round(origin + (target - origin) * (1 - (1 - t) ** 3));
      setShown(from.current);
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [target, reduced]);

  return reduced ? target : shown;
}

type Props = {
  size: number;
  /** Lit segments, 0 to GAUGE_TICKS. */
  lit?: number;
  color?: string;
  /** Show a light running around the ring instead of a level. */
  loading?: boolean;
  children?: ReactNode;
};

export default function BoostGauge({ size, lit = 0, color = colors.blue, loading = false, children }: Props) {
  const filled = useFill(loading ? 0 : lit);

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 200 200">
        {TICKS.map(({ inner, outer }, i) => (
          <Line
            key={i}
            x1={inner.x}
            y1={inner.y}
            x2={outer.x}
            y2={outer.y}
            stroke={i < filled ? color : colors.line}
            strokeWidth={4.5}
          />
        ))}
      </Svg>
      {loading && <Comet size={size} />}
      <View style={styles.center}>{children}</View>
    </View>
  );
}

function Comet({ size }: { size: number }) {
  const reduced = useReducedMotion();
  const [turn] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (reduced) return;
    const animation = Animated.loop(
      Animated.timing(turn, {
        toValue: 1,
        duration: 1600,
        easing: Easing.linear,
        useNativeDriver: Platform.OS !== 'web',
      }),
    );
    animation.start();
    return () => animation.stop();
  }, [turn, reduced]);

  const rotate = turn.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ rotate }] }]}>
      <Svg width={size} height={size} viewBox="0 0 200 200">
        {TICKS.slice(0, COMET_TICKS).map(({ inner, outer }, i) => (
          <Line
            key={i}
            x1={inner.x}
            y1={inner.y}
            x2={outer.x}
            y2={outer.y}
            stroke={colors.blue}
            strokeOpacity={(i + 1) / COMET_TICKS}
            strokeWidth={4.5}
          />
        ))}
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  center: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
});
