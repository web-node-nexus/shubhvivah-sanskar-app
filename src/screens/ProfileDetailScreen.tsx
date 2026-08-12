import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CallSessionModal } from '../components/CallSessionModal';
import { VerifiedBadge } from '../components/VerifiedBadge';
import { TrustBadgesRow } from '../components/TrustBadgesRow';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'ProfileDetail'>;
type CallMode = 'video' | 'audio' | 'meet' | 'intro';

export function ProfileDetailScreen({ navigation, route }: Props) {
  const { profileId } = route.params;
  const {
    getProfile,
    isShortlisted,
    toggleShortlist,
    sendInterest,
    hasInterest,
  } = useApp();
  const insets = useSafeAreaInsets();
  const profile = getProfile(profileId);
  const [callMode, setCallMode] = useState<CallMode | null>(null);

  if (!profile) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>Profile not found</Text>
      </View>
    );
  }

  const actions = [
    {
      icon: isShortlisted(profile.id) ? 'heart' : 'heart-outline',
      label: 'Shortlist',
      onPress: () => toggleShortlist(profile.id),
    },
    {
      icon: 'chatbubble-outline',
      label: 'Message',
      onPress: () =>
        navigation.navigate('ChatConversation', { profileId: profile.id }),
    },
    {
      icon: hasInterest(profile.id) ? 'checkmark-circle' : 'hand-left-outline',
      label: 'Interest',
      onPress: () => sendInterest(profile.id),
    },
    {
      icon: 'ellipsis-horizontal',
      label: 'More',
      onPress: () =>
        Alert.alert(profile.name, undefined, [
          { text: 'Share Profile', onPress: () => Alert.alert('Shared', 'Profile link copied.') },
          { text: 'Report', onPress: () => Alert.alert('Reported', 'Thanks. Our team will review.') },
          { text: 'Block', style: 'destructive', onPress: () => Alert.alert('Blocked', `${profile.name} has been blocked.`) },
          { text: 'Cancel', style: 'cancel' },
        ]),
    },
  ];

  const startCall = (mode: CallMode, disabled?: boolean) => {
    if (disabled) {
      Alert.alert('Intro', 'This profile has no video introduction yet.');
      return;
    }
    setCallMode(mode);
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.heroWrap}>
          <Image source={profile.image} style={styles.hero} contentFit="cover" />
          <LinearGradient
            colors={['rgba(45,10,20,0.5)', 'transparent', colors.maroonDark]}
            style={styles.heroGradient}
          />
          <Pressable
            onPress={() => navigation.goBack()}
            style={[styles.backBtn, { top: insets.top + 8 }]}
          >
            <Ionicons name="arrow-back" size={22} color={colors.white} />
          </Pressable>
          {profile.verified && (
            <View style={[styles.verifiedOnImage, { top: insets.top + 8 }]}>
              <VerifiedBadge />
            </View>
          )}
        </View>

        <View style={styles.body}>
          <View style={styles.nameRow}>
            <Text style={styles.name}>
              {profile.name}, {profile.age}
            </Text>
            <Ionicons name="shield-checkmark" size={22} color={colors.gold} />
          </View>
          <Text style={styles.location}>
            {profile.city} • {profile.distanceKm} KM away
          </Text>
          <Text style={styles.profession}>{profile.profession}</Text>

          {profile.aiScores ? (
            <View style={styles.aiBanner}>
              <Ionicons name="sparkles" size={18} color={colors.gold} />
              <Text style={styles.aiBannerText}>
                {profile.aiScores.overall}% AI Compatible · Personality{' '}
                {profile.aiScores.personality}% · Family {profile.aiScores.familyValues}%
              </Text>
            </View>
          ) : null}

          <TrustBadgesRow badges={profile.trustBadges} />

          <View style={styles.actionRow}>
            {actions.map((a) => (
              <Pressable key={a.label} onPress={a.onPress} style={styles.actionItem}>
                <View style={styles.actionCircle}>
                  <Ionicons
                    name={a.icon as keyof typeof Ionicons.glyphMap}
                    size={22}
                    color={colors.gold}
                  />
                </View>
                <Text style={styles.actionLabel}>{a.label}</Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.callRow}>
            {(
              [
                { icon: 'videocam' as const, label: 'Video', mode: 'video' as const },
                { icon: 'call' as const, label: 'Audio', mode: 'audio' as const },
                { icon: 'people' as const, label: 'Meet', mode: 'meet' as const },
                {
                  icon: 'play-circle' as const,
                  label: 'Intro',
                  mode: 'intro' as const,
                  disabled: !profile.hasVideoIntro,
                },
              ] as const
            ).map((c) => (
              <Pressable
                key={c.label}
                style={styles.callBtn}
                onPress={() => startCall(c.mode, 'disabled' in c ? c.disabled : false)}
              >
                <Ionicons name={c.icon} size={18} color={colors.gold} />
                <Text style={styles.callLabel}>{c.label}</Text>
              </Pressable>
            ))}
          </View>

          <Section title="About">
            <Text style={styles.about}>{profile.about}</Text>
          </Section>

          <Section title="Basic Information">
            <InfoRow label="Religion" value={profile.religion} />
            <InfoRow label="Caste" value={profile.caste} />
            <InfoRow label="Education" value={profile.education} />
            <InfoRow label="Occupation" value={profile.profession} />
            {profile.height ? <InfoRow label="Height" value={profile.height} /> : null}
            {profile.salary ? <InfoRow label="Salary" value={profile.salary} /> : null}
            {profile.diet ? <InfoRow label="Diet" value={profile.diet} /> : null}
            {profile.language ? <InfoRow label="Language" value={profile.language} /> : null}
            <InfoRow label="Manglik" value={profile.manglik ? 'Yes' : 'No'} />
            <InfoRow label="NRI" value={profile.nri ? 'Yes' : 'No'} />
          </Section>
        </View>
      </ScrollView>

      <CallSessionModal
        visible={callMode != null}
        mode={callMode ?? 'video'}
        name={profile.name}
        onClose={() => setCallMode(null)}
      />
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.maroonDark },
  error: { color: colors.white, textAlign: 'center', marginTop: 100 },
  heroWrap: { height: 380, position: 'relative' },
  hero: { width: '100%', height: '100%' },
  heroGradient: { ...StyleSheet.absoluteFillObject },
  backBtn: {
    position: 'absolute',
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.4)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifiedOnImage: {
    position: 'absolute',
    right: 16,
  },
  body: {
    marginTop: -24,
    backgroundColor: colors.maroonDark,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 40,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  name: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 24,
    color: colors.white,
    flex: 1,
  },
  location: {
    color: colors.whiteMuted,
    fontSize: 14,
    marginTop: 4,
  },
  profession: {
    color: colors.goldLight,
    fontSize: 14,
    marginTop: 2,
    marginBottom: 12,
  },
  aiBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(212,175,55,0.12)',
    borderRadius: 12,
    padding: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  aiBannerText: { flex: 1, color: colors.goldLight, fontSize: 11, lineHeight: 16 },
  callRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  callBtn: {
    width: '23%',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.maroonCard,
    borderRadius: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  callLabel: { color: colors.whiteDim, fontSize: 10 },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
    marginTop: 12,
    paddingVertical: 8,
  },
  actionItem: { alignItems: 'center', gap: 6 },
  actionCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.maroonCard,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    color: colors.whiteDim,
    fontSize: 11,
  },
  section: { marginBottom: 20 },
  sectionTitle: {
    fontFamily: 'PlayfairDisplay_600SemiBold',
    fontSize: 17,
    color: colors.gold,
    marginBottom: 10,
  },
  about: {
    color: colors.whiteMuted,
    fontSize: 14,
    lineHeight: 22,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  infoLabel: { color: colors.whiteDim, fontSize: 14 },
  infoValue: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '600',
    maxWidth: '60%',
    textAlign: 'right',
  },
});
