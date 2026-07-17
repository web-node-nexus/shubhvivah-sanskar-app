import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MatchListItem } from '../components/MatchListItem';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';

type Props = NativeStackScreenProps<RootStackParamList, 'Shortlisted' | 'Visitors'>;

export function ShortlistedScreen({ navigation }: Props) {
  const { getFilteredMatches, isShortlisted, toggleShortlist } = useApp();
  const list = getFilteredMatches('shortlisted');

  return (
    <ListScreen
      title="Shortlisted"
      data={list}
      empty="No shortlisted profiles yet. Tap the heart icon on matches!"
      navigation={navigation}
      isShortlisted={isShortlisted}
      toggleShortlist={toggleShortlist}
    />
  );
}

export function VisitorsScreen({ navigation }: Props) {
  const { profiles, visitors, isShortlisted, toggleShortlist } = useApp();
  const list = profiles.filter((p) => visitors.includes(p.id));

  return (
    <ListScreen
      title="Profile Visitors"
      data={list}
      empty="No visitors yet. Complete your profile to attract more views!"
      navigation={navigation}
      isShortlisted={isShortlisted}
      toggleShortlist={toggleShortlist}
    />
  );
}

function ListScreen({
  title,
  data,
  empty,
  navigation,
  isShortlisted,
  toggleShortlist,
}: {
  title: string;
  data: ReturnType<typeof useApp>['profiles'];
  empty: string;
  navigation: Props['navigation'];
  isShortlisted: (id: string) => boolean;
  toggleShortlist: (id: string) => void;
}) {
  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Pressable onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={colors.white} />
          </Pressable>
          <Text style={styles.title}>{title}</Text>
          <View style={{ width: 24 }} />
        </View>
        <FlatList
          data={data}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={styles.empty}>{empty}</Text>}
          renderItem={({ item }) => (
            <MatchListItem
              profile={item}
              shortlisted={isShortlisted(item.id)}
              onPress={() =>
                navigation.navigate('ProfileDetail', { profileId: item.id })
              }
              onShortlist={() => toggleShortlist(item.id)}
              onMessage={() =>
                navigation.navigate('ChatConversation', { profileId: item.id })
              }
            />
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
  },
  title: {
    fontFamily: 'PlayfairDisplay_600SemiBold',
    fontSize: 18,
    color: colors.white,
  },
  list: { padding: 16, paddingBottom: 40 },
  empty: {
    color: colors.whiteDim,
    textAlign: 'center',
    marginTop: 60,
    fontSize: 14,
    lineHeight: 22,
  },
});
