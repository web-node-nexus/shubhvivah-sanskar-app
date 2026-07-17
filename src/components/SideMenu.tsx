import { Ionicons } from '@expo/vector-icons';
import { CompositeNavigationProp, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { RootStackParamList, MainTabParamList } from '../navigation/types';
import { colors } from '../theme/colors';

type Props = {
  visible: boolean;
  onClose: () => void;
};

const MENU_ITEMS: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  tab?: keyof MainTabParamList;
  screen?:
    | 'Shortlisted'
    | 'Visitors'
    | 'Premium'
    | 'Settings'
    | 'Help'
    | 'SwipeMatch'
    | 'AIAssistant'
    | 'WeddingPlanner'
    | 'FamilyMode'
    | 'AdvancedFilters';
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

type Nav = CompositeNavigationProp<
  NativeStackNavigationProp<RootStackParamList>,
  NativeStackNavigationProp<MainTabParamList>
>;

export function SideMenu({ visible, onClose }: Props) {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<Nav>();
  const { logout, user } = useApp();

  const go = (
    tab?: keyof MainTabParamList,
    screen?: (typeof MENU_ITEMS)[number]['screen'],
  ) => {
    onClose();
    setTimeout(() => {
      if (screen) {
        navigation.navigate(screen);
      } else if (tab) {
        navigation.navigate('MainTabs', { screen: tab });
      }
    }, 200);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable
          style={[styles.drawer, { paddingTop: insets.top + 16 }]}
          onPress={(e) => e.stopPropagation()}
        >
          <View style={styles.drawerHeader}>
            <Text style={styles.drawerBrand}>Subhvivahsanskar</Text>
            <Text style={styles.drawerUser}>{user.name}</Text>
          </View>
          <ScrollView showsVerticalScrollIndicator={false}>
            {MENU_ITEMS.map((item) => (
              <Pressable
                key={item.label}
                style={styles.menuItem}
                onPress={() => go(item.tab, item.screen)}
              >
                <Ionicons name={item.icon} size={22} color={colors.gold} />
                <Text style={styles.menuLabel}>{item.label}</Text>
                <Ionicons name="chevron-forward" size={16} color={colors.whiteDim} />
              </Pressable>
            ))}
            <Pressable
              style={[styles.menuItem, styles.logout]}
              onPress={() => {
                onClose();
                logout();
              }}
            >
              <Ionicons name="log-out-outline" size={22} color={colors.danger} />
              <Text style={[styles.menuLabel, { color: colors.danger }]}>Logout</Text>
            </Pressable>
          </ScrollView>
        </Pressable>
      </Pressable>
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
  },
  drawerHeader: {
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
    marginBottom: 8,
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
