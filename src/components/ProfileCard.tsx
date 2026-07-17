import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Profile } from '../types';
import { colors } from '../theme/colors';
import { VerifiedBadge } from './VerifiedBadge';

type Props = {
  profile: Profile;
  onPress: () => void;
  compact?: boolean;
};

export function ProfileCard({ profile, onPress, compact }: Props) {
  return (
    <Pressable onPress={onPress} style={[styles.card, compact && styles.compact]}>
      <Image source={profile.image} style={styles.image} contentFit="cover" />
      <LinearGradient
        colors={['transparent', 'rgba(45,10,20,0.95)']}
        style={styles.gradient}
      />
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {profile.name}, {profile.age}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {profile.city}
        </Text>
        <Text style={styles.profession} numberOfLines={1}>
          {profile.profession}
        </Text>
        {profile.verified && <VerifiedBadge small />}
      </View>
      {profile.isPremium && (
        <View style={styles.premium}>
          <Ionicons name="diamond" size={10} color={colors.gold} />
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 150,
    height: 200,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: colors.maroonCard,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: 12,
  },
  compact: {
    width: 140,
    height: 185,
  },
  image: {
    ...StyleSheet.absoluteFillObject,
  },
  gradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '65%',
  },
  info: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 10,
    gap: 2,
  },
  name: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '700',
  },
  meta: {
    color: colors.whiteMuted,
    fontSize: 11,
  },
  profession: {
    color: colors.goldLight,
    fontSize: 10,
    marginBottom: 4,
  },
  premium: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(45,10,20,0.7)',
    borderRadius: 12,
    padding: 4,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
