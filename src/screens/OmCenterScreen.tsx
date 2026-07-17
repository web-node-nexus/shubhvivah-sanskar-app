import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GradientButton } from '../components/GradientButton';
import { images } from '../data/mockData';
import { colors } from '../theme/colors';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { MainTabParamList, RootStackParamList } from '../navigation/types';

type Props = CompositeScreenProps<
  NativeStackScreenProps<MainTabParamList, 'Om'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function OmCenterScreen({ navigation }: Props) {
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[colors.maroonDark, colors.maroon, '#1A0508']}
        style={StyleSheet.absoluteFill}
      />
      <SafeAreaView style={styles.safe}>
        <View style={styles.content}>
          <Image source={images.logo} style={styles.logo} contentFit="contain" />
          <Text style={styles.brand}>Subhvivahsanskar</Text>
          <Text style={styles.tagline}>
            Where Trust Meets <Text style={styles.gold}>True Love</Text>
          </Text>
          <Text style={styles.desc}>
            India's sacred matrimony platform with mandatory physical KYC verification.
          </Text>

          <View style={styles.actions}>
            <GradientButton
              title="Swipe Matches"
              onPress={() => navigation.navigate('SwipeMatch')}
            />
            <GradientButton
              title="Ask AI Assistant"
              variant="outline"
              onPress={() => navigation.navigate('AIAssistant')}
            />
            <GradientButton
              title="Upgrade to Premium"
              variant="outline"
              onPress={() => navigation.navigate('Premium')}
            />
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  logo: {
    width: 120,
    height: 120,
    marginBottom: 20,
  },
  brand: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 26,
    color: colors.white,
    textAlign: 'center',
  },
  tagline: {
    fontFamily: 'PlayfairDisplay_500Medium',
    fontSize: 15,
    color: colors.whiteMuted,
    marginTop: 8,
    textAlign: 'center',
  },
  gold: { color: colors.gold },
  desc: {
    color: colors.whiteDim,
    fontSize: 13,
    textAlign: 'center',
    marginTop: 16,
    lineHeight: 20,
    maxWidth: 280,
  },
  actions: {
    width: '100%',
    gap: 12,
    marginTop: 32,
  },
});
