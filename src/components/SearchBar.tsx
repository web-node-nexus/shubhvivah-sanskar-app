import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { colors } from '../theme/colors';

type Props = {
  value: string;
  onChangeText: (text: string) => void;
  onFilterPress?: () => void;
  placeholder?: string;
};

export function SearchBar({
  value,
  onChangeText,
  onFilterPress,
  placeholder = 'Search by Name, ID or Keyword',
}: Props) {
  return (
    <View style={styles.container}>
      <Ionicons name="search" size={18} color={colors.whiteDim} style={styles.icon} />
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.whiteDim}
        selectionColor={colors.gold}
      />
      {onFilterPress && (
        <Pressable onPress={onFilterPress} style={styles.filter}>
          <Ionicons name="options-outline" size={20} color={colors.gold} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.maroonCard,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.borderLight,
    paddingHorizontal: 14,
    paddingVertical: 4,
  },
  icon: {
    position: 'absolute',
    left: 14,
    zIndex: 1,
  },
  input: {
    flex: 1,
    color: colors.white,
    fontSize: 14,
    paddingVertical: 12,
    paddingLeft: 28,
    paddingRight: 8,
  },
  filter: {
    padding: 8,
    borderLeftWidth: 1,
    borderLeftColor: colors.borderLight,
    marginLeft: 4,
  },
});
