import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';

type Mode = 'video' | 'audio' | 'meet' | 'intro';

type Props = {
  visible: boolean;
  mode: Mode;
  name: string;
  onClose: () => void;
};

const TITLES: Record<Mode, string> = {
  video: 'Video Call',
  audio: 'Audio Call',
  meet: 'Virtual Meet',
  intro: '30s Video Intro',
};

export function CallSessionModal({ visible, mode, name, onClose }: Props) {
  const [seconds, setSeconds] = useState(0);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!visible) {
      setSeconds(0);
      setConnected(false);
      return;
    }
    const connectTimer = setTimeout(() => setConnected(true), 1200);
    const tick = setInterval(() => setSeconds((s) => s + 1), 1000);
    const autoEnd =
      mode === 'intro'
        ? setTimeout(() => {
            onClose();
          }, 32000)
        : null;
    return () => {
      clearTimeout(connectTimer);
      clearInterval(tick);
      if (autoEnd) clearTimeout(autoEnd);
    };
  }, [visible, mode, onClose]);

  const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
  const ss = String(seconds % 60).padStart(2, '0');

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <LinearGradient colors={['#3D010B', '#2D0A14', '#1A0508']} style={styles.root}>
        <Text style={styles.mode}>{TITLES[mode]}</Text>
        <View style={styles.avatar}>
          <Ionicons
            name={
              mode === 'video' || mode === 'intro'
                ? 'videocam'
                : mode === 'meet'
                  ? 'people'
                  : 'call'
            }
            size={48}
            color={colors.gold}
          />
        </View>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.status}>
          {connected ? `Connected · ${mm}:${ss}` : 'Connecting...'}
        </Text>
        {mode === 'intro' ? (
          <Text style={styles.hint}>Playing 30-second introduction</Text>
        ) : (
          <Text style={styles.hint}>Encrypted end-to-end session</Text>
        )}

        <View style={styles.actions}>
          {(mode === 'video' || mode === 'meet' || mode === 'intro') && (
            <View style={styles.sideBtn}>
              <Ionicons name="camera-reverse" size={22} color={colors.white} />
            </View>
          )}
          <Pressable style={styles.endBtn} onPress={onClose}>
            <Ionicons name="call" size={28} color={colors.white} />
          </Pressable>
          <View style={styles.sideBtn}>
            <Ionicons name="mic" size={22} color={colors.white} />
          </View>
        </View>
      </LinearGradient>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  mode: { color: colors.gold, fontSize: 14, fontWeight: '700', marginBottom: 24 },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 2,
    borderColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    marginTop: 20,
    color: colors.white,
    fontSize: 26,
    fontFamily: 'PlayfairDisplay_600SemiBold',
  },
  status: { marginTop: 8, color: colors.verified, fontSize: 15 },
  hint: { marginTop: 8, color: colors.whiteDim, fontSize: 13 },
  actions: {
    position: 'absolute',
    bottom: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 28,
  },
  sideBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  endBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#C62828',
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '135deg' }],
  },
});
