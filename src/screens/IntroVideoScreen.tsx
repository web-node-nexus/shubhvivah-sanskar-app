import { Audio, AVPlaybackStatus, ResizeMode, Video } from 'expo-av';
import React, { useEffect, useRef } from 'react';
import {
  Dimensions,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';

const { width, height } = Dimensions.get('window');

type Props = {
  onDone: () => void;
};

export function IntroVideoScreen({ onDone }: Props) {
  const insets = useSafeAreaInsets();
  const videoRef = useRef<Video>(null);
  const finishedRef = useRef(false);

  useEffect(() => {
    (async () => {
      try {
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: false,
          playsInSilentModeIOS: true,
          staysActiveInBackground: false,
          shouldDuckAndroid: false,
          playThroughEarpieceAndroid: false,
        });
      } catch {
        // continue even if audio mode fails
      }
    })();
  }, []);

  const finish = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    videoRef.current?.stopAsync().catch(() => undefined);
    onDone();
  };

  const onStatus = (status: AVPlaybackStatus) => {
    if (!status.isLoaded) return;
    if (status.didJustFinish) finish();
  };

  return (
    <View style={styles.root}>
      <Video
        ref={videoRef}
        source={require('../../assets/videos/intro.mp4')}
        style={styles.video}
        resizeMode={ResizeMode.COVER}
        shouldPlay
        isLooping={false}
        volume={1}
        isMuted={false}
        useNativeControls={false}
        onPlaybackStatusUpdate={onStatus}
      />

      <Pressable
        onPress={finish}
        style={[styles.skip, { top: insets.top + 12 }]}
        hitSlop={12}
      >
        <Text style={styles.skipText}>Skip</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000',
    width,
    height,
  },
  video: {
    ...StyleSheet.absoluteFillObject,
    width,
    height,
  },
  skip: {
    position: 'absolute',
    right: 18,
    zIndex: 10,
    backgroundColor: 'rgba(0,0,0,0.45)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  skipText: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 13,
  },
});
