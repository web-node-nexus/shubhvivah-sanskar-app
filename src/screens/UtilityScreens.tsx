import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GradientButton } from '../components/GradientButton';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';

type PremiumProps = NativeStackScreenProps<RootStackParamList, 'Premium'>;
type GenericProps = NativeStackScreenProps<RootStackParamList, 'Generic'>;

const PLANS = [
  {
    name: 'Gold',
    price: '₹999/mo',
    features: [
      'Unlimited matches',
      'Advanced filters',
      'See who viewed you',
      'Priority in search',
    ],
  },
  {
    name: 'Platinum',
    price: '₹1,999/mo',
    features: [
      'All Gold features',
      'Unlimited chat',
      'Voice & image search',
      'Video introductions',
      'AI Match recommendations',
    ],
    popular: true,
  },
  {
    name: 'Diamond',
    price: '₹3,499/mo',
    features: [
      'All Platinum features',
      'AI Match Boost',
      'Super Interest credits',
      'Family Mode access',
      'Virtual meetings',
      'Exclusive verified profiles',
    ],
  },
  {
    name: 'VIP',
    price: '₹5,999/mo',
    features: [
      'All Diamond features',
      'Personal matchmaker',
      'Police verification badge',
      'Wedding Planner concierge',
      'Priority visibility 24/7',
      'Dedicated relationship coach',
    ],
  },
];

export function PremiumScreen({ navigation, route }: PremiumProps) {
  const title = route.params?.title ?? 'Premium Membership';
  const { activatePremium, user } = useApp();
  const [selected, setSelected] = useState('Platinum');

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Pressable onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={colors.white} />
          </Pressable>
          <Text style={styles.headerTitle}>{title}</Text>
          <View style={{ width: 24 }} />
        </View>
        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.hero}>Unlock luxury AI-powered matching</Text>
          <Text style={styles.sub}>
            {user.isPremium
              ? `Current plan: ${user.premiumTier?.toUpperCase() || 'ACTIVE'}`
              : 'Gold · Platinum · Diamond · VIP — choose your journey'}
          </Text>
          {PLANS.map((plan) => (
            <Pressable
              key={plan.name}
              onPress={() => setSelected(plan.name)}
              style={[
                styles.card,
                plan.popular && styles.popularCard,
                selected === plan.name && styles.selectedCard,
              ]}
            >
              {plan.popular && <Text style={styles.popularTag}>MOST POPULAR</Text>}
              <View style={styles.planHeader}>
                <Text style={styles.planName}>{plan.name}</Text>
                <Text style={styles.planPrice}>{plan.price}</Text>
              </View>
              {plan.features.map((f) => (
                <View key={f} style={styles.feature}>
                  <Ionicons name="checkmark-circle" size={16} color={colors.verified} />
                  <Text style={styles.featureText}>{f}</Text>
                </View>
              ))}
            </Pressable>
          ))}
          <GradientButton
            title={`Activate ${selected}`}
            onPress={() => {
              const tier = selected.toLowerCase() as 'gold' | 'platinum' | 'diamond' | 'vip';
              activatePremium(tier);
              navigation.goBack();
            }}
          />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

export function GenericScreen({ navigation, route }: GenericProps) {
  const title = route.params?.title ?? 'Screen';
  const description =
    route.params?.description ?? 'This section is available in the app.';

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Pressable onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={colors.white} />
          </Pressable>
          <Text style={styles.headerTitle}>{title}</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.genericBody}>
          <Ionicons name="information-circle-outline" size={48} color={colors.gold} />
          <Text style={styles.genericText}>{description}</Text>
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
    padding: 16,
  },
  headerTitle: {
    fontFamily: 'PlayfairDisplay_600SemiBold',
    fontSize: 18,
    color: colors.white,
  },
  scroll: { padding: 16, gap: 14, paddingBottom: 40 },
  hero: {
    fontFamily: 'PlayfairDisplay_600SemiBold',
    fontSize: 22,
    color: colors.white,
  },
  sub: { color: colors.whiteDim, fontSize: 13, marginBottom: 6 },
  card: {
    backgroundColor: colors.maroonCard,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.borderLight,
    gap: 8,
  },
  popularCard: { borderColor: colors.gold },
  selectedCard: {
    borderColor: colors.gold,
    backgroundColor: 'rgba(212,175,55,0.08)',
  },
  popularTag: {
    color: colors.maroonDark,
    backgroundColor: colors.gold,
    alignSelf: 'flex-start',
    fontSize: 10,
    fontWeight: '800',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    overflow: 'hidden',
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  planName: {
    fontFamily: 'PlayfairDisplay_600SemiBold',
    fontSize: 20,
    color: colors.white,
  },
  planPrice: { color: colors.gold, fontWeight: '800', fontSize: 16 },
  feature: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  featureText: { color: colors.whiteMuted, fontSize: 13 },
  genericBody: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 12,
  },
  genericText: {
    color: colors.whiteDim,
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 20,
  },
});
