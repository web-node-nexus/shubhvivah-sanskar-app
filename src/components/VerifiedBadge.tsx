import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';

type Props = {
  small?: boolean;
};

export function VerifiedBadge({ small }: Props) {
  return (
    <View style={[styles.badge, small && styles.small]}>
      <Ionicons name="checkmark-circle" size={small ? 12 : 14} color={colors.verified} />
      <Text style={[styles.text, small && styles.smallText]}>Verified</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.verifiedBg,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(34,197,94,0.3)',
  },
  small: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  text: {
    color: colors.verified,
    fontSize: 11,
    fontWeight: '600',
  },
  smallText: {
    fontSize: 10,
  },
});
