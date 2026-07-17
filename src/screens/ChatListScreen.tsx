import { Ionicons } from '@expo/vector-icons';
import { CompositeScreenProps } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Image } from 'expo-image';
import React from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { MainTabParamList, RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';

type Props = CompositeScreenProps<
  NativeStackScreenProps<MainTabParamList, 'Chats'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function ChatListScreen({ navigation }: Props) {
  const { chats, getProfile } = useApp();

  return (
    <View style={styles.container}>
      <SafeAreaView edges={['top']} style={styles.safe}>
        <View style={styles.header}>
          <Text style={styles.title}>Messages</Text>
        </View>

        <FlatList
          data={chats}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <Text style={styles.empty}>
              No conversations yet. Start chatting with your matches!
            </Text>
          }
          renderItem={({ item }) => {
            const profile = getProfile(item.profileId);
            if (!profile) return null;
            const lastMsg = item.messages[item.messages.length - 1];

            return (
              <Pressable
                onPress={() =>
                  navigation.navigate('ChatConversation', {
                    profileId: item.profileId,
                  })
                }
                style={styles.row}
              >
                <View style={styles.avatarWrap}>
                  <Image source={profile.image} style={styles.avatar} contentFit="cover" />
                  {item.online && <View style={styles.online} />}
                </View>
                <View style={styles.content}>
                  <Text style={styles.name}>{profile.name}</Text>
                  <Text style={styles.preview} numberOfLines={1}>
                    {lastMsg?.text}
                  </Text>
                </View>
                <View style={styles.meta}>
                  <Text style={styles.time}>{lastMsg?.time}</Text>
                  <Ionicons name="chevron-forward" size={16} color={colors.whiteDim} />
                </View>
              </Pressable>
            );
          }}
        />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.maroonDark },
  safe: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  title: {
    fontFamily: 'PlayfairDisplay_600SemiBold',
    fontSize: 22,
    color: colors.white,
  },
  list: { padding: 16, paddingBottom: 100 },
  empty: {
    color: colors.whiteDim,
    textAlign: 'center',
    marginTop: 60,
    fontSize: 14,
    lineHeight: 22,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.maroonCard,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  avatarWrap: { position: 'relative' },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 2,
    borderColor: colors.border,
  },
  online: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.verified,
    borderWidth: 2,
    borderColor: colors.maroonCard,
  },
  content: { flex: 1, marginLeft: 12 },
  name: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '700',
  },
  preview: {
    color: colors.whiteDim,
    fontSize: 13,
    marginTop: 3,
  },
  meta: { alignItems: 'flex-end', gap: 6 },
  time: {
    color: colors.whiteDim,
    fontSize: 11,
  },
});
