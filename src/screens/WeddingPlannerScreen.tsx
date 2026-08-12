import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlassCard } from '../components/GlassCard';
import { weddingServices } from '../data/mockData';
import { RootStackParamList } from '../navigation/types';
import { WeddingService } from '../types';
import { colors } from '../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'WeddingPlanner'>;

const BOOKINGS_KEY = '@subhvivah_wedding_bookings';

export function WeddingPlannerScreen({ navigation }: Props) {
  const [bookedIds, setBookedIds] = useState<string[]>([]);
  const [selected, setSelected] = useState<WeddingService | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(BOOKINGS_KEY);
        if (raw) setBookedIds(JSON.parse(raw) as string[]);
      } catch {
        // ignore
      }
    })();
  }, []);

  const saveBookings = async (ids: string[]) => {
    setBookedIds(ids);
    await AsyncStorage.setItem(BOOKINGS_KEY, JSON.stringify(ids));
  };

  const bookedServices = useMemo(
    () => weddingServices.filter((s) => bookedIds.includes(s.id)),
    [bookedIds],
  );

  const bookService = async (svc: WeddingService) => {
    if (bookedIds.includes(svc.id)) {
      Alert.alert(svc.title, 'This plan is already booked.');
      return;
    }
    const next = [...bookedIds, svc.id];
    await saveBookings(next);
    setSelected(null);
    Alert.alert(
      'Booked Successfully',
      `${svc.title} is booked. Our partner team will contact you shortly.`,
    );
  };

  const cancelBooking = (svc: WeddingService) => {
    Alert.alert('Cancel booking?', `Remove ${svc.title} from your booked plans?`, [
      { text: 'Keep', style: 'cancel' },
      {
        text: 'Cancel booking',
        style: 'destructive',
        onPress: async () => {
          await saveBookings(bookedIds.filter((id) => id !== svc.id));
          setSelected(null);
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#1A0508', colors.maroonDark]}
        style={StyleSheet.absoluteFillObject}
      />
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={12}>
            <Ionicons name="arrow-back" size={24} color={colors.white} />
          </TouchableOpacity>
          <Text style={styles.title}>Wedding Planner</Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.hero}>
            Plan your sacred day with trusted partners
          </Text>
          <Text style={styles.sub}>
            Venue, pandit, décor, catering & budget — tap any plan to open & book.
          </Text>

          {bookedServices.length > 0 ? (
            <View style={styles.bookedBlock}>
              <Text style={styles.sectionTitle}>Your Booked Plans</Text>
              {bookedServices.map((svc) => (
                <TouchableOpacity
                  key={`booked-${svc.id}`}
                  style={styles.bookedRow}
                  activeOpacity={0.8}
                  onPress={() => setSelected(svc)}
                >
                  <View style={styles.bookedIcon}>
                    <Ionicons
                      name={svc.icon as keyof typeof Ionicons.glyphMap}
                      size={18}
                      color={colors.gold}
                    />
                  </View>
                  <Text style={styles.bookedTitle}>{svc.title}</Text>
                  <Text style={styles.bookedBadge}>Booked</Text>
                  <Ionicons name="chevron-forward" size={16} color={colors.whiteDim} />
                </TouchableOpacity>
              ))}
            </View>
          ) : null}

          <Text style={styles.sectionTitle}>All Wedding Plans</Text>
          <View style={styles.grid}>
            {weddingServices.map((svc) => {
              const isBooked = bookedIds.includes(svc.id);
              return (
                <TouchableOpacity
                  key={svc.id}
                  style={styles.card}
                  activeOpacity={0.85}
                  onPress={() => setSelected(svc)}
                >
                  <GlassCard style={styles.glass} padding={16}>
                    {isBooked ? (
                      <View style={styles.cardBookedTag}>
                        <Text style={styles.cardBookedText}>Booked</Text>
                      </View>
                    ) : null}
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
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>
      </SafeAreaView>

      <Modal
        visible={!!selected}
        transparent
        animationType="slide"
        onRequestClose={() => setSelected(null)}
      >
        <View style={styles.modalOverlay}>
          <Pressable style={StyleSheet.absoluteFillObject} onPress={() => setSelected(null)} />
          {selected ? (
            <View style={styles.sheet}>
              <View style={styles.sheetHandle} />
              <View style={styles.sheetIcon}>
                <Ionicons
                  name={selected.icon as keyof typeof Ionicons.glyphMap}
                  size={28}
                  color={colors.gold}
                />
              </View>
              <Text style={styles.sheetTitle}>{selected.title}</Text>
              <Text style={styles.sheetDesc}>{selected.description}</Text>
              <Text style={styles.sheetMeta}>
                Category: {selected.category} · Trusted Subhvivahsanskar partners
              </Text>

              {bookedIds.includes(selected.id) ? (
                <>
                  <View style={styles.statusPill}>
                    <Ionicons name="checkmark-circle" size={16} color={colors.gold} />
                    <Text style={styles.statusText}>Plan booked</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.secondaryBtn}
                    onPress={() => cancelBooking(selected)}
                  >
                    <Text style={styles.secondaryBtnText}>Cancel Booking</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <TouchableOpacity
                  style={styles.primaryBtn}
                  onPress={() => void bookService(selected)}
                >
                  <Text style={styles.primaryBtnText}>Book This Plan</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity style={styles.closeBtn} onPress={() => setSelected(null)}>
                <Text style={styles.closeBtnText}>Close</Text>
              </TouchableOpacity>
            </View>
          ) : null}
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
  sectionTitle: {
    color: colors.goldLight,
    fontWeight: '700',
    fontSize: 14,
    marginBottom: 12,
    marginTop: 4,
  },
  bookedBlock: { marginBottom: 18 },
  bookedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.maroonCard,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  bookedIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(212,175,55,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bookedTitle: { flex: 1, color: colors.white, fontWeight: '600', fontSize: 14 },
  bookedBadge: {
    color: colors.gold,
    fontSize: 11,
    fontWeight: '700',
    marginRight: 4,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  card: { width: '47.5%' },
  glass: { minHeight: 140 },
  cardBookedTag: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(212,175,55,0.2)',
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  cardBookedText: { color: colors.gold, fontSize: 9, fontWeight: '700' },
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.maroonDark,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 20,
    paddingBottom: 32,
    borderTopWidth: 1,
    borderColor: colors.border,
    zIndex: 2,
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 42,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.whiteDim,
    marginBottom: 16,
  },
  sheetIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(212,175,55,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  sheetTitle: {
    fontFamily: 'PlayfairDisplay_600SemiBold',
    fontSize: 22,
    color: colors.white,
    marginBottom: 8,
  },
  sheetDesc: { color: colors.whiteMuted, fontSize: 14, lineHeight: 20 },
  sheetMeta: {
    color: colors.whiteDim,
    fontSize: 12,
    marginTop: 10,
    marginBottom: 18,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(212,175,55,0.12)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 12,
  },
  statusText: { color: colors.gold, fontWeight: '700', fontSize: 13 },
  primaryBtn: {
    backgroundColor: colors.gold,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryBtnText: { color: colors.maroonDark, fontWeight: '800', fontSize: 15 },
  secondaryBtn: {
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.danger,
  },
  secondaryBtnText: { color: colors.danger, fontWeight: '700', fontSize: 14 },
  closeBtn: { marginTop: 12, alignItems: 'center', paddingVertical: 10 },
  closeBtnText: { color: colors.whiteDim, fontSize: 14 },
});
