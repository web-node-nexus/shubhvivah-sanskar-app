import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useRef, useState } from 'react';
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
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { ChatMessage } from '../types';
import { colors } from '../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'ChatConversation'>;

export function ChatConversationScreen({ navigation, route }: Props) {
  const { profileId } = route.params;
  const { getProfile, getChatForProfile, sendMessage } = useApp();
  const [text, setText] = useState('');
  const listRef = useRef<FlatList>(null);
  const insets = useSafeAreaInsets();

  const profile = getProfile(profileId);
  const chat = getChatForProfile(profileId);
  const messages = chat?.messages ?? [];

  if (!profile) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>Profile not found</Text>
      </View>
    );
  }

  const handleSend = () => {
    if (!text.trim()) return;
    sendMessage(profileId, text);
    setText('');
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const renderMessage = ({ item }: { item: ChatMessage }) => (
    <View style={[styles.bubbleWrap, item.sent ? styles.sentWrap : styles.recvWrap]}>
      <View style={[styles.bubble, item.sent ? styles.sentBubble : styles.recvBubble]}>
        <Text style={styles.bubbleText}>{item.text}</Text>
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
        <Pressable onPress={() => Alert.alert('Call', 'Voice call coming soon.')}>
          <Ionicons name="call-outline" size={22} color={colors.gold} />
        </Pressable>
        <Pressable
          onPress={() => Alert.alert('Video', 'Video call coming soon.')}
          style={styles.videoBtn}
        >
          <Ionicons name="videocam-outline" size={22} color={colors.gold} />
        </Pressable>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessage}
          contentContainerStyle={styles.messages}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
          ListHeaderComponent={
            <View style={styles.encrypt}>
              <Ionicons name="lock-closed" size={12} color={colors.whiteDim} />
              <Text style={styles.encryptText}>
                Messages are end-to-end encrypted
              </Text>
            </View>
          }
        />

        <View style={[styles.inputBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
          <Pressable
            style={styles.attach}
            onPress={() =>
              Alert.alert('Share', undefined, [
                { text: 'Photo', onPress: () => sendMessage(profileId, '📷 Photo shared', 'photo') },
                { text: 'GIF', onPress: () => sendMessage(profileId, '🎬 GIF shared', 'gif') },
                {
                  text: 'Location',
                  onPress: () => sendMessage(profileId, '📍 Location shared', 'location'),
                },
                { text: 'Cancel', style: 'cancel' },
              ])
            }
          >
            <Ionicons name="attach" size={22} color={colors.whiteDim} />
          </Pressable>
          <Pressable
            style={styles.attach}
            onPress={() =>
              Alert.alert('Emoji', '😊 🥰 🙏 ❤️ ✨ — tap to insert', [
                { text: '❤️', onPress: () => setText((t) => t + ' ❤️') },
                { text: '🙏', onPress: () => setText((t) => t + ' 🙏') },
                { text: 'Cancel', style: 'cancel' },
              ])
            }
          >
            <Ionicons name="happy-outline" size={22} color={colors.whiteDim} />
          </Pressable>
          <TextInput
            style={styles.input}
            value={text}
            onChangeText={setText}
            placeholder="Type a message..."
            placeholderTextColor={colors.whiteDim}
            multiline
          />
          <Pressable
            style={styles.attach}
            onPress={() => {
              sendMessage(profileId, '🎤 Voice message (0:12)', 'voice');
              setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
            }}
          >
            <Ionicons name="mic" size={22} color={colors.gold} />
          </Pressable>
          <Pressable
            onPress={() =>
              Alert.alert('Chat Tools', undefined, [
                {
                  text: 'Translate Chat',
                  onPress: () => Alert.alert('Translate', 'Messages translated to English.'),
                },
                {
                  text: 'Disappearing Messages',
                  onPress: () =>
                    Alert.alert('Disappearing', 'New messages will vanish after 24 hours.'),
                },
                { text: 'Cancel', style: 'cancel' },
              ])
            }
          >
            <Ionicons name="ellipsis-horizontal" size={20} color={colors.whiteDim} />
          </Pressable>
          <Pressable onPress={handleSend}>
            <LinearGradient colors={[...colors.goldGradient]} style={styles.sendBtn}>
              <Ionicons name="send" size={18} color={colors.maroonDark} />
            </LinearGradient>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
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
  headerName: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '700',
  },
  headerStatus: {
    color: colors.verified,
    fontSize: 12,
  },
  videoBtn: { marginLeft: 4 },
  messages: { padding: 16, paddingBottom: 8 },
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
  encryptText: {
    color: colors.whiteDim,
    fontSize: 11,
  },
  bubbleWrap: { marginBottom: 10, maxWidth: '80%' },
  sentWrap: { alignSelf: 'flex-end' },
  recvWrap: { alignSelf: 'flex-start' },
  bubble: {
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  sentBubble: {
    backgroundColor: colors.maroonBubbleOut,
    borderBottomRightRadius: 4,
  },
  recvBubble: {
    backgroundColor: colors.maroonBubble,
    borderBottomLeftRadius: 4,
  },
  bubbleText: {
    color: colors.white,
    fontSize: 14,
    lineHeight: 20,
  },
  bubbleMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: 4,
    gap: 4,
  },
  bubbleTime: {
    color: colors.whiteDim,
    fontSize: 10,
  },
  check: { marginLeft: 2 },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    gap: 8,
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
