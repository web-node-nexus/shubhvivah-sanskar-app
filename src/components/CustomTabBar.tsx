import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { images } from '../data/mockData';
import { colors } from '../theme/colors';

type TabConfig = {
  route: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconFocused?: keyof typeof Ionicons.glyphMap;
  isCenter?: boolean;
  badge?: number;
};

const tabs: TabConfig[] = [
  { route: 'Home', label: 'Home', icon: 'home-outline', iconFocused: 'home' },
  { route: 'Matches', label: 'Matches', icon: 'heart-circle-outline', iconFocused: 'heart-circle' },
  { route: 'Om', label: '', icon: 'home', isCenter: true },
  { route: 'Chats', label: 'Chats', icon: 'chatbubble-outline', iconFocused: 'chatbubbles' },
  { route: 'Profile', label: 'Profile', icon: 'person-outline', iconFocused: 'person' },
];

export function CustomTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { getUnreadCount } = useApp();
  const chatBadge = getUnreadCount();

  return (
    <View style={[styles.wrapper, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      <LinearGradient
        colors={['#120308', '#1A0508', '#120308']}
        style={StyleSheet.absoluteFillObject}
      />
      <View style={styles.bar}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const tab = tabs[index];

          if (tab.isCenter) {
            return (
              <Pressable
                key={route.key}
                onPress={() => navigation.navigate(route.name)}
                style={styles.centerWrap}
              >
                <Image
                  source={images.lotusTransparentGold}
                  style={styles.lotus}
                  contentFit="contain"
                />
              </Pressable>
            );
          }

          const badge = tab.route === 'Chats' ? chatBadge : tab.badge;

          return (
            <Pressable
              key={route.key}
              onPress={() => navigation.navigate(route.name)}
              style={styles.tab}
            >
              {isFocused && tab.route === 'Home' ? (
                <View style={styles.homeActive}>
                  <Ionicons name="home" size={20} color={colors.gold} />
                </View>
              ) : (
                <View style={styles.iconWrap}>
                  <Ionicons
                    name={
                      isFocused && tab.iconFocused
                        ? tab.iconFocused
                        : tab.icon
                    }
                    size={22}
                    color={isFocused ? colors.gold : colors.whiteDim}
                  />
                  {badge ? (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{badge}</Text>
                    </View>
                  ) : null}
                </View>
              )}
              <Text style={[styles.tabLabel, isFocused && styles.tabLabelActive]}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(212,175,55,0.15)',
    overflow: 'visible',
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    paddingTop: 10,
    paddingHorizontal: 6,
  },
  tab: {
    alignItems: 'center',
    gap: 4,
    flex: 1,
    paddingBottom: 4,
  },
  iconWrap: {
    position: 'relative',
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  homeActive: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(212,175,55,0.15)',
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -8,
    backgroundColor: '#EF4444',
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    color: colors.white,
    fontSize: 9,
    fontWeight: '700',
  },
  tabLabel: {
    fontSize: 10,
    color: colors.whiteDim,
    fontWeight: '500',
  },
  tabLabelActive: {
    color: colors.gold,
  },
  centerWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: -30,
    height: 76,
    paddingBottom: 2,
  },
  lotus: {
    width: 72,
    height: 72,
  },
});
