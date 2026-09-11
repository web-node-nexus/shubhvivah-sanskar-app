import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GradientButton } from '../components/GradientButton';
import { useApp } from '../context/AppContext';
import { images } from '../data/mockData';
import { AuthStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import { Image } from 'expo-image';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  const { register } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    const cleanPhone = phone.replace(/\D/g, '');
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

    if (!name.trim() || !emailOk || cleanPhone.length !== 10 || password.trim().length < 8) {
      Alert.alert(
        'Error',
        'Please enter full name, valid email, 10-digit phone, and password (8+ characters).',
      );
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Error', 'Password and Confirm Password must match.');
      return;
    }

    setLoading(true);
    const ok = await register(name, email, cleanPhone, password, confirmPassword);
    setLoading(false);

    if (ok) {
      Alert.alert(
        'Registration Successful',
        'Your account has been created. Please login to continue.',
        [
          {
            text: 'Go to Login',
            onPress: () =>
              navigation.navigate('Login', { email: email.trim().toLowerCase() }),
          },
        ],
      );
    }
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.flex}
        >
          <ScrollView
            contentContainerStyle={styles.scroll}
            keyboardShouldPersistTaps="handled"
          >
            <Pressable onPress={() => navigation.goBack()} style={styles.back}>
              <Ionicons name="arrow-back" size={24} color={colors.white} />
            </Pressable>

            <Image source={images.logo} style={styles.logo} contentFit="contain" />
            <Text style={styles.title}>Create Profile</Text>
            <Text style={styles.subtitle}>
              Join India's most trusted matrimony platform
            </Text>

            <View style={styles.form}>
              <Text style={styles.label}>Full Name</Text>
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Your full name"
                placeholderTextColor={colors.whiteDim}
              />

              <Text style={styles.label}>Email</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholder="Enter email"
                placeholderTextColor={colors.whiteDim}
              />

              <Text style={styles.label}>Phone</Text>
              <TextInput
                style={styles.input}
                value={phone}
                onChangeText={(v) => setPhone(v.replace(/\D/g, '').slice(0, 10))}
                keyboardType="number-pad"
                maxLength={10}
                placeholder="10 digit mobile number"
                placeholderTextColor={colors.whiteDim}
              />

              <Text style={styles.label}>Password</Text>
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                placeholder="Min 8 characters"
                placeholderTextColor={colors.whiteDim}
              />

              <Text style={styles.label}>Confirm Password</Text>
              <TextInput
                style={styles.input}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
                placeholder="Re-enter password"
                placeholderTextColor={colors.whiteDim}
              />

              <GradientButton
                title="Create Free Profile"
                onPress={handleRegister}
                loading={loading}
                style={styles.btn}
              />

              <Pressable onPress={() => navigation.navigate('Login')}>
                <Text style={styles.link}>
                  Already have an account?{' '}
                  <Text style={styles.linkGold}>Login</Text>
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.maroonDark },
  safe: { flex: 1 },
  flex: { flex: 1 },
  scroll: { padding: 24, paddingTop: 12, paddingBottom: 40 },
  back: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  logo: {
    width: 88,
    height: 88,
    alignSelf: 'center',
    marginBottom: 16,
  },
  title: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 32,
    color: colors.white,
  },
  subtitle: {
    color: colors.whiteMuted,
    fontSize: 15,
    marginTop: 8,
    marginBottom: 32,
  },
  form: { gap: 8 },
  label: {
    color: colors.goldLight,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 12,
    marginBottom: 4,
  },
  input: {
    backgroundColor: colors.maroonCard,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderLight,
    color: colors.white,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
  },
  btn: { marginTop: 12 },
  link: {
    color: colors.whiteMuted,
    textAlign: 'center',
    marginTop: 20,
    fontSize: 14,
  },
  linkGold: { color: colors.gold, fontWeight: '700' },
});
