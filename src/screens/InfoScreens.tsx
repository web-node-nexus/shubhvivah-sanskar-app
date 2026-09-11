import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GradientButton } from '../components/GradientButton';
import { useApp } from '../context/AppContext';
import { defaultAdvancedFilters } from '../data/mockData';
import { RootStackParamList } from '../navigation/types';
import { AdvancedFilters, User } from '../types';
import { colors } from '../theme/colors';
import { userAvatarSource } from '../utils/media';

type Nav = NativeStackScreenProps<RootStackParamList, keyof RootStackParamList>['navigation'];

function ScreenShell({
  title,
  navigation,
  children,
}: {
  title: string;
  navigation: Nav;
  children: React.ReactNode;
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
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  multiline,
  keyboardType,
}: {
  label: string;
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
  multiline?: boolean;
  keyboardType?: 'default' | 'numeric' | 'phone-pad' | 'email-address';
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, multiline && styles.multiline]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder || `Enter ${label.toLowerCase()}`}
        placeholderTextColor={colors.whiteDim}
        multiline={multiline}
        keyboardType={keyboardType}
      />
    </View>
  );
}

export function EditProfileScreen({
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'EditProfile'>) {
  const { user, updateUser } = useApp();
  const [form, setForm] = useState({
    name: user.name,
    phone: user.phone,
    city: user.city,
    profession: user.profession,
    education: user.education || '',
    religion: user.religion || '',
    caste: user.caste || '',
    about: user.about || '',
    age: user.age ? String(user.age) : '',
    height: user.height || '',
    salary: user.salary || '',
    language: user.language || '',
    diet: user.diet || '',
    imageUri: user.imageUri || '',
  });

  const set = (key: keyof typeof form, value: string) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const pickPhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Allow photo access to set your profile picture.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.85,
      allowsEditing: true,
      aspect: [1, 1],
    });
    if (!result.canceled && result.assets[0]?.uri) {
      set('imageUri', result.assets[0].uri);
    }
  };

  const save = () => {
    const patch: Partial<User> = {
      name: form.name.trim(),
      phone: form.phone.trim(),
      city: form.city.trim(),
      profession: form.profession.trim(),
      education: form.education.trim(),
      religion: form.religion.trim(),
      caste: form.caste.trim(),
      about: form.about.trim(),
      age: form.age ? Number(form.age) : null,
      height: form.height.trim(),
      salary: form.salary.trim(),
      language: form.language.trim(),
      diet: form.diet.trim(),
      imageUri: form.imageUri || null,
      image: form.imageUri ? null : user.image,
    };
    updateUser(patch);
    Alert.alert('Saved', 'Your profile has been updated.', [
      { text: 'OK', onPress: () => navigation.goBack() },
    ]);
  };

  return (
    <ScreenShell title="Edit Profile" navigation={navigation}>
      <Pressable style={styles.photoBox} onPress={pickPhoto}>
        <Image
          source={
            form.imageUri
              ? { uri: form.imageUri }
              : userAvatarSource({ imageUri: null, image: user.image })
          }
          style={styles.photo}
          contentFit="cover"
        />
        <View style={styles.photoOverlay}>
          <Ionicons name="camera" size={18} color={colors.gold} />
          <Text style={styles.photoHint}>Change photo</Text>
        </View>
      </Pressable>
      <Field label="Full Name" value={form.name} onChangeText={(t) => set('name', t)} />
      <Field label="Phone" value={form.phone} onChangeText={(t) => set('phone', t)} keyboardType="phone-pad" />
      <Field label="Age" value={form.age} onChangeText={(t) => set('age', t.replace(/\D/g, ''))} keyboardType="numeric" />
      <Field label="City" value={form.city} onChangeText={(t) => set('city', t)} />
      <Field label="Profession" value={form.profession} onChangeText={(t) => set('profession', t)} />
      <Field label="Education" value={form.education} onChangeText={(t) => set('education', t)} />
      <Field label="Religion" value={form.religion} onChangeText={(t) => set('religion', t)} />
      <Field label="Caste" value={form.caste} onChangeText={(t) => set('caste', t)} />
      <Field label="Height" value={form.height} onChangeText={(t) => set('height', t)} placeholder="e.g. 5'6&quot;" />
      <Field label="Salary" value={form.salary} onChangeText={(t) => set('salary', t)} />
      <Field label="Language" value={form.language} onChangeText={(t) => set('language', t)} />
      <Field label="Diet" value={form.diet} onChangeText={(t) => set('diet', t)} />
      <Field label="About" value={form.about} onChangeText={(t) => set('about', t)} multiline />
      <GradientButton title="Save Profile" onPress={save} />
    </ScreenShell>
  );
}

export function PartnerPreferencesScreen({
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'PartnerPreferences'>) {
  const { advancedFilters, setAdvancedFilters } = useApp();
  const [form, setForm] = useState<AdvancedFilters>({ ...advancedFilters });

  const set = <K extends keyof AdvancedFilters>(key: K, value: AdvancedFilters[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  return (
    <ScreenShell title="Partner Preferences" navigation={navigation}>
      <Field
        label="Age Min"
        value={String(form.ageMin)}
        onChangeText={(t) => set('ageMin', Number(t.replace(/\D/g, '') || 18))}
        keyboardType="numeric"
      />
      <Field
        label="Age Max"
        value={String(form.ageMax)}
        onChangeText={(t) => set('ageMax', Number(t.replace(/\D/g, '') || 40))}
        keyboardType="numeric"
      />
      <Field label="Religion" value={form.religion || ''} onChangeText={(t) => set('religion', t)} />
      <Field label="Caste" value={form.caste || ''} onChangeText={(t) => set('caste', t)} />
      <Field label="Education" value={form.education || ''} onChangeText={(t) => set('education', t)} />
      <Field label="Profession" value={form.profession || ''} onChangeText={(t) => set('profession', t)} />
      <Field label="City" value={form.city || ''} onChangeText={(t) => set('city', t)} />
      <Field label="Height" value={form.height || ''} onChangeText={(t) => set('height', t)} />
      <Field label="Salary" value={form.salary || ''} onChangeText={(t) => set('salary', t)} />
      <Field label="Language" value={form.language || ''} onChangeText={(t) => set('language', t)} />
      <Field label="Diet" value={form.diet || ''} onChangeText={(t) => set('diet', t)} />
      <View style={styles.switchRow}>
        <Text style={styles.label}>Nearby only (50 km)</Text>
        <Switch
          value={Boolean(form.nearbyOnly)}
          onValueChange={(v) => set('nearbyOnly', v)}
          trackColor={{ true: colors.gold, false: colors.maroonCard }}
        />
      </View>
      <GradientButton
        title="Save Preferences"
        onPress={() => {
          setAdvancedFilters(form);
          Alert.alert('Saved', 'Partner preferences updated. Matches will refresh.', [
            { text: 'OK', onPress: () => navigation.goBack() },
          ]);
        }}
      />
      <Pressable
        style={styles.resetBtn}
        onPress={() => {
          setForm({ ...defaultAdvancedFilters });
          setAdvancedFilters({ ...defaultAdvancedFilters });
        }}
      >
        <Text style={styles.resetText}>Reset to defaults</Text>
      </Pressable>
    </ScreenShell>
  );
}

export function PrivacyScreen({
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'Privacy'>) {
  const [photoPrivate, setPhotoPrivate] = useState(true);
  const [hidePhone, setHidePhone] = useState(true);
  const [twoFactor, setTwoFactor] = useState(false);

  return (
    <ScreenShell title="Privacy & Security" navigation={navigation}>
      <View style={styles.switchRow}>
        <Text style={styles.label}>Keep photos private</Text>
        <Switch value={photoPrivate} onValueChange={setPhotoPrivate} trackColor={{ true: colors.gold, false: colors.maroonCard }} />
      </View>
      <View style={styles.switchRow}>
        <Text style={styles.label}>Hide phone number</Text>
        <Switch value={hidePhone} onValueChange={setHidePhone} trackColor={{ true: colors.gold, false: colors.maroonCard }} />
      </View>
      <View style={styles.switchRow}>
        <Text style={styles.label}>Login alerts</Text>
        <Switch value={twoFactor} onValueChange={setTwoFactor} trackColor={{ true: colors.gold, false: colors.maroonCard }} />
      </View>
      <GradientButton
        title="Save Privacy Settings"
        onPress={() => Alert.alert('Saved', 'Privacy settings updated.')}
      />
    </ScreenShell>
  );
}

export function ActivityScreen({
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'Activity'>) {
  const { interests, shortlisted, visitors, chats, profiles } = useApp();
  const items = useMemo(
    () => [
      { label: 'Interests sent', value: String(interests.length), icon: 'hand-left' as const },
      { label: 'Shortlisted', value: String(shortlisted.length), icon: 'heart' as const },
      { label: 'Profile visitors', value: String(visitors.length), icon: 'eye' as const },
      { label: 'Active chats', value: String(chats.length), icon: 'chatbubbles' as const },
      { label: 'Profiles in pool', value: String(profiles.length), icon: 'people' as const },
    ],
    [interests, shortlisted, visitors, chats, profiles],
  );

  return (
    <ScreenShell title="My Activity" navigation={navigation}>
      {items.map((item) => (
        <View key={item.label} style={styles.activityCard}>
          <Ionicons name={item.icon} size={22} color={colors.gold} />
          <View style={styles.activityText}>
            <Text style={styles.activityLabel}>{item.label}</Text>
            <Text style={styles.activityValue}>{item.value}</Text>
          </View>
        </View>
      ))}
    </ScreenShell>
  );
}

export function HelpScreen({
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'Help'>) {
  const faqs = [
    {
      q: 'How does verification work?',
      a: 'Upload KYC, then a local agent verifies your identity at home.',
    },
    {
      q: 'Is my data safe?',
      a: 'Yes. Contact details stay private until you choose to share.',
    },
    {
      q: 'How do I upgrade premium?',
      a: 'Open Profile → My Premium Plan and choose Gold/Platinum/Diamond/VIP.',
    },
  ];

  return (
    <ScreenShell title="Help & Support" navigation={navigation}>
      {faqs.map((f) => (
        <View key={f.q} style={styles.faqCard}>
          <Text style={styles.faqQ}>{f.q}</Text>
          <Text style={styles.faqA}>{f.a}</Text>
        </View>
      ))}
      <GradientButton
        title="Email Support"
        onPress={() => Linking.openURL('mailto:support@subhvivahsanskar.com')}
      />
      <Pressable
        style={styles.resetBtn}
        onPress={() => Linking.openURL('https://subhvivahsanskar.com/')}
      >
        <Text style={styles.resetText}>Visit Help Centre</Text>
      </Pressable>
    </ScreenShell>
  );
}

export function SettingsScreen({
  navigation,
}: NativeStackScreenProps<RootStackParamList, 'Settings'>) {
  const [push, setPush] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [sound, setSound] = useState(true);

  return (
    <ScreenShell title="Settings" navigation={navigation}>
      <View style={styles.switchRow}>
        <Text style={styles.label}>Push notifications</Text>
        <Switch value={push} onValueChange={setPush} trackColor={{ true: colors.gold, false: colors.maroonCard }} />
      </View>
      <View style={styles.switchRow}>
        <Text style={styles.label}>Email alerts</Text>
        <Switch value={emailAlerts} onValueChange={setEmailAlerts} trackColor={{ true: colors.gold, false: colors.maroonCard }} />
      </View>
      <View style={styles.switchRow}>
        <Text style={styles.label}>Message sounds</Text>
        <Switch value={sound} onValueChange={setSound} trackColor={{ true: colors.gold, false: colors.maroonCard }} />
      </View>
      <GradientButton
        title="Save Settings"
        onPress={() => Alert.alert('Saved', 'Your settings have been updated.')}
      />
    </ScreenShell>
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
  scroll: { padding: 16, paddingBottom: 40, gap: 12 },
  field: { gap: 6 },
  label: { color: colors.goldLight, fontSize: 13, fontWeight: '600' },
  input: {
    backgroundColor: colors.maroonCard,
    borderWidth: 1,
    borderColor: colors.borderLight,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: colors.white,
    fontSize: 15,
  },
  multiline: { minHeight: 90, textAlignVertical: 'top' },
  photoBox: {
    alignSelf: 'center',
    marginBottom: 12,
    width: 110,
    height: 110,
    borderRadius: 55,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: colors.gold,
  },
  photo: { width: '100%', height: '100%' },
  photoOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 10,
    gap: 2,
  },
  photoEmpty: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 2,
    borderColor: colors.gold,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  photoHint: { color: colors.goldLight, fontSize: 11, fontWeight: '600' },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.maroonCard,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  resetBtn: { alignItems: 'center', paddingVertical: 10 },
  resetText: { color: colors.gold, fontWeight: '600' },
  activityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: colors.maroonCard,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  activityText: { flex: 1 },
  activityLabel: { color: colors.whiteMuted, fontSize: 13 },
  activityValue: { color: colors.white, fontSize: 20, fontWeight: '700', marginTop: 2 },
  faqCard: {
    backgroundColor: colors.maroonCard,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.borderLight,
    gap: 6,
  },
  faqQ: { color: colors.gold, fontWeight: '700', fontSize: 14 },
  faqA: { color: colors.whiteMuted, fontSize: 13, lineHeight: 20 },
});
