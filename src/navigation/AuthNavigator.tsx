import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { IntroVideoScreen } from '../screens/IntroVideoScreen';
import { LandingScreen } from '../screens/LandingScreen';
import { LoginScreen } from '../screens/LoginScreen';
import { OnboardingScreen } from '../screens/OnboardingScreen';
import { RegisterScreen } from '../screens/RegisterScreen';
import { colors } from '../theme/colors';
import { AuthStackParamList } from './types';

const Stack = createNativeStackNavigator<AuthStackParamList>();

export function AuthNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'fade' }}>
      <Stack.Screen name="Landing" component={LandingScreen} />
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}

/**
 * Every app open:
 * 1) Image slides (Skip / Next)
 * 2) Intro video with sound (Skip)
 * 3) Home / Login
 */
export function AppGate({ children }: { children: React.ReactNode }) {
  const { isLoading } = useApp();
  const [step, setStep] = useState<'images' | 'video' | 'app'>('images');

  if (isLoading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.maroonDark,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ActivityIndicator size="large" color={colors.gold} />
      </View>
    );
  }

  if (step === 'images') {
    return <OnboardingScreen onDone={() => setStep('video')} />;
  }

  if (step === 'video') {
    return <IntroVideoScreen onDone={() => setStep('app')} />;
  }

  return <>{children}</>;
}
