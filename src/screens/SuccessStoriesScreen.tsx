import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Image } from 'expo-image';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { images } from '../data/mockData';
import { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'SuccessStories'>;

const STORIES = [
  {
    id: '1',
    names: 'Rahul & Priya',
    city: 'Indore',
    text: 'Found each other through Subhvivahsanskar within 3 months. Truly blessed!',
  },
  {
    id: '2',
    names: 'Amit & Sneha',
    city: 'Bhopal',
    text: 'KYC verification gave our families complete trust. We are happily married now.',
  },
  {
    id: '3',
    names: 'Vikram & Anjali',
    city: 'Ujjain',
    text: 'Premium matching helped us find the perfect life partner nearby.',
  },
];

export function SuccessStoriesScreen({ navigation }: Props) {
  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Pressable onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={colors.white} />
          </Pressable>
          <Text style={styles.title}>Success Stories</Text>
          <View style={{ width: 24 }} />
        </View>
        <ScrollView contentContainerStyle={styles.scroll}>
          <Image
            source={images.successStories}
            style={styles.hero}
            contentFit="cover"
          />
          <Text style={styles.subtitle}>
            Real people, Real connections, Real love.
          </Text>
          {STORIES.map((story) => (
            <View key={story.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <Ionicons name="heart" size={16} color="#E85D75" />
                <Text style={styles.names}>{story.names}</Text>
              </View>
              <Text style={styles.city}>{story.city}</Text>
              <Text style={styles.text}>{story.text}</Text>
            </View>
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
  scroll: { padding: 16, paddingBottom: 40 },
  hero: {
    width: '100%',
    height: 160,
    borderRadius: 16,
    marginBottom: 16,
  },
  subtitle: {
    color: colors.goldLight,
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
    fontStyle: 'italic',
  },
  card: {
    backgroundColor: colors.maroonCard,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  names: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 16,
  },
  city: {
    color: colors.gold,
    fontSize: 12,
    marginTop: 4,
    marginBottom: 8,
  },
  text: {
    color: colors.whiteMuted,
    fontSize: 13,
    lineHeight: 20,
  },
});
