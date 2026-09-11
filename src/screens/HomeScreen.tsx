import { Ionicons } from '@expo/vector-icons';
import { CompositeScreenProps } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AiFab } from '../components/AiFab';
import { CallSessionModal } from '../components/CallSessionModal';
import { GlassCard } from '../components/GlassCard';
import { HomeProfileCard } from '../components/HomeProfileCard';
import { PremiumGlowBadge } from '../components/PremiumGlowBadge';
import { ProgressRing } from '../components/ProgressRing';
import { SideMenu } from '../components/SideMenu';
import { StoriesRail } from '../components/StoriesRail';
import { TrustBadgesRow } from '../components/TrustBadgesRow';
import { useApp } from '../context/AppContext';
import { stories, images } from '../data/mockData';
import { MainTabParamList, RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import { Profile } from '../types';
import { getGreeting } from '../utils/helpers';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Home'>,
  NativeStackScreenProps<RootStackParamList>
>;

const QUICK_ACTIONS = [
  { icon: 'flash' as const, label: 'Swipe', screen: 'SwipeMatch' as const },
  { icon: 'heart-circle' as const, label: 'Matches', route: 'Matches' as const },
  { icon: 'sparkles' as const, label: 'Ask AI', screen: 'AIAssistant' as const },
  { icon: 'calendar' as const, label: 'Planner', screen: 'WeddingPlanner' as const },
  { icon: 'people' as const, label: 'Family', screen: 'FamilyMode' as const },
];

function SectionHeader({
  title,
  onPress,
}: {
  title: string;
  onPress?: () => void;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {onPress ? (
        <Pressable onPress={onPress}>
          <Text style={styles.viewAll}>View All</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function HorizontalProfiles({
  data,
  onOpen,
  onShortlist,
  isShortlisted,
}: {
  data: Profile[];
  onOpen: (id: string) => void;
  onShortlist: (id: string) => void;
  isShortlisted: (id: string) => boolean;
}) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      {data.map((profile) => (
        <HomeProfileCard
          key={profile.id}
          profile={profile}
          shortlisted={isShortlisted(profile.id)}
          onShortlist={() => onShortlist(profile.id)}
          onPress={() => onOpen(profile.id)}
        />
      ))}
    </ScrollView>
  );
}

function AiScoreCard({ profile }: { profile: Profile }) {
  const s = profile.aiScores;
  if (!s) return null;
  const rows = [
    { label: 'Personality', value: s.personality },
    { label: 'Family Values', value: s.familyValues },
    { label: 'Lifestyle', value: s.lifestyle },
    { label: 'Career', value: s.career },
    ...(s.horoscope != null
      ? [{ label: 'Horoscope', value: s.horoscope }]
      : []),
  ];
  return (
    <GlassCard style={{ marginRight: 12, width: 260 }} padding={14}>
      <View style={styles.aiTop}>
        <Image source={profile.image} style={styles.aiAvatar} contentFit="cover" />
        <View style={{ flex: 1 }}>
          <Text style={styles.aiName}>{profile.name}</Text>
          <Text style={styles.aiOverall}>{s.overall}% Compatible</Text>
        </View>
      </View>
      {rows.map((r) => (
        <View key={r.label} style={styles.aiRow}>
          <Text style={styles.aiLabel}>{r.label}</Text>
          <View style={styles.aiBarBg}>
            <LinearGradient
              colors={[...colors.goldGradient]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.aiBarFill, { width: `${r.value}%` }]}
            />
          </View>
          <Text style={styles.aiPct}>{r.value}%</Text>
        </View>
      ))}
    </GlassCard>
  );
}

export function HomeScreen({ navigation }: Props) {
  const {
    user,
    profiles,
    searchQuery,
    setSearchQuery,
    searchProfiles,
    isShortlisted,
    toggleShortlist,
    getUnreadNotificationCount,
  } = useApp();

  const [localSearch, setLocalSearch] = useState('');
  const [activeQuery, setActiveQuery] = useState(searchQuery);
  const [menuOpen, setMenuOpen] = useState(false);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [voiceText, setVoiceText] = useState('');
  const [callMode, setCallMode] = useState<'video' | 'audio' | 'meet' | 'intro' | null>(null);
  const unreadNotifs = getUnreadNotificationCount();

  const recommended = searchProfiles(activeQuery).slice(0, 6);
  const luckyMatch = useMemo(
    () =>
      [...profiles].sort(
        (a, b) => (b.aiScores?.overall ?? 0) - (a.aiScores?.overall ?? 0),
      )[0],
    [profiles],
  );
  const trendingBrides = profiles.filter((p) => p.gender === 'bride');
  const trendingGrooms = profiles.filter((p) => p.gender === 'groom');
  const newVerified = profiles.filter((p) => p.verified && p.isNew);
  const recentlyJoined = profiles.filter((p) => p.isNew);
  const nearYou = [...profiles]
    .filter((p) => (p.distanceKm ?? 99) <= 50)
    .sort((a, b) => (a.distanceKm ?? 99) - (b.distanceKm ?? 99));
  const premiumMembers = profiles.filter((p) => p.isPremium);

  const openProfile = (id: string) =>
    navigation.navigate('ProfileDetail', { profileId: id });

  const commitSearch = (raw?: string) => {
    const q = (raw ?? localSearch).trim();
    setSearchQuery(q);
    setActiveQuery(q);
    setLocalSearch('');
  };

  const runImageSearch = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Allow photos to search similar profiles.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
    });
    if (result.canceled) return;
    const matches = searchProfiles('').slice(0, 4);
    Alert.alert(
      'Image Search',
      `Found ${matches.length} similar profiles based on your photo.`,
      [
        {
          text: 'View Top Match',
          onPress: () => matches[0] && openProfile(matches[0].id),
        },
        { text: 'OK' },
      ],
    );
  };

  const applyVoiceSearch = () => {
    const q = voiceText.trim();
    if (!q) {
      Alert.alert('Voice Search', 'Please type or speak your search.');
      return;
    }
    commitSearch(q);
    setVoiceOpen(false);
    setVoiceText('');
    Alert.alert('Voice Search', `Showing results for "${q}"`);
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#1A0508', colors.maroonDark, '#120308']}
        style={StyleSheet.absoluteFillObject}
      />
      <SafeAreaView edges={['top']} style={styles.safe}>
        <View style={styles.header}>
          <Pressable style={styles.headerBtn} onPress={() => setMenuOpen(true)}>
            <Ionicons name="menu" size={24} color={colors.gold} />
          </Pressable>
          <View style={styles.headerCenter}>
            <View style={styles.headerLogoWrap}>
              <Image source={images.logo} style={styles.headerLogo} contentFit="cover" />
            </View>
            <Text style={styles.headerTitle}>Subhvivahsanskar</Text>
            <PremiumGlowBadge tier={user.premiumTier ?? 'diamond'} />
          </View>
          <Pressable
            style={styles.headerBtn}
            onPress={() => navigation.navigate('Notifications')}
          >
            <Ionicons name="notifications-outline" size={22} color={colors.gold} />
            {unreadNotifs > 0 ? (
              <View style={styles.notifBadge}>
                <Text style={styles.notifText}>
                  {unreadNotifs > 9 ? '9+' : unreadNotifs}
                </Text>
              </View>
            ) : null}
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
        >
          {/* Hero greeting */}
          <GlassCard padding={16}>
            <Text style={styles.greeting}>{getGreeting(user.name || 'Member')} 👋</Text>
            <View style={styles.heroStats}>
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{user.aiMatchScore ?? 98}%</Text>
                <Text style={styles.statLabel}>AI Match Score</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statBox}>
                <Text style={styles.statValue}>{user.dailyNewMatches ?? 12}</Text>
                <Text style={styles.statLabel}>New Matches</Text>
              </View>
              <View style={styles.statDivider} />
              <ProgressRing
                progress={user.profileCompletion}
                size={64}
                label="Profile"
              />
            </View>
          </GlassCard>

          {/* Stories */}
          <SectionHeader title="Stories" onPress={() => navigation.navigate('SuccessStories')} />
          <StoriesRail
            stories={stories}
            onPress={(s) =>
              Alert.alert(s.name, `${s.type} story — Instagram-style viewer coming next.`)
            }
          />

          {/* Smart search */}
          <View style={styles.searchRow}>
            <View style={styles.searchBox}>
              <Ionicons name="search" size={18} color={colors.whiteDim} />
              <TextInput
                style={styles.searchInput}
                value={localSearch}
                onChangeText={setLocalSearch}
                placeholder="Smart search by name, city, profession..."
                placeholderTextColor={colors.whiteDim}
                returnKeyType="search"
                blurOnSubmit
                onSubmitEditing={() => commitSearch()}
              />
              <Pressable onPress={() => commitSearch()} hitSlop={8}>
                <Ionicons name="arrow-forward-circle" size={22} color={colors.gold} />
              </Pressable>
              <Pressable onPress={() => setVoiceOpen(true)}>
                <Ionicons name="mic" size={20} color={colors.gold} />
              </Pressable>
              <Pressable onPress={runImageSearch}>
                <Ionicons name="image-outline" size={20} color={colors.gold} />
              </Pressable>
            </View>
            <Pressable
              style={styles.filterBtn}
              onPress={() => navigation.navigate('AdvancedFilters')}
            >
              <Ionicons name="options-outline" size={20} color={colors.gold} />
            </Pressable>
          </View>

          {/* Quick actions */}
          <SectionHeader title="Premium Actions" onPress={() => setMenuOpen(true)} />
          <View style={styles.quickRow}>
            {QUICK_ACTIONS.map((item) => (
              <Pressable
                key={item.label}
                style={styles.quickItem}
                onPress={() => {
                  if ('route' in item && item.route) navigation.navigate(item.route);
                  else if (item.screen) navigation.navigate(item.screen);
                }}
              >
                <View style={styles.quickCircle}>
                  <Ionicons name={item.icon} size={20} color={colors.gold} />
                </View>
                <Text style={styles.quickLabel}>{item.label}</Text>
              </Pressable>
            ))}
          </View>

          {/* Lucky Match of the Day */}
          {luckyMatch ? (
            <>
              <SectionHeader title="Lucky Match of the Day" />
              <Pressable onPress={() => openProfile(luckyMatch.id)}>
                <GlassCard padding={0}>
                  <View style={styles.luckyRow}>
                    <Image
                      source={luckyMatch.image}
                      style={styles.luckyImg}
                      contentFit="cover"
                    />
                    <View style={styles.luckyInfo}>
                      <Text style={styles.luckyTitle}>
                        {luckyMatch.name}, {luckyMatch.age}
                      </Text>
                      <Text style={styles.luckySub}>
                        {luckyMatch.aiScores?.overall ?? 95}% AI Compatible ·{' '}
                        {luckyMatch.city}
                      </Text>
                      <TrustBadgesRow badges={luckyMatch.trustBadges?.slice(0, 4)} compact />
                      <View style={styles.luckyActions}>
                        <Pressable
                          style={styles.luckyBtn}
                          onPress={() => navigation.navigate('SwipeMatch')}
                        >
                          <Text style={styles.luckyBtnText}>Swipe Now</Text>
                        </Pressable>
                        {luckyMatch.hasVideoIntro ? (
                          <Pressable
                            onPress={() => setCallMode('intro')}
                          >
                            <Ionicons name="videocam" size={22} color={colors.gold} />
                          </Pressable>
                        ) : null}
                      </View>
                    </View>
                  </View>
                </GlassCard>
              </Pressable>
            </>
          ) : null}

          {/* AI Match Recommendation */}
          <SectionHeader
            title="AI Match Recommendation"
            onPress={() => navigation.navigate('AIAssistant')}
          />
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {profiles
              .filter((p) => p.aiScores)
              .map((p) => (
                <Pressable key={p.id} onPress={() => openProfile(p.id)}>
                  <AiScoreCard profile={p} />
                </Pressable>
              ))}
          </ScrollView>

          {/* Daily Match Card */}
          <SectionHeader title="Daily Match Card" />
          <Pressable
            onPress={() => navigation.navigate('SwipeMatch')}
            style={styles.dailyCard}
          >
            <LinearGradient
              colors={['rgba(212,175,55,0.25)', 'rgba(45,10,20,0.95)']}
              style={styles.dailyGradient}
            >
              <Ionicons name="sparkles" size={28} color={colors.gold} />
              <View style={{ flex: 1 }}>
                <Text style={styles.dailyTitle}>Your curated daily deck is ready</Text>
                <Text style={styles.dailySub}>
                  Swipe · Interest · Super · Premium Like
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.gold} />
            </LinearGradient>
          </Pressable>

          {/* Premium UI sections */}
          <SectionHeader
            title="Recommended For You"
            onPress={() => navigation.navigate('Matches')}
          />
          <HorizontalProfiles
            data={recommended}
            onOpen={openProfile}
            onShortlist={toggleShortlist}
            isShortlisted={isShortlisted}
          />

          <SectionHeader title="Near You" />
          <HorizontalProfiles
            data={nearYou}
            onOpen={openProfile}
            onShortlist={toggleShortlist}
            isShortlisted={isShortlisted}
          />

          <SectionHeader title="Trending Brides" />
          <HorizontalProfiles
            data={trendingBrides}
            onOpen={openProfile}
            onShortlist={toggleShortlist}
            isShortlisted={isShortlisted}
          />

          <SectionHeader title="Trending Grooms" />
          <HorizontalProfiles
            data={trendingGrooms}
            onOpen={openProfile}
            onShortlist={toggleShortlist}
            isShortlisted={isShortlisted}
          />

          <SectionHeader title="New Verified Profiles" />
          <HorizontalProfiles
            data={newVerified.length ? newVerified : profiles.filter((p) => p.verified)}
            onOpen={openProfile}
            onShortlist={toggleShortlist}
            isShortlisted={isShortlisted}
          />

          <SectionHeader title="Recently Joined" />
          <HorizontalProfiles
            data={recentlyJoined.length ? recentlyJoined : profiles}
            onOpen={openProfile}
            onShortlist={toggleShortlist}
            isShortlisted={isShortlisted}
          />

          <SectionHeader
            title="Premium Members"
            onPress={() => navigation.navigate('Premium')}
          />
          <HorizontalProfiles
            data={premiumMembers}
            onOpen={openProfile}
            onShortlist={toggleShortlist}
            isShortlisted={isShortlisted}
          />

          {/* Video & Call strip */}
          <SectionHeader title="Connect Live" />
          <View style={styles.connectRow}>
            {(
              [
                { icon: 'videocam' as const, label: 'Video Call', mode: 'video' as const },
                { icon: 'call' as const, label: 'Audio Call', mode: 'audio' as const },
                { icon: 'people' as const, label: 'Virtual Meet', mode: 'meet' as const },
                { icon: 'play-circle' as const, label: '30s Intro', mode: 'intro' as const },
              ] as const
            ).map((c) => (
              <Pressable
                key={c.label}
                style={styles.connectItem}
                onPress={() => {
                  if (!luckyMatch) {
                    Alert.alert(c.label, 'Open a profile to start connecting.');
                    return;
                  }
                  setCallMode(c.mode);
                }}
              >
                <Ionicons name={c.icon} size={22} color={colors.gold} />
                <Text style={styles.connectLabel}>{c.label}</Text>
              </Pressable>
            ))}
          </View>

          {/* Success stories */}
          <Pressable
            style={styles.successCard}
            onPress={() => navigation.navigate('SuccessStories')}
          >
            <LinearGradient
              colors={['rgba(70,15,28,0.95)', 'rgba(45,10,20,0.98)']}
              style={styles.successGradient}
            >
              <View style={styles.successLeft}>
                <Text style={styles.successTitle}>Success Stories</Text>
                <Text style={styles.successSub}>
                  Real people, Real connections, Real love.
                </Text>
                <View style={styles.storiesBtn}>
                  <Text style={styles.storiesBtnText}>View Carousel</Text>
                </View>
              </View>
              <Image
                source={require('../../assets/images/success-stories.png')}
                style={styles.successImg}
                contentFit="cover"
              />
            </LinearGradient>
          </Pressable>

          {/* Premium CTA */}
          <Pressable
            onPress={() => navigation.navigate('Premium')}
            style={styles.premiumBanner}
          >
            <LinearGradient
              colors={['rgba(60,12,24,0.98)', 'rgba(45,10,20,0.95)']}
              style={styles.premiumGradient}
            >
              <Ionicons name="diamond" size={28} color={colors.gold} />
              <View style={{ flex: 1 }}>
                <Text style={styles.premiumTitle}>Gold · Platinum · Diamond · VIP</Text>
                <Text style={styles.premiumSub}>
                  Unlimited chat · AI Match Boost · Priority visibility
                </Text>
              </View>
            </LinearGradient>
          </Pressable>
        </ScrollView>
      </SafeAreaView>

      <AiFab onPress={() => navigation.navigate('AIAssistant')} />
      <SideMenu visible={menuOpen} onClose={() => setMenuOpen(false)} />
      <CallSessionModal
        visible={callMode != null}
        mode={callMode ?? 'video'}
        name={luckyMatch?.name || 'Match'}
        onClose={() => setCallMode(null)}
      />
      <Modal visible={voiceOpen} transparent animationType="fade" onRequestClose={() => setVoiceOpen(false)}>
        <View style={styles.voiceOverlay}>
          <View style={styles.voiceCard}>
            <Ionicons name="mic" size={36} color={colors.gold} />
            <Text style={styles.voiceTitle}>Voice Search</Text>
            <Text style={styles.voiceSub}>Speak using keyboard mic, or type what you want</Text>
            <TextInput
              style={styles.voiceInput}
              value={voiceText}
              onChangeText={setVoiceText}
              placeholder="e.g. Software engineer in Indore"
              placeholderTextColor={colors.whiteDim}
              autoFocus
            />
            <View style={styles.voiceActions}>
              <Pressable onPress={() => setVoiceOpen(false)}>
                <Text style={styles.voiceCancel}>Cancel</Text>
              </Pressable>
              <Pressable onPress={applyVoiceSearch}>
                <Text style={styles.voiceGo}>Search</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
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
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(212,175,55,0.12)',
  },
  headerBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenter: { alignItems: 'center', gap: 4 },
  headerLogoWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'rgba(212,175,55,0.55)',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  headerLogo: { width: '100%', height: '100%' },
  headerTitle: {
    fontFamily: 'PlayfairDisplay_600SemiBold',
    fontSize: 15,
    color: colors.white,
  },
  notifBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: '#EF4444',
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  notifText: { color: colors.white, fontSize: 9, fontWeight: '700' },
  scroll: { padding: 16, paddingBottom: 130, gap: 14 },
  greeting: {
    fontFamily: 'PlayfairDisplay_600SemiBold',
    fontSize: 22,
    color: colors.white,
    marginBottom: 14,
  },
  heroStats: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statBox: { alignItems: 'center', flex: 1 },
  statValue: {
    color: colors.gold,
    fontSize: 22,
    fontWeight: '800',
  },
  statLabel: { color: colors.whiteDim, fontSize: 10, marginTop: 2 },
  statDivider: {
    width: 1,
    height: 36,
    backgroundColor: colors.borderLight,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  sectionTitle: {
    fontFamily: 'PlayfairDisplay_600SemiBold',
    fontSize: 17,
    color: colors.white,
  },
  viewAll: { color: colors.gold, fontSize: 12, fontWeight: '600' },
  searchRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.maroonCard,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  searchInput: { flex: 1, color: colors.white, fontSize: 13, padding: 0 },
  filterBtn: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: colors.maroonCard,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  quickRow: { flexDirection: 'row', justifyContent: 'space-between' },
  quickItem: { alignItems: 'center', gap: 6, width: '19%' },
  quickCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(212,175,55,0.12)',
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLabel: {
    color: colors.whiteDim,
    fontSize: 9,
    textAlign: 'center',
    fontWeight: '500',
  },
  luckyRow: { flexDirection: 'row', minHeight: 140 },
  luckyImg: { width: 120, height: '100%', minHeight: 140 },
  luckyInfo: { flex: 1, padding: 12, gap: 6 },
  luckyTitle: {
    fontFamily: 'PlayfairDisplay_600SemiBold',
    fontSize: 16,
    color: colors.white,
  },
  luckySub: { color: colors.goldLight, fontSize: 11 },
  luckyActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 4,
  },
  luckyBtn: {
    backgroundColor: colors.gold,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
  },
  luckyBtnText: {
    color: colors.maroonDark,
    fontWeight: '800',
    fontSize: 11,
  },
  aiTop: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  aiAvatar: { width: 44, height: 44, borderRadius: 22 },
  aiName: { color: colors.white, fontWeight: '700', fontSize: 14 },
  aiOverall: { color: colors.gold, fontSize: 12, fontWeight: '700', marginTop: 2 },
  aiRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 6 },
  aiLabel: { width: 78, color: colors.whiteDim, fontSize: 10 },
  aiBarBg: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.1)',
    overflow: 'hidden',
  },
  aiBarFill: { height: '100%', borderRadius: 3 },
  aiPct: { width: 32, color: colors.goldLight, fontSize: 10, textAlign: 'right' },
  dailyCard: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  dailyGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
  },
  dailyTitle: { color: colors.white, fontWeight: '700', fontSize: 14 },
  dailySub: { color: colors.whiteDim, fontSize: 11, marginTop: 2 },
  connectRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  connectItem: {
    width: '23%',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.maroonCard,
    borderRadius: 14,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  connectLabel: { color: colors.whiteDim, fontSize: 9, textAlign: 'center' },
  successCard: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  successGradient: { flexDirection: 'row', minHeight: 120 },
  successLeft: { flex: 1, padding: 16, gap: 6 },
  successTitle: {
    fontFamily: 'PlayfairDisplay_600SemiBold',
    fontSize: 16,
    color: colors.white,
  },
  successSub: { color: colors.whiteDim, fontSize: 11, lineHeight: 16 },
  storiesBtn: {
    alignSelf: 'flex-start',
    marginTop: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(232,93,117,0.5)',
  },
  storiesBtnText: { color: colors.white, fontSize: 11, fontWeight: '600' },
  successImg: { width: 120, minHeight: 120 },
  premiumBanner: {
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
  },
  premiumGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
  },
  premiumTitle: { color: colors.gold, fontWeight: '800', fontSize: 14 },
  premiumSub: { color: colors.whiteDim, fontSize: 11, marginTop: 3 },
  voiceOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  voiceCard: {
    width: '100%',
    backgroundColor: colors.maroonCard,
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    gap: 10,
  },
  voiceTitle: { color: colors.white, fontSize: 18, fontWeight: '700' },
  voiceSub: { color: colors.whiteDim, fontSize: 12, textAlign: 'center' },
  voiceInput: {
    width: '100%',
    marginTop: 8,
    backgroundColor: colors.maroonDark,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderLight,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: colors.white,
  },
  voiceActions: {
    marginTop: 8,
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  voiceCancel: { color: colors.whiteDim, fontWeight: '600', padding: 8 },
  voiceGo: { color: colors.gold, fontWeight: '800', padding: 8 },
});
