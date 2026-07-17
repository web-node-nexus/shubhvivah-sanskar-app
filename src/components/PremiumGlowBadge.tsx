import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme/colors';
import { PremiumTier } from '../types';

const TIER_LABEL: Record<PremiumTier, string> = {
  gold: 'GOLD',
  platinum: 'PLATINUM',
  diamond: 'DIAMOND',
  vip: 'VIP',
};

type Props = {
  tier?: PremiumTier;
};

export function PremiumGlowBadge({ tier = 'diamond' }: Props) {
  const glow = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 1, duration: 1200, useNativeDriver: true }),
        Animated.timing(glow, { toValue: 0.4, duration: 1200, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [glow]);

  return (
    <View style={styles.wrap}>
      <Animated.View style={[styles.glow, { opacity: glow }]} />
      <LinearGradient colors={[...colors.goldGradient]} style={styles.badge}>
        <Ionicons name="diamond" size={12} color={colors.maroonDark} />
        <Text style={styles.text}>{TIER_LABEL[tier]}</Text>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center' },
  glow: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.gold,
    borderRadius: 20,
    transform: [{ scale: 1.2 }],
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
  },
  text: {
    color: colors.maroonDark,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});
