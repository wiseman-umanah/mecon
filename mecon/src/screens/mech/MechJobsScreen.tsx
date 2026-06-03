import React, { useState, useCallback } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CardView } from '../../components/CardView';
import { Avatar } from '../../components/Avatar';
import { C } from '../../constants/colors';
import { MECH_HISTORY, ME, naira } from '../../constants/mechanic-data';
import { CAT_MAP } from '../../constants/data';
import { useMechJob } from '../../context/MechJobContext';

const ACCENT = '#e0611c';

export function MechJobsScreen() {
  const router = useRouter();
  const { activeRequest } = useMechJob();
  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.topbar}>
        <Text style={styles.h1}>Jobs</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.primary} colors={[C.primary]} />
        }
      >
        {/* active job */}
        {activeRequest ? (
          <>
            <Text style={styles.eyebrow}>Active job</Text>
            <Pressable style={styles.activeCard} onPress={() => router.push('/(mech)/flow/navigate')}>
              <View style={styles.activeHeader}>
                <View style={styles.activeDot} />
                <Text style={styles.activeHeaderText}>In progress</Text>
                <View style={{ flex: 1 }} />
                <Ionicons name="chevron-forward" size={18} color="#fff" />
              </View>
              <View style={styles.activeBody}>
                <Avatar letter={activeRequest.customer[0]} color={activeRequest.customerColor} size={44} radius={12} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.activeName}>{activeRequest.customer}</Text>
                  <Text style={styles.activeMeta}>
                    {CAT_MAP[activeRequest.issue]?.label} · {activeRequest.vehicle.plate}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.activePayout}>{naira(activeRequest.payout)}</Text>
                  <Text style={styles.activePayoutLabel}>payout</Text>
                </View>
              </View>
            </Pressable>
          </>
        ) : (
          <CardView flat style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Ionicons name="construct-outline" size={28} color={C.primary} />
            </View>
            <Text style={styles.emptyTitle}>No active job</Text>
            <Text style={styles.emptySub}>Go online from the dashboard to start receiving requests.</Text>
            <Pressable style={styles.goOnlineBtn} onPress={() => router.navigate('/(mech)/(tabs)/')}>
              <Text style={styles.goOnlineBtnText}>Go to dashboard</Text>
            </Pressable>
          </CardView>
        )}

        {/* completed jobs */}
        <View style={styles.completedHeader}>
          <Text style={styles.eyebrow}>Completed</Text>
          <Text style={styles.completedCount}>{MECH_HISTORY.length} jobs</Text>
        </View>

        <View style={{ gap: 0 }}>
          {MECH_HISTORY.map((h, i) => {
            const cat = CAT_MAP[h.issue];
            return (
              <View key={h.id}>
                {i > 0 && <View style={styles.divider} />}
                <View style={styles.histRow}>
                  <View style={styles.histIcon}>
                    <Ionicons name={cat?.icon as any ?? 'construct-outline'} size={22} color={C.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={styles.histTop}>
                      <Text style={styles.histCat}>{cat?.label}</Text>
                      <Text style={styles.histPayout}>+{naira(h.payout)}</Text>
                    </View>
                    <View style={styles.histMeta}>
                      <Text style={styles.histMetaText}>{h.customer} · {h.date}</Text>
                      <View style={{ flex: 1 }} />
                      <Text style={styles.histStars}>{'★'.repeat(h.rated)}</Text>
                    </View>
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  topbar: { padding: 16, paddingBottom: 8 },
  h1: { fontSize: 22, fontWeight: '700', color: C.ink },
  scroll: { padding: 16, paddingTop: 8, paddingBottom: 32 },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1.5, textTransform: 'uppercase', color: C.inkFaint, marginBottom: 10 },
  activeCard: { borderRadius: 16, overflow: 'hidden', backgroundColor: C.surface, marginBottom: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8, elevation: 3 },
  activeHeader: { backgroundColor: ACCENT, flexDirection: 'row', alignItems: 'center', gap: 9, padding: 12, paddingHorizontal: 16 },
  activeDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#fff' },
  activeHeaderText: { fontSize: 14, fontWeight: '700', color: '#fff' },
  activeBody: { flexDirection: 'row', alignItems: 'center', gap: 13, padding: 16 },
  activeName: { fontSize: 15, fontWeight: '700', color: C.ink },
  activeMeta: { fontSize: 12.5, color: C.inkFaint, marginTop: 2 },
  activePayout: { fontSize: 16, fontWeight: '800', color: C.primary, fontVariant: ['tabular-nums'] },
  activePayoutLabel: { fontSize: 11, color: C.inkFaint, marginTop: 1 },
  emptyCard: { alignItems: 'center', padding: 30, marginBottom: 8 },
  emptyIcon: { width: 56, height: 56, borderRadius: 16, backgroundColor: C.primaryTint, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: C.ink },
  emptySub: { fontSize: 14, color: C.inkSoft, textAlign: 'center', marginTop: 6, lineHeight: 20 },
  goOnlineBtn: { marginTop: 14, paddingHorizontal: 22, paddingVertical: 11, backgroundColor: C.primary, borderRadius: 12 },
  goOnlineBtnText: { fontSize: 14.5, fontWeight: '700', color: '#fff' },
  completedHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 24, marginBottom: 10 },
  completedCount: { fontSize: 13, fontWeight: '700', color: C.inkSoft },
  divider: { height: 1, backgroundColor: C.lineSoft },
  histRow: { flexDirection: 'row', alignItems: 'center', gap: 13, paddingVertical: 14, backgroundColor: C.surface, paddingHorizontal: 14, borderRadius: 0 },
  histIcon: { width: 44, height: 44, borderRadius: 12, backgroundColor: C.primaryTint, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  histTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  histCat: { fontSize: 15, fontWeight: '700', color: C.ink },
  histPayout: { fontSize: 15, fontWeight: '700', color: C.primary, fontVariant: ['tabular-nums'] },
  histMeta: { flexDirection: 'row', alignItems: 'center', marginTop: 3 },
  histMetaText: { fontSize: 12.5, color: C.inkFaint },
  histStars: { fontSize: 12, color: C.amber },
});
