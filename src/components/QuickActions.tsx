import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';

type Action = {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
};

type Props = {
  actions: Action[];
};

export function QuickActions({ actions }: Props) {
  return (
    <View style={styles.row}>
      {actions.map((action) => (
        <Pressable key={action.label} onPress={action.onPress} style={styles.item}>
          <LinearGradient
            colors={[...colors.goldGradient]}
            style={styles.circle}
          >
            <Ionicons name={action.icon} size={22} color={colors.maroonDark} />
          </LinearGradient>
          <Text style={styles.label}>{action.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
  },
  item: {
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  circle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.gold,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  label: {
    color: colors.whiteMuted,
    fontSize: 11,
    fontWeight: '500',
    textAlign: 'center',
  },
});
