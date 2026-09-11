import { Ionicons } from '@expo/vector-icons';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { useApp } from '../context/AppContext';
import { images } from '../data/mockData';
import { MainTabParamList, RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';

type Props = {
  visible: boolean;
  onClose: () => void;
};

type MenuScreen = Exclude<keyof RootStackParamList, 'MainTabs' | 'ProfileDetail' | 'ChatConversation' | 'Generic'>;

const MENU_ITEMS: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  tab?: keyof MainTabParamList;
  screen?: MenuScreen;
}[] = [
  { icon: 'home-outline', label: 'Home', tab: 'Home' },
  { icon: 'flash-outline', label: 'Swipe Matches', screen: 'SwipeMatch' },
  { icon: 'people-outline', label: 'Matches', tab: 'Matches' },
  { icon: 'sparkles-outline', label: 'Ask AI', screen: 'AIAssistant' },
  { icon: 'options-outline', label: 'Advanced Filters', screen: 'AdvancedFilters' },
  { icon: 'heart-outline', label: 'Shortlisted', screen: 'Shortlisted' },
  { icon: 'eye-outline', label: 'Visitors', screen: 'Visitors' },
  { icon: 'chatbubbles-outline', label: 'Messages', tab: 'Chats' },
  { icon: 'calendar-outline', label: 'Wedding Planner', screen: 'WeddingPlanner' },
  { icon: 'people-circle-outline', label: 'Family Mode', screen: 'FamilyMode' },
  { icon: 'diamond-outline', label: 'Premium Plans', screen: 'Premium' },
  { icon: 'person-outline', label: 'My Profile', tab: 'Profile' },
  { icon: 'settings-outline', label: 'Settings', screen: 'Settings' },
  { icon: 'help-circle-outline', label: 'Help & Support', screen: 'Help' },
];

export function SideMenu({ visible, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const { logout, user } = useApp();

  const go = (tab?: keyof MainTabParamList, screen?: MenuScreen) => {
    onClose();
    setTimeout(() => {
      if (screen) {
        navigation.navigate(screen);
      } else if (tab) {
        navigation.navigate('MainTabs', { screen: tab });
      }
    }, 250);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFillObject} onPress={onClose} />
        <View style={[styles.drawer, { paddingTop: insets.top + 16 }]}>
          <View style={styles.drawerHeader}>
            <View style={styles.drawerLogoWrap}>
              <Image source={images.logo} style={styles.drawerLogo} contentFit="cover" />
            </View>
            <Text style={styles.drawerBrand}>Subhvivahsanskar</Text>
            <Text style={styles.drawerUser}>{user.name || 'Member'}</Text>
          </View>
          <ScrollView showsVerticalScrollIndicator={false}>
            {MENU_ITEMS.map((item) => (
              <TouchableOpacity
                key={item.label}
                style={styles.menuItem}
                activeOpacity={0.7}
                onPress={() => go(item.tab, item.screen)}
              >
                <Ionicons name={item.icon} size={22} color={colors.gold} />
                <Text style={styles.menuLabel}>{item.label}</Text>
                <Ionicons name="chevron-forward" size={16} color={colors.whiteDim} />
              </TouchableOpacity>
            ))}
            <TouchableOpacity
              style={[styles.menuItem, styles.logout]}
              activeOpacity={0.7}
              onPress={() => {
                onClose();
                setTimeout(() => {
                  void logout();
                }, 200);
              }}
            >
              <Ionicons name="log-out-outline" size={22} color={colors.danger} />
              <Text style={[styles.menuLabel, { color: colors.danger }]}>Logout</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    flexDirection: 'row',
  },
  drawer: {
    width: '78%',
    maxWidth: 300,
    backgroundColor: colors.maroonDark,
    borderRightWidth: 1,
    borderRightColor: colors.border,
    paddingHorizontal: 16,
    paddingBottom: 24,
    zIndex: 2,
  },
  drawerHeader: {
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
    marginBottom: 8,
    alignItems: 'flex-start',
  },
  drawerLogoWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    overflow: 'hidden',
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: 'rgba(212,175,55,0.55)',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  drawerLogo: {
    width: '100%',
    height: '100%',
  },
  drawerBrand: {
    fontFamily: 'PlayfairDisplay_600SemiBold',
    fontSize: 18,
    color: colors.white,
  },
  drawerUser: {
    color: colors.goldLight,
    fontSize: 13,
    marginTop: 4,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  menuLabel: {
    flex: 1,
    color: colors.white,
    fontSize: 15,
    fontWeight: '500',
  },
  logout: {
    marginTop: 12,
    borderBottomWidth: 0,
  },
});
