import { Ionicons } from '@expo/vector-icons';
import { Audio, ResizeMode, Video } from 'expo-av';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useCallback, useRef } from 'react';
import {
  Dimensions,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { images } from '../data/mockData';
import { AuthStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';

type Props = NativeStackScreenProps<AuthStackParamList, 'Landing'>;

const { width, height } = Dimensions.get('window');

const STATS = [
  { icon: 'people' as const, value: '10L+', label: 'Happy Members' },
  { icon: 'heart' as const, value: '50K+', label: 'Success Stories' },
  { icon: 'ribbon' as const, value: '15+', label: 'Years of Trust' },
  { icon: 'location' as const, value: '1000+', label: 'Cities Covered' },
];

const TRUST_ITEMS = [
  { icon: 'shield-checkmark' as const, label: '100% Safe\n& Secure' },
  { icon: 'person-circle' as const, label: 'KYC Verified\nProfiles' },
  { icon: 'lock-closed' as const, label: 'Privacy\nAssured' },
];

export function LandingScreen({ navigation }: Props) {
  const cardVideoRef = useRef<Video>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        try {
          await Audio.setAudioModeAsync({
            allowsRecordingIOS: false,
            playsInSilentModeIOS: true,
            staysActiveInBackground: false,
            shouldDuckAndroid: false,
            playThroughEarpieceAndroid: false,
          });
          if (!active) return;
          await cardVideoRef.current?.setIsMutedAsync(false);
          await cardVideoRef.current?.setVolumeAsync(1);
          await cardVideoRef.current?.playAsync();
        } catch {
          // ignore play errors
        }
      })();
      return () => {
        active = false;
        cardVideoRef.current?.pauseAsync().catch(() => undefined);
      };
    }, []),
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#3D010B', '#2D0A14', '#1A0508', '#2D0A14']}
        locations={[0, 0.35, 0.7, 1]}
        style={StyleSheet.absoluteFillObject}
      />

      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.page}>
          <View style={styles.topBlock}>
            <View style={styles.headerWrap}>
              <Image
                source={images.landingArchBg}
                style={styles.archBg}
                contentFit="cover"
                contentPosition="top"
              />
              <LinearGradient
                colors={['transparent', 'rgba(45,10,20,0.4)', 'rgba(45,10,20,0.95)']}
                style={styles.archFade}
              />

              <Image source={images.logo} style={styles.logo} contentFit="contain" />
              <Text style={styles.brand}>Subhvivahsanskar</Text>
              <Text style={styles.tagline}>
                Where Trust Meets <Text style={styles.gold}>True Love</Text>
              </Text>
              <Ionicons name="heart" size={14} color={colors.gold} style={styles.heartIcon} />
              <Text style={styles.subtitle}>India's Most Trusted Matrimony Platform</Text>
              <View style={styles.subtitleSpacer} />
            </View>

            {/* Verified card — original image */}
            <View style={styles.verifiedCard}>
              <LinearGradient
                colors={['rgba(80,15,30,0.95)', 'rgba(45,10,20,0.98)']}
                style={StyleSheet.absoluteFillObject}
              />
              <View style={styles.verifiedLeft}>
                <View style={styles.shieldCircle}>
                  <Ionicons name="shield-checkmark" size={22} color={colors.gold} />
                </View>
                <View style={styles.verifiedTextWrap}>
                  <Text style={styles.verifiedTitle}>95% Physically Verified Profiles</Text>
                  <Text style={styles.verifiedSub}>Genuine. Safe. Trusted.</Text>
                </View>
              </View>
              <View style={styles.verifiedPhotoWrap}>
                <Image
                  source={images.landingVerifiedCouple}
                  style={styles.verifiedPhoto}
                  contentFit="cover"
                />
                <View style={styles.verifiedCheck}>
                  <Ionicons name="checkmark" size={10} color={colors.white} />
                </View>
              </View>
            </View>

            <Pressable
              onPress={() => navigation.navigate('Register')}
              style={({ pressed }) => [pressed && styles.pressed]}
            >
              <LinearGradient
                colors={['#F08C2D', '#E85D75', '#B41658']}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                style={styles.primaryCta}
              >
                <View style={styles.ctaIconLeft}>
                  <Ionicons name="person-add" size={20} color={colors.white} />
                </View>
                <Text style={styles.primaryCtaText}>Create Free Profile</Text>
                <View style={styles.ctaArrow}>
                  <Ionicons name="chevron-forward" size={18} color={colors.white} />
                </View>
              </LinearGradient>
            </Pressable>

            <Pressable
              onPress={() => navigation.navigate('Login')}
              style={({ pressed }) => [styles.loginCta, pressed && styles.pressed]}
            >
              <Ionicons name="log-in-outline" size={20} color={colors.white} />
              <Text style={styles.loginCtaText}>Login / Register</Text>
            </Pressable>

            <View style={styles.trustRow}>
              {TRUST_ITEMS.map((item) => (
                <View key={item.label} style={styles.trustItem}>
                  <View style={styles.trustIconCircle}>
                    <Ionicons name={item.icon} size={20} color={colors.gold} />
                  </View>
                  <Text style={styles.trustLabel}>{item.label}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Card just below Secure / KYC / Privacy — video with sound */}
          <View style={styles.heroWrap}>
            <Video
              ref={cardVideoRef}
              source={require('../../assets/videos/landing-card.mp4')}
              style={styles.heroVideo}
              resizeMode={ResizeMode.COVER}
              shouldPlay
              isLooping
              volume={1}
              isMuted={false}
              useNativeControls={false}
            />
            <LinearGradient
              colors={['transparent', 'rgba(45,10,20,0.15)', 'rgba(45,10,20,0.55)']}
              style={styles.heroFade}
            />
          </View>

          <View style={styles.bottomBlock}>
            <View style={styles.statsBox}>
              <View style={styles.statsRow}>
                {STATS.map((stat, index) => (
                  <React.Fragment key={stat.label}>
                    <View style={styles.statItem}>
                      <Ionicons name={stat.icon} size={16} color={colors.gold} />
                      <Text style={styles.statValue}>{stat.value}</Text>
                      <Text style={styles.statLabel}>{stat.label}</Text>
                    </View>
                    {index < STATS.length - 1 && <View style={styles.statDivider} />}
                  </React.Fragment>
                ))}
              </View>
            </View>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#2D0A14',
  },
  safe: { flex: 1 },
  page: {
    flex: 1,
  },
  topBlock: {
    flexShrink: 0,
  },
  bottomBlock: {
    flexShrink: 0,
    paddingBottom: 4,
  },
  headerWrap: {
    alignItems: 'center',
    paddingTop: 14,
    paddingBottom: 6,
    paddingHorizontal: 20,
    minHeight: height * 0.2,
  },
  archBg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    width: width,
    height: height * 0.24,
  },
  archFade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 80,
  },
  logo: {
    width: 72,
    height: 72,
    marginTop: 18,
    marginBottom: 6,
    borderRadius: 36,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'rgba(212,175,55,0.55)',
  },
  brand: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 23,
    color: colors.white,
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  tagline: {
    fontFamily: 'PlayfairDisplay_500Medium',
    fontSize: 13,
    color: colors.whiteMuted,
    marginTop: 4,
    textAlign: 'center',
  },
  gold: { color: colors.gold },
  heartIcon: { marginTop: 4, marginBottom: 2 },
  subtitle: {
    color: colors.whiteDim,
    fontSize: 11,
    textAlign: 'center',
    letterSpacing: 0.2,
    marginTop: 4,
  },
  subtitleSpacer: {
    height: 18,
    width: '100%',
  },
  verifiedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 20,
    marginTop: 4,
    marginBottom: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.35)',
    overflow: 'hidden',
    shadowColor: colors.gold,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
    minHeight: 64,
  },
  verifiedLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },
  shieldCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(212,175,55,0.15)',
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifiedTextWrap: { flex: 1 },
  verifiedTitle: {
    color: colors.goldLight,
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 16,
  },
  verifiedSub: {
    color: colors.whiteDim,
    fontSize: 10,
    marginTop: 2,
  },
  verifiedPhotoWrap: {
    position: 'relative',
    marginLeft: 8,
  },
  verifiedPhoto: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: colors.gold,
  },
  verifiedCheck: {
    position: 'absolute',
    bottom: 0,
    right: -2,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.verified,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.maroonDark,
  },
  primaryCta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 30,
    shadowColor: '#B41658',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  ctaIconLeft: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  primaryCtaText: {
    flex: 1,
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  ctaArrow: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loginCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginHorizontal: 20,
    marginTop: 8,
    paddingVertical: 11,
    borderRadius: 30,
    borderWidth: 1.5,
    borderColor: 'rgba(196,24,91,0.7)',
    backgroundColor: 'rgba(30,5,12,0.8)',
    shadowColor: '#C2185B',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  loginCtaText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
  trustRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 12,
    marginBottom: 10,
    paddingHorizontal: 16,
  },
  trustItem: {
    alignItems: 'center',
    flex: 1,
    gap: 4,
  },
  trustIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(212,175,55,0.12)',
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trustLabel: {
    color: colors.goldLight,
    fontSize: 9,
    textAlign: 'center',
    lineHeight: 12,
    fontWeight: '500',
  },
  heroWrap: {
    flex: 1,
    marginHorizontal: 14,
    marginVertical: 6,
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.25)',
    minHeight: 120,
    backgroundColor: '#000',
  },
  heroImage: {
    width: '100%',
    height: '100%',
    flex: 1,
  },
  heroVideo: {
    width: '100%',
    height: '100%',
    flex: 1,
  },
  heroFade: {
    ...StyleSheet.absoluteFillObject,
  },
  statsBox: {
    marginHorizontal: 14,
    marginTop: 6,
    paddingVertical: 12,
    paddingHorizontal: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(45,10,20,0.85)',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statValue: {
    color: colors.gold,
    fontSize: 14,
    fontWeight: '800',
  },
  statLabel: {
    color: colors.whiteDim,
    fontSize: 9,
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    height: 28,
    backgroundColor: colors.borderLight,
  },
});
