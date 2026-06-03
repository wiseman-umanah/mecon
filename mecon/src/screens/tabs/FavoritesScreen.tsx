import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CardView } from '../../components/CardView';
import { Avatar } from '../../components/Avatar';
import { MechSheet } from '../../components/sheets/MechSheet';
import { C } from '../../constants/colors';
import { MECHANICS, CAT_MAP } from '../../constants/data';
import type { Mechanic } from '../../constants/data';

const LAST_JOB: Record<string, string> = {
  m1: 'Battery · 28 Apr',
  m2: 'Flat tyre · 12 May',
  m3: 'Engine · 03 Apr',
};

export function FavoritesScreen() {
  const router = useRouter();
  const favs = MECHANICS.filter(m => m.verified);
  const [selectedMech, setSelectedMech] = useState<Mechanic | null>(null);

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.topbar}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={22} color={C.ink} />
        </Pressable>
        <Text style={styles.h1}>Saved Mechanics</Text>
      </View>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.sub}>Mechanics you've worked with before. Rebook in one tap.</Text>
        <View style={{ gap: 12 }}>
          {favs.map(m => (
            <CardView key={m.id} style={styles.card}>
              <View style={styles.mechHeader}>
                <Avatar letter={m.name[0]} color={m.color} size={54} radius={15} />
                <View style={{ flex: 1 }}>
                  <View style={styles.nameRow}>
                    <Text style={styles.name}>{m.name}</Text>
                    <Ionicons name="shield-checkmark" size={16} color={C.primary} />
                  </View>
                  <Text style={styles.shop}>{m.shop}</Text>
                  <View style={styles.rating}>
                    <Ionicons name="star" size={13} color={C.amber} />
                    <Text style={styles.ratingVal}>{m.rating.toFixed(1)}</Text>
                    <Text style={styles.ratingMeta}>· {m.jobs} jobs</Text>
                  </View>
                </View>
              </View>

              {/* category pills */}
              <View style={styles.cats}>
                {m.cats.map(c => (
                  <View key={c} style={styles.cat}>
                    <Text style={styles.catText}>{CAT_MAP[c]?.label}</Text>
                  </View>
                ))}
              </View>

              <View style={styles.divider} />
              <View style={styles.footer}>
                <Text style={styles.lastJob}>Last: {LAST_JOB[m.id] ?? '—'}</Text>
                <Pressable style={styles.rebookBtn} onPress={() => setSelectedMech(m)}>
                  <Ionicons name="construct-outline" size={17} color="#fff" />
                  <Text style={styles.rebookText}>Rebook</Text>
                </Pressable>
              </View>
            </CardView>
          ))}
        </View>
      </ScrollView>

      <MechSheet
        mechanic={selectedMech}
        onClose={() => setSelectedMech(null)}
        onRequest={m => {
          setSelectedMech(null);
          router.push({ pathname: '/(app)/flow/request', params: { category: m.cats[0], mechId: m.id } });
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  topbar:  { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, paddingBottom: 8 },
  backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
  h1:      { flex: 1, fontSize: 22, fontWeight: '700', color: C.ink },
  scroll: { padding: 16, paddingTop: 0, paddingBottom: 32 },
  sub: { fontSize: 15, color: C.inkSoft, lineHeight: 22, marginBottom: 16 },
  card: {},
  mechHeader: { flexDirection: 'row', gap: 14 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { fontSize: 16, fontWeight: '700', color: C.ink },
  shop: { fontSize: 12.5, color: C.inkFaint, marginTop: 2 },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 },
  ratingVal: { fontSize: 13, fontWeight: '700', color: C.ink },
  ratingMeta: { fontSize: 12.5, color: C.inkFaint },
  cats: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  cat: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 100, backgroundColor: C.surface2 },
  catText: { fontSize: 12.5, fontWeight: '600', color: C.inkSoft },
  divider: { height: 1.5, backgroundColor: C.lineSoft, marginVertical: 12 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  lastJob: { fontSize: 12.5, color: C.inkFaint },
  rebookBtn: { flexDirection: 'row', alignItems: 'center', gap: 7, height: 44, paddingHorizontal: 20, borderRadius: 12, backgroundColor: C.accent },
  rebookText: { fontSize: 14.5, fontWeight: '700', color: '#fff' },
});
