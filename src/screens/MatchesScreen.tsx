import { Ionicons } from '@expo/vector-icons';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GradientButton } from '../components/GradientButton';
import { MatchListItem } from '../components/MatchListItem';
import { useApp } from '../context/AppContext';
import { MainTabParamList, RootStackParamList } from '../navigation/types';
import { MatchTab, ProfileFilter } from '../types';
import { colors } from '../theme/colors';

type Props = CompositeScreenProps<
  NativeStackScreenProps<MainTabParamList, 'Matches'>,
  NativeStackScreenProps<RootStackParamList>
>;

const TABS: { key: MatchTab; label: string }[] = [
  { key: 'all', label: 'All Matches' },
  { key: 'new', label: 'New' },
  { key: 'shortlisted', label: 'Shortlisted' },
  { key: 'premium', label: 'Premium' },
];

const FILTER_LABELS: Record<ProfileFilter, string> = {
  all: 'All Profiles',
  premium: 'Premium Only',
  verified: 'Verified Only',
  nearby: 'Nearby (50 km)',
};

export function MatchesScreen({ navigation }: Props) {
  const { getFilteredMatches, isShortlisted, toggleShortlist, setProfileFilter, profileFilter } =
    useApp();
  const [activeTab, setActiveTab] = useState<MatchTab>('all');
  const matches = getFilteredMatches(activeTab);

  const showFilterOptions = () => {
    Alert.alert('Filter Profiles', 'Show profiles matching:', [
      { text: FILTER_LABELS.all, onPress: () => setProfileFilter('all') },
      { text: FILTER_LABELS.premium, onPress: () => setProfileFilter('premium') },
      { text: FILTER_LABELS.verified, onPress: () => setProfileFilter('verified') },
      { text: FILTER_LABELS.nearby, onPress: () => setProfileFilter('nearby') },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  return (
    <View style={styles.container}>
      <SafeAreaView edges={['top']} style={styles.safe}>
        <View style={styles.header}>
          <Pressable onPress={() => navigation.navigate('Home')} style={styles.iconBtn}>
            <Ionicons name="arrow-back" size={22} color={colors.white} />
          </Pressable>
          <Text style={styles.title}>Matches</Text>
          <Pressable onPress={showFilterOptions} style={styles.iconBtn}>
            <Ionicons name="options-outline" size={22} color={colors.gold} />
          </Pressable>
        </View>

        <View style={styles.tabs}>
          {TABS.map((tab) => (
            <Pressable
              key={tab.key}
              onPress={() => setActiveTab(tab.key)}
              style={styles.tab}
            >
              <Text
                style={[styles.tabText, activeTab === tab.key && styles.tabTextActive]}
              >
                {tab.label}
              </Text>
              {activeTab === tab.key && <View style={styles.tabIndicator} />}
            </Pressable>
          ))}
        </View>

        <FlatList
          data={matches}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Text style={styles.empty}>No matches found in this category.</Text>
          }
          renderItem={({ item }) => (
            <MatchListItem
              profile={item}
              shortlisted={isShortlisted(item.id)}
              onPress={() =>
                navigation.navigate('ProfileDetail', { profileId: item.id })
              }
              onShortlist={() => toggleShortlist(item.id)}
              onMessage={() =>
                navigation.navigate('ChatConversation', { profileId: item.id })
              }
            />
          )}
          ListFooterComponent={
            <View style={styles.footer}>
              <LinearGradient
                colors={[colors.maroonCard, colors.maroonLight]}
                style={styles.footerCard}
              >
                <Text style={styles.footerTitle}>Unlock 1000+ Premium Matches</Text>
                <Text style={styles.footerSub}>
                  Get priority visibility and connect with verified premium profiles
                </Text>
                <GradientButton
                  title="Upgrade Now"
                  onPress={() => navigation.navigate('Premium')}
                  style={styles.footerBtn}
                />
              </LinearGradient>
            </View>
          }
        />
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
  iconBtn: { padding: 4, width: 36 },
  title: {
    fontFamily: 'PlayfairDisplay_600SemiBold',
    fontSize: 20,
    color: colors.white,
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  tab: {
    paddingHorizontal: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  tabText: {
    color: colors.whiteDim,
    fontSize: 12,
    fontWeight: '500',
  },
  tabTextActive: {
    color: colors.gold,
    fontWeight: '700',
  },
  tabIndicator: {
    position: 'absolute',
    bottom: 0,
    left: 8,
    right: 8,
    height: 2,
    backgroundColor: colors.gold,
    borderRadius: 1,
  },
  list: { padding: 16, paddingBottom: 100 },
  empty: {
    color: colors.whiteDim,
    textAlign: 'center',
    marginTop: 40,
    fontSize: 14,
  },
  footer: { marginTop: 8 },
  footerCard: {
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  footerTitle: {
    fontFamily: 'PlayfairDisplay_600SemiBold',
    color: colors.gold,
    fontSize: 16,
    textAlign: 'center',
  },
  footerSub: {
    color: colors.whiteDim,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 16,
  },
  footerBtn: { width: '100%' },
});
