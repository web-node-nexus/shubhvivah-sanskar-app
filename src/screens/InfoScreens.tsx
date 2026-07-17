import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';

const INFO: Record<string, { title: string; description: string }> = {
  EditProfile: {
    title: 'Edit Profile',
    description:
      'Update your photos, bio, and personal details to attract better matches.',
  },
  PartnerPreferences: {
    title: 'Partner Preferences',
    description:
      'Set your preferred age, location, education, and lifestyle preferences.',
  },
  Privacy: {
    title: 'Privacy & Security',
    description:
      'Manage who can view your profile, photos, and contact information.',
  },
  Activity: {
    title: 'My Activity',
    description:
      'View your recent interests sent, profile views, and match activity.',
  },
  Help: {
    title: 'Help & Support',
    description:
      'Contact our support team or browse FAQs for matrimony guidance.',
  },
  Settings: {
    title: 'Settings',
    description: 'Notification preferences, language, and account settings.',
  },
};

function InfoLayout({
  navigation,
  title,
  description,
}: {
  navigation: { goBack: () => void };
  title: string;
  description: string;
}) {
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
        <View style={styles.body}>
          <Ionicons name="information-circle-outline" size={48} color={colors.gold} />
          <Text style={styles.text}>{description}</Text>
        </View>
      </SafeAreaView>
    </View>
  );
}

function makeInfoScreen(key: string) {
  return function InfoScreen({
    navigation,
  }: NativeStackScreenProps<RootStackParamList, keyof RootStackParamList>) {
    const config = INFO[key];
    return (
      <InfoLayout
        navigation={navigation}
        title={config.title}
        description={config.description}
      />
    );
  };
}

export const EditProfileScreen = makeInfoScreen('EditProfile');
export const PartnerPreferencesScreen = makeInfoScreen('PartnerPreferences');
export const PrivacyScreen = makeInfoScreen('Privacy');
export const ActivityScreen = makeInfoScreen('Activity');
export const HelpScreen = makeInfoScreen('Help');
export const SettingsScreen = makeInfoScreen('Settings');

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
  body: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    gap: 16,
  },
  text: {
    color: colors.whiteMuted,
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 24,
  },
});
