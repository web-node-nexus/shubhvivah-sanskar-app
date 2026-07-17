import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlassCard } from '../components/GlassCard';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'FamilyMode'>;

const FEATURES = [
  {
    icon: 'people' as const,
    title: 'Parents Login',
    desc: 'Secure guardian access to review matches together.',
  },
  {
    icon: 'shield-checkmark' as const,
    title: 'Guardian Account',
    desc: 'Invite parents with view-only or approval rights.',
  },
  {
    icon: 'checkmark-done' as const,
    title: 'Family Approval',
    desc: 'Require family approval before sending interest.',
  },
  {
    icon: 'git-merge' as const,
    title: 'Joint Profile',
    desc: 'Manage profile details jointly with family members.',
  },
  {
    icon: 'chatbubbles' as const,
    title: 'Family Chat',
    desc: 'Private family thread to discuss shortlisted matches.',
  },
];

export function FamilyModeScreen({ navigation }: Props) {
  const { user } = useApp();

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Pressable onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={colors.white} />
          </Pressable>
          <Text style={styles.title}>Family Mode</Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView contentContainerStyle={styles.scroll}>
          <GlassCard padding={18}>
            <Text style={styles.hero}>Welcome, {user.name}'s Family</Text>
            <Text style={styles.sub}>
              Involve parents and guardians in your matrimony journey with trust
              and transparency.
            </Text>
          </GlassCard>

          {FEATURES.map((f) => (
            <Pressable
              key={f.title}
              style={styles.item}
              onPress={() =>
                Alert.alert(f.title, `${f.desc}\n\nFeature enabled for Diamond & VIP members.`)
              }
            >
              <View style={styles.icon}>
                <Ionicons name={f.icon} size={22} color={colors.gold} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.itemTitle}>{f.title}</Text>
                <Text style={styles.itemDesc}>{f.desc}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.whiteDim} />
            </Pressable>
          ))}
        </ScrollView>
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
    padding: 16,
  },
  title: {
    fontFamily: 'PlayfairDisplay_600SemiBold',
    fontSize: 18,
    color: colors.white,
  },
  scroll: { padding: 16, gap: 12, paddingBottom: 40 },
  hero: {
    fontFamily: 'PlayfairDisplay_600SemiBold',
    fontSize: 20,
    color: colors.white,
  },
  sub: { color: colors.whiteDim, fontSize: 13, marginTop: 8, lineHeight: 19 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.maroonCard,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(212,175,55,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemTitle: { color: colors.white, fontWeight: '700', fontSize: 15 },
  itemDesc: { color: colors.whiteDim, fontSize: 12, marginTop: 3, lineHeight: 16 },
});
