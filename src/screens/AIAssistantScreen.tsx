import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { AI_SUGGESTIONS } from '../data/mockData';
import { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import { answerAiQuery } from '../utils/helpers';

type Props = NativeStackScreenProps<RootStackParamList, 'AIAssistant'>;

type Msg = { id: string; text: string; from: 'user' | 'ai' };

export function AIAssistantScreen({ navigation }: Props) {
  const { profiles } = useApp();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Msg[]>([
    {
      id: '0',
      from: 'ai',
      text: 'Namaste! Main aapka AI Match Assistant hoon. Pucho — “Find matches near me” ya “Suggest best profiles”.',
    },
  ]);
  const listRef = useRef<FlatList>(null);

  const ask = (q: string) => {
    const query = q.trim();
    if (!query) return;
    const userMsg: Msg = { id: `u-${Date.now()}`, from: 'user', text: query };
    const reply: Msg = {
      id: `a-${Date.now()}`,
      from: 'ai',
      text: answerAiQuery(query, profiles),
    };
    setMessages((prev) => [...prev, userMsg, reply]);
    setInput('');
    setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#1A0508', colors.maroonDark, '#120308']}
        style={StyleSheet.absoluteFillObject}
      />
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Pressable onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={colors.white} />
          </Pressable>
          <View style={styles.headerCenter}>
            <Ionicons name="sparkles" size={18} color={colors.gold} />
            <Text style={styles.title}>Ask AI</Text>
          </View>
          <View style={{ width: 24 }} />
        </View>

        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <View style={styles.suggestions}>
              {AI_SUGGESTIONS.map((s) => (
                <Pressable key={s} style={styles.chip} onPress={() => ask(s)}>
                  <Text style={styles.chipText}>{s}</Text>
                </Pressable>
              ))}
            </View>
          }
          renderItem={({ item }) => (
            <View
              style={[
                styles.bubble,
                item.from === 'user' ? styles.userBubble : styles.aiBubble,
              ]}
            >
              <Text style={styles.bubbleText}>{item.text}</Text>
            </View>
          )}
        />

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          keyboardVerticalOffset={8}
        >
          <View style={styles.inputRow}>
            <TextInput
              style={styles.input}
              value={input}
              onChangeText={setInput}
              placeholder="Ask AI anything about matches..."
              placeholderTextColor={colors.whiteDim}
              onSubmitEditing={() => ask(input)}
            />
            <Pressable style={styles.send} onPress={() => ask(input)}>
              <Ionicons name="send" size={18} color={colors.maroonDark} />
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.maroonDark },
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
  },
  headerCenter: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: {
    fontFamily: 'PlayfairDisplay_600SemiBold',
    fontSize: 18,
    color: colors.white,
  },
  list: { padding: 16, paddingBottom: 24, gap: 10 },
  suggestions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  chip: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(212,175,55,0.1)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipText: { color: colors.goldLight, fontSize: 12 },
  bubble: {
    maxWidth: '88%',
    borderRadius: 16,
    padding: 12,
    marginBottom: 8,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: colors.maroonBubbleOut,
    borderBottomRightRadius: 4,
  },
  aiBubble: {
    alignSelf: 'flex-start',
    backgroundColor: colors.maroonCard,
    borderWidth: 1,
    borderColor: colors.border,
    borderBottomLeftRadius: 4,
  },
  bubbleText: { color: colors.white, fontSize: 14, lineHeight: 20 },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
  },
  input: {
    flex: 1,
    backgroundColor: colors.maroonCard,
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: colors.white,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  send: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
