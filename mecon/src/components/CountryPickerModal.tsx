import React, { useState, useMemo } from 'react';
import {
  View, Text, Pressable, FlatList, TextInput,
  StyleSheet, Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { all } from 'country-codes-list';
import { C } from '../constants/colors';

export type Country = {
  countryCode: string;
  countryNameEn: string;
  countryCallingCode: string;
  flag: string;
};

// Build deduplicated country list (the dataset has a duplicate IO entry)
const ALL_COUNTRIES: Country[] = Object.values(
  (all() as any[]).reduce<Record<string, Country>>((acc, c: any) => {
    if (!acc[c.countryCode]) {
      acc[c.countryCode] = {
        countryCode: c.countryCode,
        countryNameEn: c.countryNameEn,
        countryCallingCode: c.countryCallingCode,
        flag: c.flag,
      };
    }
    return acc;
  }, {})
).sort((a, b) => a.countryNameEn.localeCompare(b.countryNameEn));

export const NIGERIA: Country = ALL_COUNTRIES.find(c => c.countryCode === 'NG')!;

type Props = {
  visible: boolean;
  selected: Country;
  onSelect: (country: Country) => void;
  onClose: () => void;
};

export function CountryPickerModal({ visible, selected, onSelect, onClose }: Props) {
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return ALL_COUNTRIES;
    return ALL_COUNTRIES.filter(c =>
      c.countryNameEn.toLowerCase().includes(q) ||
      c.countryCallingCode.includes(q) ||
      c.countryCode.toLowerCase().includes(q)
    );
  }, [search]);

  const handleSelect = (country: Country) => {
    onSelect(country);
    setSearch('');
    onClose();
  };

  const handleClose = () => {
    setSearch('');
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Select country</Text>
          <Pressable style={styles.closeBtn} onPress={handleClose}>
            <Ionicons name="close" size={22} color={C.ink} />
          </Pressable>
        </View>

        {/* Search */}
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color={C.inkFaint} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search country or code"
            placeholderTextColor={C.inkFaint}
            style={styles.searchInput}
            autoCorrect={false}
            clearButtonMode="while-editing"
          />
        </View>

        {/* List */}
        <FlatList
          data={filtered}
          keyExtractor={item => item.countryCode}
          keyboardShouldPersistTaps="handled"
          getItemLayout={(_, index) => ({ length: 58, offset: 58 * index, index })}
          renderItem={({ item }) => {
            const isSelected = item.countryCode === selected.countryCode;
            return (
              <Pressable
                style={[styles.row, isSelected && styles.rowSelected]}
                onPress={() => handleSelect(item)}
              >
                <Text style={styles.flag}>{item.flag}</Text>
                <Text style={styles.name} numberOfLines={1}>{item.countryNameEn}</Text>
                <Text style={styles.code}>+{item.countryCallingCode}</Text>
                {isSelected && (
                  <Ionicons name="checkmark" size={18} color={C.primary} style={{ marginLeft: 4 }} />
                )}
              </Pressable>
            );
          }}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root:        { flex: 1, backgroundColor: '#fff' },
  header:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 16 },
  title:       { fontSize: 18, fontWeight: '700', color: C.ink },
  closeBtn:    { width: 36, height: 36, borderRadius: 18, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
  searchBox:   { flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: 16, marginBottom: 8, height: 46, backgroundColor: C.surface2, borderRadius: 12, paddingHorizontal: 14 },
  searchInput: { flex: 1, fontSize: 15, color: C.ink },
  row:         { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, height: 58, gap: 12 },
  rowSelected: { backgroundColor: C.primaryTint },
  flag:        { fontSize: 24, width: 32, textAlign: 'center' },
  name:        { flex: 1, fontSize: 15, color: C.ink },
  code:        { fontSize: 15, fontWeight: '600', color: C.inkSoft, fontVariant: ['tabular-nums'] },
  separator:   { height: 1, backgroundColor: C.lineSoft, marginLeft: 66 },
});
