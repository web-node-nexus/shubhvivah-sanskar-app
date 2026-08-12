import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback } from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { AppNotification } from '../types';
import { colors } from '../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'Notifications'>;

export function NotificationsScreen({ navigation }: Props) {
  const {
    notifications,
    markNotificationRead,
    clearAllNotifications,
    removeNotification,
  } = useApp();

  const openNotification = useCallback(
    (item: AppNotification) => {
      markNotificationRead(item.id);

      if (item.profileId) {
        navigation.navigate('ProfileDetail', { profileId: item.profileId });
        return;
      }

      switch (item.type) {
        case 'match':
        case 'daily':
          navigation.navigate('MainTabs', { screen: 'Matches' });
          break;
        case 'like':
        case 'view':
        case 'shortlist':
          navigation.navigate('Visitors');
          break;
        case 'birthday':
          navigation.navigate('MainTabs', { screen: 'Chats' });
          break;
        default:
          Alert.alert(item.title, item.body);
          break;
      }
    },
    [markNotificationRead, navigation],
  );

  const onClearAll = () => {
    if (!notifications.length) return;
    Alert.alert('Clear all', 'Remove all notifications?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: clearAllNotifications,
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Ionicons name="arrow-back" size={24} color={colors.white} />
          </TouchableOpacity>
          <Text style={styles.title}>Notifications</Text>
          <TouchableOpacity
            onPress={onClearAll}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            disabled={!notifications.length}
          >
            <Text
              style={[
                styles.clear,
                !notifications.length && styles.clearDisabled,
              ]}
            >
              Clear all
            </Text>
          </TouchableOpacity>
        </View>
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <Text style={styles.empty}>No notifications yet.</Text>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              activeOpacity={0.75}
              style={[styles.card, !item.read && styles.unread]}
              onPress={() => openNotification(item)}
              onLongPress={() =>
                Alert.alert('Remove', 'Delete this notification?', [
                  { text: 'Cancel', style: 'cancel' },
                  {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => removeNotification(item.id),
                  },
                ])
              }
            >
              <View style={styles.iconWrap}>
                <Ionicons name={item.icon} size={20} color={colors.gold} />
              </View>
              <View style={styles.content}>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.cardBody}>{item.body}</Text>
                <Text style={styles.time}>{item.time}</Text>
              </View>
              {!item.read && <View style={styles.dot} />}
            </TouchableOpacity>
          )}
        />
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
    zIndex: 2,
  },
  title: {
    fontFamily: 'PlayfairDisplay_600SemiBold',
    fontSize: 18,
    color: colors.white,
  },
  clear: { color: colors.gold, fontSize: 13, fontWeight: '700' },
  clearDisabled: { opacity: 0.35 },
  list: { padding: 16, paddingBottom: 40 },
  empty: {
    color: colors.whiteDim,
    textAlign: 'center',
    marginTop: 60,
    fontSize: 14,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: colors.maroonCard,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  unread: {
    borderColor: colors.border,
    backgroundColor: 'rgba(212,175,55,0.08)',
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(212,175,55,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { flex: 1 },
  cardTitle: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 14,
  },
  cardBody: {
    color: colors.whiteMuted,
    fontSize: 12,
    marginTop: 4,
    lineHeight: 18,
  },
  time: {
    color: colors.whiteDim,
    fontSize: 10,
    marginTop: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.gold,
    marginTop: 4,
  },
});
