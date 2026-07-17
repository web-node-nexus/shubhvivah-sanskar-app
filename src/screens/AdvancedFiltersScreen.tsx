import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GradientButton } from '../components/GradientButton';
import { useApp } from '../context/AppContext';
import { defaultAdvancedFilters } from '../data/mockData';
import { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import { AdvancedFilters } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'AdvancedFilters'>;

export function AdvancedFiltersScreen({ navigation }: Props) {
  const { advancedFilters, setAdvancedFilters } = useApp();
  const [draft, setDraft] = useState<AdvancedFilters>({ ...advancedFilters });

  const set = <K extends keyof AdvancedFilters>(key: K, value: AdvancedFilters[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const apply = () => {
    setAdvancedFilters(draft);
    navigation.goBack();
  };

  const reset = () => {
    setDraft({ ...defaultAdvancedFilters });
    setAdvancedFilters({ ...defaultAdvancedFilters });
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Pressable onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={colors.white} />
          </Pressable>
          <Text style={styles.title}>Advanced Filters</Text>
          <Pressable onPress={reset}>
            <Text style={styles.reset}>Reset</Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.section}>Age Range</Text>
          <View style={styles.row}>
            <View style={styles.field}>
              <Text style={styles.label}>Min</Text>
              <TextInput
                style={styles.input}
                keyboardType="number-pad"
                value={String(draft.ageMin)}
                onChangeText={(t) => set('ageMin', Number(t) || 18)}
              />
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>Max</Text>
              <TextInput
                style={styles.input}
                keyboardType="number-pad"
                value={String(draft.ageMax)}
                onChangeText={(t) => set('ageMax', Number(t) || 40)}
              />
            </View>
          </View>

          {(
            [
              ['religion', 'Religion'],
              ['caste', 'Caste'],
              ['education', 'Education'],
              ['profession', 'Profession'],
              ['salary', 'Salary'],
              ['city', 'City'],
              ['state', 'State'],
              ['country', 'Country'],
              ['language', 'Language'],
              ['diet', 'Diet'],
              ['height', 'Height'],
            ] as const
          ).map(([key, label]) => (
            <View key={key} style={styles.fieldFull}>
              <Text style={styles.label}>{label}</Text>
              <TextInput
                style={styles.input}
                value={(draft[key] as string) || ''}
                onChangeText={(t) => set(key, t || undefined)}
                placeholder={`Any ${label.toLowerCase()}`}
                placeholderTextColor={colors.whiteDim}
              />
            </View>
          ))}

          <Text style={styles.section}>Preferences</Text>
          {(
            [
              ['manglik', 'Manglik'],
              ['divorcee', 'Divorcee'],
              ['nri', 'NRI'],
            ] as const
          ).map(([key, label]) => (
            <View key={key} style={styles.toggleRow}>
              <Text style={styles.toggleLabel}>{label} only</Text>
              <Switch
                value={draft[key] === true}
                onValueChange={(v) => set(key, v ? true : null)}
                trackColor={{ false: colors.maroonLight, true: colors.gold }}
                thumbColor={colors.white}
              />
            </View>
          ))}

          <View style={styles.toggleRow}>
            <Text style={styles.toggleLabel}>Nearby Matches (50 km)</Text>
            <Switch
              value={!!draft.nearbyOnly}
              onValueChange={(v) => set('nearbyOnly', v)}
              trackColor={{ false: colors.maroonLight, true: colors.gold }}
              thumbColor={colors.white}
            />
          </View>

          <GradientButton title="Apply Filters" onPress={apply} style={{ marginTop: 20 }} />
        </ScrollView>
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
  reset: { color: colors.gold, fontWeight: '700', fontSize: 13 },
  scroll: { padding: 16, paddingBottom: 40, gap: 10 },
  section: {
    color: colors.gold,
    fontWeight: '700',
    fontSize: 13,
    marginTop: 8,
    marginBottom: 4,
  },
  row: { flexDirection: 'row', gap: 12 },
  field: { flex: 1, gap: 6 },
  fieldFull: { gap: 6 },
  label: { color: colors.whiteDim, fontSize: 12 },
  input: {
    backgroundColor: colors.maroonCard,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.borderLight,
    color: colors.white,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.maroonCard,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.borderLight,
  },
  toggleLabel: { color: colors.white, fontSize: 14, fontWeight: '500' },
});
