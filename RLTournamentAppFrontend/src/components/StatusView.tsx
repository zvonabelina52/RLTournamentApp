import type { ReactNode } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { colors, fonts } from '../theme';
import BoostGauge from './BoostGauge';

type Props = { title: string; message?: string; loading?: boolean; children?: ReactNode };

/** Trophy in an empty gauge: loading, nothing to show, or page not found. */
export default function StatusView({ title, message, loading, children }: Props) {
  return (
    <View style={styles.container}>
      <BoostGauge size={260} loading={loading}>
        <Image source={require('../../assets/images/trophy-neon.png')} style={styles.trophy} alt="" />
      </BoostGauge>
      <Text role="heading" style={styles.title}>{title}</Text>
      {/* Keeps its height, so nothing jumps when the message appears */}
      <Text aria-live="polite" style={styles.message}>{message ?? ' '}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center', padding: 24, gap: 8 },
  trophy: { width: 150, height: 150 },
  title: { color: colors.text, fontFamily: fonts.display, fontSize: 32, lineHeight: 40, textAlign: 'center' },
  message: {
    color: colors.muted,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
    maxWidth: 360,
    marginBottom: 12,
  },
});
