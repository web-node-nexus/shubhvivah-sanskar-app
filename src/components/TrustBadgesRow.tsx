import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { TrustBadge } from '../types';

const BADGE_META: Record<
  TrustBadge,
  { label: string; icon: keyof typeof Ionicons.glyphMap }
> = {
  kyc: { label: 'KYC', icon: 'shield-checkmark' },
  govtId: { label: 'Govt ID', icon: 'card' },
  photo: { label: 'Photo', icon: 'camera' },
  mobile: { label: 'Mobile', icon: 'call' },
  income: { label: 'Income', icon: 'cash' },
  profession: { label: 'Profession', icon: 'briefcase' },
  family: { label: 'Family', icon: 'people' },
  police: { label: 'Police', icon: 'ribbon' },
};

type Props = {
  badges?: TrustBadge[];
  compact?: boolean;
};

export function TrustBadgesRow({ badges = [], compact }: Props) {
  if (!badges.length) return null;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {badges.map((b) => {
        const meta = BADGE_META[b];
        return (
          <View key={b} style={[styles.chip, compact && styles.chipCompact]}>
            <Ionicons name={meta.icon} size={compact ? 10 : 12} color={colors.verified} />
            <Text style={[styles.label, compact && styles.labelCompact]}>{meta.label}</Text>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: 6, paddingVertical: 2 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.verifiedBg,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: 'rgba(34,197,94,0.35)',
  },
  chipCompact: { paddingHorizontal: 6, paddingVertical: 3 },
  label: { color: colors.verified, fontSize: 10, fontWeight: '700' },
  labelCompact: { fontSize: 9 },
});
