import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Profile } from '../types';
import { colors } from '../theme/colors';

type Props = {
  profile: Profile;
  onPress: () => void;
  onShortlist?: () => void;
  shortlisted?: boolean;
};

export function HomeProfileCard({
  profile,
  onPress,
  onShortlist,
  shortlisted,
}: Props) {
  return (
    <Pressable onPress={onPress} style={styles.card}>
      <View style={styles.photoWrap}>
        <Image source={profile.image} style={styles.photo} contentFit="cover" />
        <Pressable style={styles.heartBtn} onPress={onShortlist}>
          <Ionicons
            name={shortlisted ? 'heart' : 'heart-outline'}
            size={16}
            color={shortlisted ? '#F472B6' : colors.white}
          />
        </Pressable>
        <View style={styles.photoBadge}>
          <Text style={styles.photoBadgeText}>95% Verified</Text>
        </View>
      </View>
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={1}>
          {profile.name}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {profile.age} yrs • {profile.city}
        </Text>
        <Text style={styles.profession} numberOfLines={1}>
          {profile.profession}
        </Text>
        <View style={styles.verifiedRow}>
          <Ionicons name="checkmark-circle" size={12} color={colors.verified} />
          <Text style={styles.verifiedText}>95% Verified</Text>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 158,
    marginRight: 12,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: colors.maroonCard,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  photoWrap: {
    height: 130,
    position: 'relative',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  heartBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: 'rgba(34,197,94,0.9)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  photoBadgeText: {
    color: colors.white,
    fontSize: 9,
    fontWeight: '700',
  },
  body: {
    padding: 10,
    gap: 2,
  },
  name: {
    color: colors.white,
    fontSize: 14,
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
  verifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  verifiedText: {
    color: colors.verified,
    fontSize: 10,
    fontWeight: '600',
  },
});
