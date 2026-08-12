import { Ionicons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import * as DocumentPicker from 'expo-document-picker';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CallSessionModal } from '../components/CallSessionModal';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { ChatMessage } from '../types';
import { colors } from '../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'ChatConversation'>;

const EMOJIS = ['😀', '😂', '🥰', '😍', '🙏', '❤️', '✨', '👍', '🎉', '🌸', '💐', '🤗', '😊', '😇', '💕', '🌹'];

export function ChatConversationScreen({ navigation, route }: Props) {
  const { profileId } = route.params;
  const { getProfile, getChatForProfile, sendMessage } = useApp();
  const [text, setText] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [recordingSecs, setRecordingSecs] = useState(0);
  const [callMode, setCallMode] = useState<'video' | 'audio' | null>(null);
  const listRef = useRef<FlatList>(null);
  const insets = useSafeAreaInsets();
  const recordTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  const profile = getProfile(profileId);
  const chat = getChatForProfile(profileId);
  const messages = chat?.messages ?? [];

  useEffect(() => {
    return () => {
      if (recordTimer.current) clearInterval(recordTimer.current);
      recording?.stopAndUnloadAsync().catch(() => undefined);
    };
  }, [recording]);

  if (!profile) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>Profile not found</Text>
      </View>
    );
  }

  const scrollEnd = () =>
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 120);

  const handleSend = () => {
    if (!text.trim()) return;
    sendMessage(profileId, text.trim());
    setText('');
    setShowEmoji(false);
    scrollEnd();
  };

  const pickImage = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Please allow photo access to share images.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      sendMessage(profileId, '📷 Photo', 'photo', { mediaUri: result.assets[0].uri });
      scrollEnd();
    }
  };

  const pickFile = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      copyToCacheDirectory: true,
      multiple: false,
    });
    if (!result.canceled && result.assets?.[0]) {
      const asset = result.assets[0];
      sendMessage(profileId, `📎 ${asset.name}`, 'file', { mediaUri: asset.uri });
      scrollEnd();
    }
  };

  const startRecording = async () => {
    try {
      const perm = await Audio.requestPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permission needed', 'Please allow microphone access for voice notes.');
        return;
      }
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });
      const { recording: rec } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY,
      );
      setRecording(rec);
      setRecordingSecs(0);
      recordTimer.current = setInterval(() => setRecordingSecs((s) => s + 1), 1000);
    } catch {
      Alert.alert('Voice note', 'Could not start recording. Try again.');
    }
  };

  const stopRecording = async () => {
    if (!recording) return;
    if (recordTimer.current) {
      clearInterval(recordTimer.current);
      recordTimer.current = null;
    }
    try {
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      const duration = recordingSecs || 1;
      setRecording(null);
      setRecordingSecs(0);
      if (uri) {
        const mm = String(Math.floor(duration / 60)).padStart(2, '0');
        const ss = String(duration % 60).padStart(2, '0');
        sendMessage(profileId, `🎤 Voice note (${mm}:${ss})`, 'voice', {
          mediaUri: uri,
          durationSec: duration,
        });
        scrollEnd();
      }
    } catch {
      setRecording(null);
      Alert.alert('Voice note', 'Could not save recording.');
    }
  };

  const playVoice = async (uri?: string) => {
    if (!uri) return;
    try {
      const { sound } = await Audio.Sound.createAsync({ uri });
      await sound.playAsync();
    } catch {
      Alert.alert('Playback', 'Unable to play this voice note.');
    }
  };

  const renderMessage = ({ item }: { item: ChatMessage }) => (
    <View style={[styles.bubbleWrap, item.sent ? styles.sentWrap : styles.recvWrap]}>
      <View style={[styles.bubble, item.sent ? styles.sentBubble : styles.recvBubble]}>
        {item.type === 'photo' && item.mediaUri ? (
          <Image source={{ uri: item.mediaUri }} style={styles.msgImage} contentFit="cover" />
        ) : null}
        {item.type === 'voice' ? (
          <Pressable style={styles.voiceRow} onPress={() => playVoice(item.mediaUri)}>
            <Ionicons name="play-circle" size={28} color={colors.gold} />
            <Text style={styles.bubbleText}>{item.text}</Text>
          </Pressable>
        ) : (
          <Text style={styles.bubbleText}>{item.text}</Text>
        )}
        <View style={styles.bubbleMeta}>
          <Text style={styles.bubbleTime}>{item.time}</Text>
          {item.sent && (
            <Ionicons
              name={item.read ? 'checkmark-done' : 'checkmark'}
              size={14}
              color={colors.goldLight}
              style={styles.check}
            />
          )}
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Pressable onPress={() => navigation.goBack()} style={styles.back}>
          <Ionicons name="arrow-back" size={22} color={colors.white} />
        </Pressable>
        <Image source={profile.image} style={styles.headerAvatar} contentFit="cover" />
        <View style={styles.headerInfo}>
          <Text style={styles.headerName}>{profile.name}</Text>
          <Text style={styles.headerStatus}>
            {chat?.typing ? 'typing...' : chat?.online ? 'Online' : 'Offline'}
          </Text>
        </View>
        <Pressable onPress={() => setCallMode('audio')}>
          <Ionicons name="call-outline" size={22} color={colors.gold} />
        </Pressable>
        <Pressable onPress={() => setCallMode('video')} style={styles.videoBtn}>
          <Ionicons name="videocam-outline" size={22} color={colors.gold} />
        </Pressable>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior="padding"
        keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
      >
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessage}
          contentContainerStyle={styles.messages}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
          ListHeaderComponent={
            <View style={styles.encrypt}>
              <Ionicons name="lock-closed" size={12} color={colors.whiteDim} />
              <Text style={styles.encryptText}>Messages are end-to-end encrypted</Text>
            </View>
          }
        />

        {showEmoji ? (
          <View style={styles.emojiPanel}>
            {EMOJIS.map((e) => (
              <Pressable key={e} onPress={() => setText((t) => t + e)} style={styles.emojiBtn}>
                <Text style={styles.emoji}>{e}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}

        {recording ? (
          <View style={styles.recordingBar}>
            <Text style={styles.recordingText}>Recording… {recordingSecs}s</Text>
            <Pressable onPress={stopRecording}>
              <Text style={styles.stopText}>Send Voice</Text>
            </Pressable>
          </View>
        ) : null}

        <View style={[styles.inputBar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
          <Pressable
            style={styles.attach}
            onPress={() =>
              Alert.alert('Share', undefined, [
                { text: 'Photo', onPress: pickImage },
                { text: 'File', onPress: pickFile },
                {
                  text: 'Location',
                  onPress: () => {
                    sendMessage(profileId, '📍 Location shared', 'location');
                    scrollEnd();
                  },
                },
                { text: 'Cancel', style: 'cancel' },
              ])
            }
          >
            <Ionicons name="attach" size={22} color={colors.whiteDim} />
          </Pressable>
          <Pressable style={styles.attach} onPress={() => setShowEmoji((v) => !v)}>
            <Ionicons name="happy-outline" size={22} color={showEmoji ? colors.gold : colors.whiteDim} />
          </Pressable>
          <TextInput
            style={styles.input}
            value={text}
            onChangeText={setText}
            placeholder="Type a message..."
            placeholderTextColor={colors.whiteDim}
            multiline
            onFocus={() => setShowEmoji(false)}
          />
          {text.trim() ? (
            <Pressable onPress={handleSend}>
              <LinearGradient colors={[...colors.goldGradient]} style={styles.sendBtn}>
                <Ionicons name="send" size={18} color={colors.maroonDark} />
              </LinearGradient>
            </Pressable>
          ) : (
            <Pressable
              style={styles.attach}
              onPress={recording ? stopRecording : startRecording}
            >
              <Ionicons
                name={recording ? 'stop-circle' : 'mic'}
                size={24}
                color={recording ? '#FF6B6B' : colors.gold}
              />
            </Pressable>
          )}
        </View>
      </KeyboardAvoidingView>

      <CallSessionModal
        visible={callMode != null}
        mode={callMode ?? 'audio'}
        name={profile.name}
        onClose={() => setCallMode(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.maroonDark },
  flex: { flex: 1 },
  error: { color: colors.white, textAlign: 'center', marginTop: 100 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
    gap: 10,
  },
  back: { padding: 4 },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.border,
  },
  headerInfo: { flex: 1 },
  headerName: { color: colors.white, fontSize: 16, fontWeight: '700' },
  headerStatus: { color: colors.verified, fontSize: 12 },
  videoBtn: { marginLeft: 4 },
  messages: { padding: 16, paddingBottom: 8, flexGrow: 1 },
  encrypt: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: colors.maroonCard,
    alignSelf: 'center',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 16,
  },
  encryptText: { color: colors.whiteDim, fontSize: 11 },
  bubbleWrap: { marginBottom: 10, maxWidth: '80%' },
  sentWrap: { alignSelf: 'flex-end' },
  recvWrap: { alignSelf: 'flex-start' },
  bubble: { borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10 },
  sentBubble: {
    backgroundColor: colors.maroonBubbleOut,
    borderBottomRightRadius: 4,
  },
  recvBubble: {
    backgroundColor: colors.maroonBubble,
    borderBottomLeftRadius: 4,
  },
  bubbleText: { color: colors.white, fontSize: 14, lineHeight: 20 },
  msgImage: { width: 180, height: 180, borderRadius: 12, marginBottom: 6 },
  voiceRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bubbleMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: 4,
    gap: 4,
  },
  bubbleTime: { color: colors.whiteDim, fontSize: 10 },
  check: { marginLeft: 2 },
  emojiPanel: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    backgroundColor: colors.maroonCard,
    gap: 4,
  },
  emojiBtn: { padding: 6 },
  emoji: { fontSize: 24 },
  recordingBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'rgba(198,40,40,0.25)',
  },
  recordingText: { color: '#FF8A80', fontWeight: '600' },
  stopText: { color: colors.gold, fontWeight: '700' },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    gap: 8,
    backgroundColor: colors.maroonDark,
  },
  attach: { padding: 10 },
  input: {
    flex: 1,
    backgroundColor: colors.maroonCard,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    color: colors.white,
    fontSize: 14,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
