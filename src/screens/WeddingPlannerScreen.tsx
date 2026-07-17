import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlassCard } from '../components/GlassCard';
import { weddingServices } from '../data/mockData';
import { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'WeddingPlanner'>;

export function WeddingPlannerScreen({ navigation }: Props) {
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#1A0508', colors.maroonDark]}
        style={StyleSheet.absoluteFillObject}
      />
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Pressable onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={colors.white} />
          </Pressable>
          <Text style={styles.title}>Wedding Planner</Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.hero}>
            Plan your sacred day with trusted partners
          </Text>
          <Text style={styles.sub}>
            Venue, pandit, décor, catering & budget — all in one place.
          </Text>

          <View style={styles.grid}>
            {weddingServices.map((svc) => (
              <Pressable
                key={svc.id}
                style={styles.card}
                onPress={() =>
                  Alert.alert(
                    svc.title,
                    `${svc.description}\n\nPremium partners will contact you shortly.`,
                  )
                }
              >
                <GlassCard style={styles.glass} padding={16}>
                  <View style={styles.iconWrap}>
                    <Ionicons
                      name={svc.icon as keyof typeof Ionicons.glyphMap}
                      size={24}
                      color={colors.gold}
                    />
                  </View>
                  <Text style={styles.cardTitle}>{svc.title}</Text>
                  <Text style={styles.cardDesc} numberOfLines={2}>
                    {svc.description}
                  </Text>
                </GlassCard>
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
  scroll: { padding: 16, paddingBottom: 40 },
  hero: {
    fontFamily: 'PlayfairDisplay_600SemiBold',
    fontSize: 22,
    color: colors.white,
    marginBottom: 6,
  },
  sub: { color: colors.whiteDim, fontSize: 13, marginBottom: 20, lineHeight: 18 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  card: { width: '47.5%' },
  glass: { minHeight: 140 },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(212,175,55,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  cardTitle: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 14,
    marginBottom: 4,
  },
  cardDesc: { color: colors.whiteDim, fontSize: 11, lineHeight: 15 },
});
