import React, { useState, useCallback } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CardView } from '../../components/CardView';
import { MechRow } from '../../components/MechRow';
import { Avatar } from '../../components/Avatar';
import { SkeletonHistoryRow } from '../../components/Skeleton';
import { useJob } from '../../context/JobContext';
import { C } from '../../constants/colors';
import { MECHANICS, MECH_MAP, VEHICLES, CAT_MAP, HISTORY, STAGES, STAGE_SUB, naira } from '../../constants/data';

export function RequestsScreen() {
  const router = useRouter();
  const { state } = useJob();
  const job = state.activeJob;
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1200);
  }, []);

  const openTracking = () => router.push('/(app)/flow/tracking');

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.topbar}>
        <Text style={styles.h1}>Requests</Text>
      </View>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={C.primary} colors={[C.primary]} />
        }
      >

        {/* active job */}
        {job ? (
          <>
            <Text style={styles.eyebrow}>Active job</Text>
            <CardView style={styles.activeCard} padding={0}>
              {/* header bar */}
              <View style={[styles.activeHeader, { backgroundColor: C.primary }]}>
                <View style={styles.activeHeaderLeft}>
                  <Ionicons name={(CAT_MAP[job.issue]?.icon as any) ?? 'construct-outline'} size={20} color="#f2efe3" />
                  <View>
                    <Text style={styles.activeTitle}>{CAT_MAP[job.issue]?.label}</Text>
                    {job.vehicle && (() => {
                      const v = VEHICLES.find(x => x.id === job.vehicle);
                      return v ? <Text style={styles.activeSub}>{v.make} {v.model} · {v.plate}</Text> : null;
                    })()}
                  </View>
                </View>
                <View style={styles.stagePill}>
                  <View style={[styles.stageDot, { backgroundColor: job.status >= 2 && job.status <= 3 ? C.accent : '#9fd99f' }]} />
                  <Text style={styles.stagePillText}>{STAGES[job.status]}</Text>
                </View>
              </View>

              <View style={{ padding: 16 }}>
                <MechRow
                  mechanic={MECH_MAP[job.mech]}
                  onPress={openTracking}
                  right={
                    job.status < 5 ? (
                      <View style={{ alignItems: 'flex-end' }}>
                        <Text style={[styles.etaNum, { color: C.accent }]}>{job.eta}</Text>
                        <Text style={styles.etaLabel}>min ETA</Text>
                      </View>
                    ) : (
                      <View style={styles.donePill}>
                        <Ionicons name="checkmark" size={13} color={C.primary} />
                        <Text style={styles.donePillText}>Done</Text>
                      </View>
                    )
                  }
                />

                {/* progress bar */}
                <View style={styles.progressRow}>
                  {STAGES.map((_, i) => (
                    <View key={i} style={[styles.progressSeg, {
                      backgroundColor: i <= job.status
                        ? (job.status >= 2 && job.status <= 3 ? C.accent : C.primary)
                        : C.line,
                    }]} />
                  ))}
                </View>
                <Text style={styles.stageSub}>{STAGE_SUB[job.status]}</Text>

                <View style={styles.trackRow}>
                  <Pressable style={styles.trackBtn} onPress={openTracking}>
                    <Ionicons name="navigate-outline" size={18} color="#fff" />
                    <Text style={styles.trackBtnText}>Track live</Text>
                  </Pressable>
                  <Pressable style={styles.chatBtn} onPress={openTracking}>
                    <Ionicons name="chatbubble-outline" size={20} color={C.ink} />
                  </Pressable>
                </View>
              </View>
            </CardView>
          </>
        ) : (
          <CardView flat style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Ionicons name="construct-outline" size={28} color={C.primary} />
            </View>
            <Text style={styles.emptyTitle}>No active request</Text>
            <Text style={styles.emptySub}>When you request a mechanic, you'll track them here.</Text>
            <Pressable style={styles.requestBtn} onPress={() => router.navigate('/(app)/(tabs)/')}>
              <Text style={styles.requestBtnText}>Request a mechanic</Text>
            </Pressable>
          </CardView>
        )}

        {/* past requests */}
        <Text style={[styles.eyebrow, { marginTop: 24 }]}>Past requests</Text>
        <View style={{ gap: 10 }}>
          {refreshing
            ? [1, 2, 3].map(n => <SkeletonHistoryRow key={n} />)
            : HISTORY.map(h => {
            const m = MECH_MAP[h.mech];
            const cat = CAT_MAP[h.issue];
            const cancelled = h.status === 'cancelled';
            return (
              <Pressable key={h.id} style={styles.histRow} onPress={() => router.push(`/(app)/job/${h.id}`)}>
                <View style={[styles.histIcon, { backgroundColor: cancelled ? C.surface2 : C.primaryTint }]}>
                  <Ionicons name={(cat?.icon as any) ?? 'construct-outline'} size={22} color={cancelled ? C.inkFaint : C.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.histTop}>
                    <Text style={styles.histCat}>{cat?.label}</Text>
                    <Text style={[styles.histAmt, cancelled && { color: C.inkFaint }]}>
                      {cancelled ? '—' : naira(h.amount)}
                    </Text>
                  </View>
                  <Text style={styles.histMeta}>{m?.name} · {h.date}</Text>
                  <View style={[styles.histPill, { backgroundColor: cancelled ? C.surface2 : C.primaryTint }]}>
                    {!cancelled && <Ionicons name="checkmark" size={12} color={C.primary} />}
                    <Text style={[styles.histPillText, { color: cancelled ? C.inkFaint : C.primary }]}>
                      {cancelled ? 'Cancelled' : `Completed · ${'★'.repeat(h.rated)}`}
                    </Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={16} color={C.inkFaint} style={{ flexShrink: 0 }} />
              </Pressable>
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
  scroll: { padding: 16, paddingTop: 8, paddingBottom: 32, gap: 10 },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1.5, textTransform: 'uppercase', color: C.inkFaint, marginBottom: 10 },
  activeCard: { overflow: 'hidden' },
  activeHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 14 },
  activeHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  activeTitle: { fontSize: 15, fontWeight: '700', color: '#f2efe3' },
  activeSub: { fontSize: 12, color: 'rgba(242,239,227,0.8)', marginTop: 1 },
  stagePill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.16)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 100 },
  stageDot: { width: 7, height: 7, borderRadius: 4 },
  stagePillText: { fontSize: 12.5, fontWeight: '700', color: '#fff' },
  etaNum: { fontSize: 18, fontWeight: '800', fontVariant: ['tabular-nums'] },
  etaLabel: { fontSize: 11, color: C.inkFaint },
  donePill: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: C.primaryTint, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 100 },
  donePillText: { fontSize: 12.5, fontWeight: '700', color: C.primary },
  progressRow: { flexDirection: 'row', gap: 4, marginTop: 14, marginBottom: 10 },
  progressSeg: { flex: 1, height: 5, borderRadius: 3 },
  stageSub: { fontSize: 13.5, color: C.inkSoft, marginBottom: 14 },
  trackRow: { flexDirection: 'row', gap: 10 },
  trackBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 50, borderRadius: 14, backgroundColor: C.primary },
  trackBtnText: { fontSize: 15, fontWeight: '700', color: '#fff' },
  chatBtn: { width: 50, height: 50, borderRadius: 14, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
  emptyCard: { alignItems: 'center', padding: 32 },
  emptyIcon: { width: 58, height: 58, borderRadius: 18, backgroundColor: C.primaryTint, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: C.ink },
  emptySub: { fontSize: 14.5, color: C.inkSoft, textAlign: 'center', marginTop: 6, lineHeight: 21 },
  requestBtn: { marginTop: 16, paddingHorizontal: 24, paddingVertical: 12, backgroundColor: C.primary, borderRadius: 14 },
  requestBtnText: { fontSize: 15, fontWeight: '700', color: '#fff' },
  histRow: { flexDirection: 'row', gap: 14, padding: 15, backgroundColor: C.surface, borderRadius: 15 },
  histIcon: { width: 46, height: 46, borderRadius: 13, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  histTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  histCat: { fontSize: 15, fontWeight: '700', color: C.ink },
  histAmt: { fontSize: 14, fontWeight: '700', color: C.ink, fontVariant: ['tabular-nums'] },
  histMeta: { fontSize: 12, color: C.inkFaint, marginTop: 3 },
  histPill: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 100, marginTop: 7 },
  histPillText: { fontSize: 12.5, fontWeight: '700' },
});
