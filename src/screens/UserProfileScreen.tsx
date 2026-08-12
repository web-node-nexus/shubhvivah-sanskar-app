import { Ionicons } from '@expo/vector-icons';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { VerifiedBadge } from '../components/VerifiedBadge';
import { useApp } from '../context/AppContext';
import { MainTabParamList, RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';

type Props = CompositeScreenProps<
  NativeStackScreenProps<MainTabParamList, 'Profile'>,
  NativeStackScreenProps<RootStackParamList>
>;

type MenuItem = {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  screen?:
    | 'EditProfile'
    | 'PartnerPreferences'
    | 'Premium'
    | 'Privacy'
    | 'Activity'
    | 'Help'
    | 'Settings';
  badge?: string;
  danger?: boolean;
  onPress?: () => void;
};

export function UserProfileScreen({ navigation }: Props) {
  const { user, logout } = useApp();
  const avatarSource = user.imageUri
    ? { uri: user.imageUri }
    : user.image
      ? user.image
      : null;

  const menuItems: MenuItem[] = [
    { icon: 'create-outline', label: 'Edit Profile', screen: 'EditProfile' },
    { icon: 'heart-outline', label: 'Partner Preferences', screen: 'PartnerPreferences' },
    {
      icon: 'diamond-outline',
      label: 'My Premium Plan',
      screen: 'Premium',
      badge: user.isPremium ? 'Active' : undefined,
    },
    { icon: 'shield-outline', label: 'Privacy & Security', screen: 'Privacy' },
    { icon: 'pulse-outline', label: 'My Activity', screen: 'Activity' },
    { icon: 'help-circle-outline', label: 'Help & Support', screen: 'Help' },
    { icon: 'settings-outline', label: 'Settings', screen: 'Settings' },
    {
      icon: 'log-out-outline',
      label: 'Logout',
      danger: true,
      onPress: () =>
        Alert.alert('Logout', 'Are you sure you want to logout?', [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Logout', style: 'destructive', onPress: () => logout() },
        ]),
    },
  ];

  return (
    <View style={styles.container}>
      <SafeAreaView edges={['top']} style={styles.safe}>
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.header}>
            <Pressable
              style={styles.avatarWrap}
              onPress={() => navigation.navigate('EditProfile')}
            >
              {avatarSource ? (
                <Image source={avatarSource} style={styles.avatar} contentFit="cover" />
              ) : (
                <View style={styles.avatarEmpty}>
                  <Ionicons name="camera" size={28} color={colors.gold} />
                  <Text style={styles.avatarHint}>Add Photo</Text>
                </View>
              )}
            </Pressable>
            {user.profileCompletion >= 80 ? (
              <View style={styles.verifiedCenter}>
                <VerifiedBadge />
              </View>
            ) : null}
            <Text style={styles.name}>{user.name || 'Complete your profile'}</Text>
            <Text style={styles.subMeta}>
              {[user.city, user.profession].filter(Boolean).join(' • ') ||
                'Tap Edit Profile to add your details'}
            </Text>
            {user.isPremium && (
              <View style={styles.premiumBadge}>
                <Ionicons name="ribbon" size={14} color={colors.gold} />
                <Text style={styles.premiumText}>
                  {user.premiumTier ? user.premiumTier.toUpperCase() : 'Premium'} Member
                </Text>
              </View>
            )}
          </View>

          <View style={styles.completion}>
            <View style={styles.completionHeader}>
              <Text style={styles.completionTitle}>Profile Completion</Text>
              <Text style={styles.completionPct}>{user.profileCompletion}%</Text>
            </View>
            <View style={styles.progressBg}>
              <LinearGradient
                colors={[...colors.goldGradient]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={[styles.progressFill, { width: `${user.profileCompletion}%` }]}
              />
            </View>
            <Text style={styles.completionSub}>
              Complete your profile to get better matches
            </Text>
          </View>

          <View style={styles.menu}>
            {menuItems.map((item) => (
              <Pressable
                key={item.label}
                onPress={() => {
                  if (item.onPress) item.onPress();
                  else if (item.screen) navigation.navigate(item.screen);
                }}
                style={[styles.menuItem, item.danger && styles.logoutItem]}
              >
                <Ionicons
                  name={item.icon}
                  size={22}
                  color={item.danger ? colors.danger : colors.gold}
                />
                <Text
                  style={[
                    styles.menuLabel,
                    item.danger && styles.danger,
                    item.danger && styles.logoutLabel,
                  ]}
                >
                  {item.label}
                </Text>
                {item.badge && (
                  <View style={styles.activeBadge}>
                    <Text style={styles.activeText}>{item.badge}</Text>
                  </View>
                )}
                {!item.danger && (
                  <Ionicons name="chevron-forward" size={18} color={colors.whiteDim} />
                )}
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.maroonDark },
  safe: { flex: 1 },
  scroll: { padding: 20, paddingBottom: 100 },
  header: { alignItems: 'center', marginBottom: 24 },
  avatarWrap: { marginBottom: 10 },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: colors.gold,
  },
  avatarEmpty: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: colors.gold,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: colors.maroonCard,
  },
  avatarHint: { color: colors.whiteDim, fontSize: 11, fontWeight: '600' },
  subMeta: {
    color: colors.whiteMuted,
    fontSize: 13,
    textAlign: 'center',
    marginTop: 4,
    paddingHorizontal: 20,
  },
  verifiedCenter: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  name: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 24,
    color: colors.white,
    textAlign: 'center',
  },
  premiumBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    backgroundColor: 'rgba(212,175,55,0.15)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  premiumText: {
    color: colors.gold,
    fontSize: 12,
    fontWeight: '600',
  },
  completion: {
    backgroundColor: colors.maroonCard,
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  completionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  completionTitle: {
    color: colors.white,
    fontWeight: '600',
    fontSize: 14,
  },
  completionPct: {
    color: colors.gold,
    fontWeight: '700',
    fontSize: 14,
  },
  progressBg: {
    height: 8,
    backgroundColor: colors.maroonLight,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  completionSub: {
    color: colors.whiteDim,
    fontSize: 12,
    marginTop: 8,
  },
  menu: {
    backgroundColor: colors.maroonCard,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  menuLabel: {
    flex: 1,
    color: colors.white,
    fontSize: 15,
    fontWeight: '500',
  },
  danger: { color: colors.danger },
  logoutItem: {
    justifyContent: 'center',
    borderBottomWidth: 0,
  },
  logoutLabel: {
    flex: 0,
    textAlign: 'center',
  },
  activeBadge: {
    backgroundColor: colors.verifiedBg,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginRight: 4,
  },
  activeText: {
    color: colors.verified,
    fontSize: 11,
    fontWeight: '600',
  },
});
