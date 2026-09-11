import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';
import { StoryItem } from '../types';

type Props = {
  stories: StoryItem[];
  onPress?: (story: StoryItem) => void;
};

const TYPE_LABEL: Record<StoryItem['type'], string> = {
  married: 'Married',
  verified: 'Verified',
  daily: 'Update',
  wedding: 'Wedding',
};

export function StoriesRail({ stories, onPress }: Props) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {stories.map((story) => (
        <Pressable key={story.id} style={styles.item} onPress={() => onPress?.(story)}>
          <LinearGradient
            colors={
              story.viewed
                ? ['rgba(255,255,255,0.25)', 'rgba(255,255,255,0.1)']
                : ['#F0D060', '#E85D75', '#D4AF37']
            }
            style={styles.ring}
          >
            <View style={styles.inner}>
              <Image source={story.image} style={styles.img} contentFit="cover" />
            </View>
          </LinearGradient>
          <Text style={styles.name} numberOfLines={1}>
            {story.name}
          </Text>
          <Text style={styles.type}>{TYPE_LABEL[story.type]}</Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: 12, paddingVertical: 4 },
  item: { width: 72, alignItems: 'center' },
  ring: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 2.5,
  },
  inner: {
    width: '100%',
    height: '100%',
    borderRadius: 32,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: colors.maroonDark,
    backgroundColor: colors.maroonCard,
  },
  img: {
    width: '100%',
    height: '100%',
    borderRadius: 30,
  },
  name: {
    color: colors.white,
    fontSize: 10,
    marginTop: 6,
    fontWeight: '600',
    textAlign: 'center',
  },
  type: {
    color: colors.goldLight,
    fontSize: 8,
    marginTop: 1,
  },
});
