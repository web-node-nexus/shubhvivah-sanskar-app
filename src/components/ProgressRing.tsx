import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';

type Props = {
  progress: number;
  size?: number;
  label?: string;
};

export function ProgressRing({ progress, size = 72, label }: Props) {
  const pct = Math.max(0, Math.min(100, progress));
  const stroke = 6;
  const half = size / 2;

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={[
          styles.ring,
          {
            width: size,
            height: size,
            borderRadius: half,
            borderWidth: stroke,
            borderColor: 'rgba(212,175,55,0.2)',
          },
        ]}
      />
      <View
        style={[
          styles.ring,
          {
            width: size,
            height: size,
            borderRadius: half,
            borderWidth: stroke,
            borderColor: colors.gold,
            borderTopColor: pct > 12 ? colors.gold : 'transparent',
            borderRightColor: pct > 37 ? colors.gold : 'transparent',
            borderBottomColor: pct > 62 ? colors.gold : 'transparent',
            borderLeftColor: pct > 87 ? colors.gold : 'transparent',
            transform: [{ rotate: '-45deg' }],
            position: 'absolute',
          },
        ]}
      />
      <View style={styles.center}>
        <Text style={styles.pct}>{pct}%</Text>
        {label ? <Text style={styles.label}>{label}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  ring: {
    position: 'absolute',
  },
  center: { alignItems: 'center' },
  pct: {
    color: colors.gold,
    fontWeight: '700',
    fontSize: 14,
  },
  label: {
    color: colors.whiteDim,
    fontSize: 8,
    marginTop: 1,
  },
});
