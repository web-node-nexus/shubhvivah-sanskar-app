import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Profile } from '../types';
import { colors } from '../theme/colors';
import { VerifiedBadge } from './VerifiedBadge';

type Props = {
  profile: Profile;
  shortlisted: boolean;
  onPress: () => void;
  onShortlist: () => void;
  onMessage: () => void;
};

export function MatchListItem({
  profile,
  shortlisted,
  onPress,
  onShortlist,
  onMessage,
}: Props) {
  return (
    <Pressable onPress={onPress} style={styles.row}>
      <Image source={profile.image} style={styles.avatar} contentFit="cover" />
      <View style={styles.content}>
        <View style={styles.nameRow}>
          <Text style={styles.name}>
            {profile.name}, {profile.age}
          </Text>
          {profile.verified && <VerifiedBadge small />}
        </View>
        <Text style={styles.meta}>{profile.city}</Text>
        <Text style={styles.profession} numberOfLines={1}>
          {profile.profession}
        </Text>
      </View>
      <View style={styles.actions}>
        <Pressable onPress={onShortlist} style={styles.actionBtn}>
          <Ionicons
            name={shortlisted ? 'heart' : 'heart-outline'}
            size={22}
            color={shortlisted ? '#F472B6' : colors.gold}
          />
        </Pressable>
        <Pressable onPress={onMessage} style={styles.actionBtn}>
          <Ionicons name="chatbubble-outline" size={20} color={colors.gold} />
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.maroonCard,
    borderRadius: 16,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.border,
  },
  content: {
    flex: 1,
    marginLeft: 12,
    gap: 2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  name: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '700',
  },
  meta: {
    color: colors.whiteMuted,
    fontSize: 12,
  },
  profession: {
    color: colors.goldLight,
    fontSize: 12,
  },
  actions: {
    gap: 4,
  },
  actionBtn: {
    padding: 8,
  },
});
