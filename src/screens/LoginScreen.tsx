import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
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
import { DEMO_CREDENTIALS, images } from '../data/mockData';
import { AuthStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import { Image } from 'expo-image';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation, route }: Props) {
  const { login } = useApp();
  const fromRegister = Boolean(route.params?.email);
  const [email, setEmail] = useState(
    route.params?.email ?? DEMO_CREDENTIALS.email,
  );
  const [password, setPassword] = useState(
    fromRegister ? '' : DEMO_CREDENTIALS.password,
  );
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  useEffect(() => {
    if (route.params?.email) {
      setEmail(route.params.email);
      setPassword('');
    }
  }, [route.params?.email]);

  const handleLogin = async () => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = password.trim();
    if (!cleanEmail || !cleanPass) {
      Alert.alert('Error', 'Email aur password dono bhariye.');
      return;
    }
    setLoading(true);
    const ok = await login(cleanEmail, cleanPass);
    setLoading(false);
    // AppContext already shows Alert on failure
    void ok;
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
            <Text style={styles.title}>Welcome Back</Text>
            <Text style={styles.subtitle}>Login to find your perfect match</Text>

            <View style={styles.form}>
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

              <Text style={styles.label}>Password</Text>
              <View style={styles.passWrap}>
                <TextInput
                  style={[styles.input, styles.passInput]}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPass}
                  placeholder="Enter password"
                  placeholderTextColor={colors.whiteDim}
                />
                <Pressable onPress={() => setShowPass(!showPass)} style={styles.eye}>
                  <Ionicons
                    name={showPass ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={colors.whiteDim}
                  />
                </Pressable>
              </View>

              <GradientButton
                title="Login"
                onPress={handleLogin}
                loading={loading}
                style={styles.btn}
              />

              <Pressable onPress={() => navigation.navigate('Register')}>
                <Text style={styles.link}>
                  Don't have an account?{' '}
                  <Text style={styles.linkGold}>Register</Text>
                </Text>
              </Pressable>
            </View>

            <View style={styles.demo}>
              <Text style={styles.demoTitle}>Demo Login</Text>
              <Text style={styles.demoText}>{DEMO_CREDENTIALS.email}</Text>
              <Text style={styles.demoText}>
                Password: {DEMO_CREDENTIALS.password}
              </Text>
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
  passWrap: { position: 'relative' },
  passInput: { paddingRight: 48 },
  eye: { position: 'absolute', right: 14, top: 14 },
  btn: { marginTop: 12 },
  link: {
    color: colors.whiteMuted,
    textAlign: 'center',
    marginTop: 20,
    fontSize: 14,
  },
  linkGold: { color: colors.gold, fontWeight: '700' },
  demo: {
    marginTop: 32,
    padding: 16,
    backgroundColor: colors.maroonCard,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  demoTitle: {
    color: colors.gold,
    fontWeight: '700',
    marginBottom: 6,
  },
  demoText: { color: colors.whiteDim, fontSize: 13 },
});
