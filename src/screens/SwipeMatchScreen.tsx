import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  Dimensions,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TrustBadgesRow } from '../components/TrustBadgesRow';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import { SwipeAction } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'SwipeMatch'>;

const { width } = Dimensions.get('window');

export function SwipeMatchScreen({ navigation }: Props) {
  const { profiles, skipped, interests, handleSwipe } = useApp();
  const queue = useMemo(
    () =>
      profiles.filter(
        (p) => !skipped.includes(p.id) && !interests.includes(p.id),
      ),
    [profiles, skipped, interests],
  );
  const [index, setIndex] = useState(0);
  const profile = queue[index];

  const act = (action: SwipeAction) => {
    if (!profile) return;
    handleSwipe(profile.id, action);
    if (action === 'interested' || action === 'super' || action === 'premium') {
      // brief success feel
    }
    setIndex((i) => i + 1);
  };

  if (!profile) {
    return (
      <View style={styles.container}>
        <SafeAreaView style={styles.safe}>
          <View style={styles.header}>
            <Pressable onPress={() => navigation.goBack()}>
              <Ionicons name="arrow-back" size={24} color={colors.white} />
            </Pressable>
            <Text style={styles.title}>Swipe Matches</Text>
            <View style={{ width: 24 }} />
          </View>
          <View style={styles.empty}>
            <Ionicons name="heart-circle" size={64} color={colors.gold} />
            <Text style={styles.emptyTitle}>You're all caught up!</Text>
            <Text style={styles.emptySub}>
              Check back later for new AI-powered matches.
            </Text>
            <Pressable style={styles.backBtn} onPress={() => navigation.goBack()}>
              <Text style={styles.backBtnText}>Back to Home</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  const score = profile.aiScores?.overall ?? 88;

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Pressable onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={colors.white} />
          </Pressable>
          <Text style={styles.title}>Swipe Matches</Text>
          <Pressable onPress={() => navigation.navigate('ProfileDetail', { profileId: profile.id })}>
            <Ionicons name="information-circle-outline" size={24} color={colors.gold} />
          </Pressable>
        </View>

        <View style={styles.cardWrap}>
          <Image source={profile.image} style={styles.photo} contentFit="cover" />
          <LinearGradient
            colors={['transparent', 'rgba(20,4,8,0.95)']}
            style={styles.overlay}
          />
          <View style={styles.scoreBadge}>
            <Text style={styles.scoreText}>{score}% AI Match</Text>
          </View>
          {profile.hasVideoIntro ? (
            <Pressable
              style={styles.videoBtn}
              onPress={() => Alert.alert('Video Intro', '30-second introduction playing...')}
            >
              <Ionicons name="play-circle" size={28} color={colors.gold} />
              <Text style={styles.videoText}>Video Intro</Text>
            </Pressable>
          ) : null}
          <View style={styles.info}>
            <Text style={styles.name}>
              {profile.name}, {profile.age}
            </Text>
            <Text style={styles.meta}>
              {profile.profession} · {profile.city}
            </Text>
            <TrustBadgesRow badges={profile.trustBadges} compact />
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable style={[styles.action, styles.skip]} onPress={() => act('skip')}>
            <Ionicons name="close" size={28} color={colors.danger} />
            <Text style={styles.actionLabel}>Skip</Text>
          </Pressable>
          <Pressable style={[styles.action, styles.super]} onPress={() => act('super')}>
            <Ionicons name="star" size={26} color={colors.gold} />
            <Text style={styles.actionLabel}>Super</Text>
          </Pressable>
          <Pressable
            style={[styles.action, styles.premium]}
            onPress={() => act('premium')}
          >
            <Ionicons name="diamond" size={24} color="#A78BFA" />
            <Text style={styles.actionLabel}>Premium</Text>
          </Pressable>
          <Pressable
            style={[styles.action, styles.like]}
            onPress={() => act('interested')}
          >
            <Ionicons name="heart" size={28} color="#EF4444" />
            <Text style={styles.actionLabel}>Interest</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.maroonDark },
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  title: {
    fontFamily: 'PlayfairDisplay_600SemiBold',
    fontSize: 18,
    color: colors.white,
  },
  cardWrap: {
    flex: 1,
    marginHorizontal: 16,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    maxHeight: width * 1.25,
  },
  photo: { ...StyleSheet.absoluteFillObject },
  overlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '45%',
  },
  scoreBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'rgba(212,175,55,0.95)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  scoreText: {
    color: colors.maroonDark,
    fontWeight: '800',
    fontSize: 12,
  },
  videoBtn: {
    position: 'absolute',
    top: 16,
    left: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0,0,0,0.45)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  videoText: { color: colors.gold, fontSize: 11, fontWeight: '700' },
  info: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 20,
    gap: 6,
  },
  name: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 26,
    color: colors.white,
  },
  meta: { color: colors.whiteMuted, fontSize: 13, marginBottom: 4 },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    paddingVertical: 20,
    paddingHorizontal: 8,
  },
  action: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    gap: 2,
  },
  skip: { borderColor: 'rgba(239,68,68,0.5)', backgroundColor: 'rgba(239,68,68,0.1)' },
  like: { borderColor: 'rgba(239,68,68,0.6)', backgroundColor: 'rgba(239,68,68,0.15)' },
  super: { borderColor: colors.border, backgroundColor: 'rgba(212,175,55,0.12)' },
  premium: { borderColor: 'rgba(167,139,250,0.5)', backgroundColor: 'rgba(167,139,250,0.12)' },
  actionLabel: { color: colors.whiteDim, fontSize: 9, fontWeight: '600' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 10 },
  emptyTitle: {
    fontFamily: 'PlayfairDisplay_600SemiBold',
    fontSize: 22,
    color: colors.white,
  },
  emptySub: { color: colors.whiteDim, textAlign: 'center', fontSize: 14 },
  backBtn: {
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    backgroundColor: colors.gold,
  },
  backBtnText: { color: colors.maroonDark, fontWeight: '800' },
});
