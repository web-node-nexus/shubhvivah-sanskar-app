import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewToken,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';

const { width, height } = Dimensions.get('window');

const SLIDES = [
  {
    id: '1',
    image: require('../../assets/images/onboarding-bride-traditional.png'),
    title: 'Sacred Bonds',
    subtitle: 'Find a life partner rooted in trust, sanskar, and genuine values.',
  },
  {
    id: '2',
    image: require('../../assets/images/onboarding-groom-sherwani.png'),
    title: 'Verified Profiles',
    subtitle: 'Every match is backed by physical KYC and local franchise verification.',
  },
  {
    id: '3',
    image: require('../../assets/images/onboarding-couple-romantic.png'),
    title: 'True Companionship',
    subtitle: 'Connect within 200 KM — practical meetings for real Indian families.',
  },
  {
    id: '4',
    image: require('../../assets/images/onboarding-bride-modern.png'),
    title: 'Begin Your Journey',
    subtitle: 'Create your free profile and discover dowry-free, verified matches.',
  },
];

type Props = {
  onDone: () => void;
};

export function OnboardingScreen({ onDone }: Props) {
  const insets = useSafeAreaInsets();
  const listRef = useRef<FlatList<(typeof SLIDES)[0]>>(null);
  const [index, setIndex] = useState(0);
  const indexRef = useRef(0);

  useEffect(() => {
    const timer = setInterval(() => {
      const next = (indexRef.current + 1) % SLIDES.length;
      listRef.current?.scrollToIndex({ index: next, animated: true });
      indexRef.current = next;
      setIndex(next);
    }, 3500);
    return () => clearInterval(timer);
  }, []);

  const onViewableItemsChanged = useRef(
    ({ viewableItems }: { viewableItems: ViewToken[] }) => {
      if (viewableItems[0]?.index != null) {
        indexRef.current = viewableItems[0].index;
        setIndex(viewableItems[0].index);
      }
    },
  ).current;

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const i = Math.round(e.nativeEvent.contentOffset.x / width);
    indexRef.current = i;
    setIndex(i);
  };

  const goNext = () => {
    if (index >= SLIDES.length - 1) {
      onDone();
      return;
    }
    const next = index + 1;
    listRef.current?.scrollToIndex({ index: next, animated: true });
    indexRef.current = next;
    setIndex(next);
  };

  return (
    <View style={styles.root}>
      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScrollEnd}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ viewAreaCoveragePercentThreshold: 60 }}
        getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        renderItem={({ item }) => (
          <View style={styles.slide}>
            <Image source={item.image} style={styles.image} contentFit="cover" />
            <LinearGradient
              colors={['rgba(45,10,20,0.15)', 'rgba(45,10,20,0.35)', 'rgba(20,4,8,0.92)']}
              locations={[0, 0.45, 1]}
              style={StyleSheet.absoluteFillObject}
            />
            <View style={[styles.copy, { paddingBottom: insets.bottom + 28 }]}>
              <Text style={styles.brand}>Subhvivahsanskar</Text>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.subtitle}>{item.subtitle}</Text>
            </View>
          </View>
        )}
      />

      <Pressable
        onPress={onDone}
        style={[styles.skip, { top: insets.top + 10 }]}
        hitSlop={12}
      >
        <Text style={styles.skipText}>Skip</Text>
        <Ionicons name="arrow-forward" size={14} color={colors.white} />
      </Pressable>

      <View style={[styles.footer, { bottom: insets.bottom + 18 }]}>
        <View style={styles.dots}>
          {SLIDES.map((s, i) => (
            <View key={s.id} style={[styles.dot, i === index && styles.dotActive]} />
          ))}
        </View>
        <Pressable onPress={goNext} style={styles.cta}>
          <LinearGradient colors={[...colors.goldGradient]} style={styles.ctaGrad}>
            <Text style={styles.ctaText}>
              {index === SLIDES.length - 1 ? 'Get Started' : 'Next'}
            </Text>
          </LinearGradient>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.maroonDark },
  slide: { width, height },
  image: { ...StyleSheet.absoluteFillObject, width, height },
  copy: {
    position: 'absolute',
    left: 24,
    right: 24,
    bottom: 110,
  },
  brand: {
    color: colors.gold,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  title: {
    fontFamily: 'PlayfairDisplay_700Bold',
    fontSize: 34,
    color: colors.white,
    marginBottom: 10,
  },
  subtitle: {
    color: colors.whiteMuted,
    fontSize: 15,
    lineHeight: 22,
    maxWidth: 340,
  },
  skip: {
    position: 'absolute',
    right: 18,
    zIndex: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(0,0,0,0.35)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  skipText: { color: colors.white, fontWeight: '700', fontSize: 13 },
  footer: {
    position: 'absolute',
    left: 24,
    right: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dots: { flexDirection: 'row', gap: 8 },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.35)',
  },
  dotActive: { width: 22, backgroundColor: colors.gold },
  cta: { borderRadius: 24, overflow: 'hidden' },
  ctaGrad: {
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 24,
  },
  ctaText: {
    color: colors.maroonDark,
    fontWeight: '800',
    fontSize: 14,
  },
});
