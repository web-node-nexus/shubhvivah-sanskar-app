import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { colors } from '../theme/colors';

type Props = {
  children: React.ReactNode;
  style?: ViewStyle;
  padding?: number;
};

export function GlassCard({ children, style, padding = 14 }: Props) {
  return (
    <View style={[styles.wrap, style]}>
      <LinearGradient
        colors={['rgba(255,255,255,0.08)', 'rgba(212,175,55,0.04)', 'rgba(0,0,0,0.15)']}
        style={[styles.inner, { padding }]}
      >
        {children}
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    backgroundColor: 'rgba(74,21,32,0.55)',
  },
  inner: {
    borderRadius: 18,
  },
});
