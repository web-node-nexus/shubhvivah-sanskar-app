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
import { AuthStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  const { register } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || password.length < 6) {
      Alert.alert('Error', 'Please fill all fields. Password must be 6+ characters.');
      return;
    }
    setLoading(true);
    const ok = await register(name, email, password);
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
    } else {
      Alert.alert(
        'Already Registered',
        'This email is already registered. Please login instead.',
        [
          {
            text: 'Login',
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
          <ScrollView contentContainerStyle={styles.scroll}>
            <Pressable onPress={() => navigation.goBack()} style={styles.back}>
              <Ionicons name="arrow-back" size={24} color={colors.white} />
            </Pressable>

            <Text style={styles.title}>Create Profile</Text>
            <Text style={styles.subtitle}>Join India's most trusted matrimony platform</Text>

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

              <Text style={styles.label}>Password</Text>
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                placeholder="Min 6 characters"
                placeholderTextColor={colors.whiteDim}
              />

              <GradientButton
                title="Create Free Profile"
                onPress={handleRegister}
                loading={loading}
              />

              <Pressable onPress={() => navigation.navigate('Login')}>
                <Text style={styles.link}>
                  Already have an account? <Text style={styles.linkGold}>Login</Text>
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
  container: {
    flex: 1,
    backgroundColor: colors.maroonDark,
  },
  safe: { flex: 1 },
  flex: { flex: 1 },
  scroll: { padding: 24, paddingTop: 12 },
  back: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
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
  link: {
    color: colors.whiteMuted,
    textAlign: 'center',
    marginTop: 20,
    fontSize: 14,
  },
  linkGold: {
    color: colors.gold,
    fontWeight: '700',
  },
});
