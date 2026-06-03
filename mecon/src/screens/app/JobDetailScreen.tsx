import React from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CardView } from '../../components/CardView';
import { Avatar } from '../../components/Avatar';
import { C } from '../../constants/colors';
import { HISTORY, MECH_MAP, CAT_MAP, VEHICLES, naira } from '../../constants/data';

const SERVICE_FEE = 500;

export function JobDetailScreen() {
  const router = useRouter();
  const { id: historyId } = useLocalSearchParams<{ id: string }>();
  const h = HISTORY.find(x => x.id === historyId);
  if (!h) return null;

  const m = MECH_MAP[h.mech];
  const cat = CAT_MAP[h.issue];
  const cancelled = h.status === 'cancelled';

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.topbar}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={22} color={C.ink} />
        </Pressable>
        <Text style={styles.h1}>Request detail</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* status banner */}
        <View style={[styles.banner, cancelled ? styles.bannerCancelled : styles.bannerDone]}>
          <Ionicons
            name={cancelled ? 'close-circle' : 'checkmark-circle'}
            size={22}
            color={cancelled ? '#c0392b' : '#27ae60'}
          />
          <View>
            <Text style={[styles.bannerTitle, { color: cancelled ? '#c0392b' : '#27ae60' }]}>
              {cancelled ? 'Cancelled' : 'Completed'}
            </Text>
            <Text style={styles.bannerDate}>{h.date}</Text>
          </View>
          <View style={{ flex: 1 }} />
          <Text style={styles.bannerRef}>MEC-{h.id.toUpperCase()}4K</Text>
        </View>

        {/* mechanic */}
        {m && (
          <CardView style={styles.mechCard}>
            <Avatar letter={m.name[0]} color={m.color} size={50} radius={14} />
            <View style={{ flex: 1 }}>
              <Text style={styles.mechName}>{m.name}</Text>
              <Text style={styles.mechShop}>{m.shop}</Text>
              {m.verified && (
                <View style={styles.verifiedRow}>
                  <Ionicons name="shield-checkmark" size={12} color={C.primary} />
                  <Text style={styles.verifiedText}>Verified partner</Text>
                </View>
              )}
            </View>
            <View style={styles.ratingPill}>
              <Ionicons name="star" size={13} color={C.amber} />
              <Text style={styles.ratingText}>{m.rating}</Text>
            </View>
          </CardView>
        )}

        {/* job info */}
        <CardView style={{ gap: 14 }}>
          <View style={styles.infoRow}>
            <View style={[styles.infoIcon, { backgroundColor: C.primaryTint }]}>
              <Ionicons name={cat?.icon as any ?? 'construct-outline'} size={22} color={C.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.infoLabel}>Service</Text>
              <Text style={styles.infoVal}>{cat?.label ?? h.issue}</Text>
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <View style={[styles.infoIcon, { backgroundColor: C.surface2 }]}>
              <Ionicons name="car-outline" size={22} color={C.inkSoft} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.infoLabel}>Vehicle</Text>
              <Text style={styles.infoVal}>
                {(() => {
                  const v = VEHICLES.find(x => x.isDefault);
                  return v ? `${v.make} ${v.model} · ${v.plate}` : '—';
                })()}
              </Text>
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <View style={[styles.infoIcon, { backgroundColor: C.surface2 }]}>
              <Ionicons name="location-outline" size={22} color={C.inkSoft} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.infoLabel}>Location</Text>
              <Text style={styles.infoVal}>Allen Avenue, Ikeja, Lagos</Text>
            </View>
          </View>
        </CardView>

        {/* receipt / breakdown */}
        {!cancelled && (
          <>
            <Text style={styles.eyebrow}>Payment receipt</Text>
            <CardView style={{ gap: 0 }}>
              <View style={styles.receiptRow}>
                <Text style={styles.receiptKey}>Service cost</Text>
                <Text style={styles.receiptVal}>{naira(h.amount - SERVICE_FEE)}</Text>
              </View>
              <View style={styles.receiptDivider} />
              <View style={styles.receiptRow}>
                <Text style={styles.receiptKey}>Service fee</Text>
                <Text style={styles.receiptVal}>{naira(SERVICE_FEE)}</Text>
              </View>
              <View style={styles.receiptDivider} />
              <View style={[styles.receiptRow, styles.receiptRowTotal]}>
                <Text style={styles.receiptKeyBold}>Total paid</Text>
                <Text style={styles.receiptValBold}>{naira(h.amount)}</Text>
              </View>
              <View style={styles.receiptDivider} />
              <View style={styles.receiptRow}>
                <Text style={styles.receiptKey}>Method</Text>
                <View style={styles.methodChip}>
                  <Ionicons name="card-outline" size={14} color={C.inkSoft} />
                  <Text style={styles.methodText}>Card · ••• 4471</Text>
                </View>
              </View>
            </CardView>
          </>
        )}

        {/* your rating */}
        {!cancelled && h.rated > 0 && (
          <>
            <Text style={styles.eyebrow}>Your rating</Text>
            <CardView style={styles.ratingCard}>
              <View style={styles.starsRow}>
                {[1, 2, 3, 4, 5].map(n => (
                  <Ionicons key={n} name="star" size={24} color={n <= h.rated ? C.amber : C.line} />
                ))}
              </View>
              <Text style={styles.ratingNote}>You rated this job {h.rated} out of 5 stars</Text>
            </CardView>
          </>
        )}

        {/* rebook */}
        {m && !cancelled && (
          <Pressable
            style={styles.rebookBtn}
            onPress={() => router.push({ pathname: '/(app)/flow/request', params: { mechId: m.id } })}
          >
            <Ionicons name="refresh-outline" size={20} color={C.primary} />
            <Text style={styles.rebookText}>Rebook {m.name.split(' ')[0]}</Text>
          </Pressable>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  topbar: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, paddingBottom: 8 },
  backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
  h1: { fontSize: 20, fontWeight: '700', color: C.ink },
  scroll: { padding: 16, paddingTop: 8, paddingBottom: 40, gap: 12 },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16 },
  bannerDone: { backgroundColor: '#eafaf1' },
  bannerCancelled: { backgroundColor: '#fdecea' },
  bannerTitle: { fontSize: 15, fontWeight: '700' },
  bannerDate: { fontSize: 12.5, color: C.inkFaint, marginTop: 1 },
  bannerRef: { fontSize: 12, color: C.inkFaint, fontVariant: ['tabular-nums'] },
  mechCard: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  mechName: { fontSize: 16, fontWeight: '700', color: C.ink },
  mechShop: { fontSize: 12.5, color: C.inkFaint, marginTop: 2 },
  verifiedRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 5 },
  verifiedText: { fontSize: 12, fontWeight: '700', color: C.primary },
  ratingPill: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: C.amberBg, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 100 },
  ratingText: { fontSize: 13, fontWeight: '700', color: C.amber },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  infoIcon: { width: 44, height: 44, borderRadius: 13, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  infoLabel: { fontSize: 12, color: C.inkFaint, marginBottom: 2 },
  infoVal: { fontSize: 14.5, fontWeight: '600', color: C.ink },
  divider: { height: 1, backgroundColor: C.lineSoft },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1.5, textTransform: 'uppercase', color: C.inkFaint },
  receiptRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 13, paddingHorizontal: 16 },
  receiptRowTotal: { backgroundColor: C.surface2 },
  receiptDivider: { height: 1, backgroundColor: C.lineSoft },
  receiptKey: { fontSize: 14, color: C.inkSoft },
  receiptVal: { fontSize: 14, fontWeight: '700', color: C.ink, fontVariant: ['tabular-nums'] },
  receiptKeyBold: { fontSize: 15, fontWeight: '700', color: C.ink },
  receiptValBold: { fontSize: 16, fontWeight: '800', color: C.primary, fontVariant: ['tabular-nums'] },
  methodChip: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  methodText: { fontSize: 13.5, color: C.inkSoft, fontVariant: ['tabular-nums'] },
  ratingCard: { alignItems: 'center', gap: 10 },
  starsRow: { flexDirection: 'row', gap: 6 },
  ratingNote: { fontSize: 13, color: C.inkFaint },
  rebookBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, height: 56, borderRadius: 16, borderWidth: 1.5, borderColor: C.primary, backgroundColor: C.primaryTint },
  rebookText: { fontSize: 15, fontWeight: '700', color: C.primary },
});
