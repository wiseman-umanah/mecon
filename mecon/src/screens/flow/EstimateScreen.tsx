import React from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CardView } from '../../components/CardView';
import { Avatar } from '../../components/Avatar';
import { C } from '../../constants/colors';
import { MECH_MAP, ESTIMATE_ITEMS, SERVICE_FEE, naira } from '../../constants/data';
import { useJob } from '../../context/JobContext';

export function EstimateScreen() {
  const router = useRouter();
  const { state, setStatus } = useJob();
  const job = state.activeJob;
  const m = job ? MECH_MAP[job.mech] : null;

  const subtotal = ESTIMATE_ITEMS.reduce((s, i) => s + i.amount, 0);
  const total = subtotal + SERVICE_FEE;

  const handleAccept = () => {
    setStatus(4);
    router.push('/(app)/flow/payment');
  };

  const handleReject = () => {
    router.back();
  };

  if (!job || !m) return null;

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.topbar}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={22} color={C.ink} />
        </Pressable>
        <Text style={styles.h1}>Repair estimate</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* mechanic row */}
        <View style={styles.mechRow}>
          <Avatar letter={m.name[0]} color={m.color} size={48} radius={13} />
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={styles.mechName}>{m.name}</Text>
              {m.verified && <Ionicons name="shield-checkmark" size={14} color={C.primary} />}
            </View>
            <Text style={styles.mechShop}>{m.shop}</Text>
          </View>
          <View style={styles.awaitingPill}>
            <Text style={styles.awaitingText}>Awaiting your approval</Text>
          </View>
        </View>

        {/* diagnosis */}
        <CardView style={{ marginTop: 14 }}>
          <Text style={styles.eyebrow}>Diagnosis</Text>
          <Text style={styles.diagText}>
            Battery fully drained and unable to hold charge — alternator is fine. Recommend replacement with a new 70Ah battery and terminal cleaning.
          </Text>
        </CardView>

        {/* itemised quote */}
        <CardView style={{ marginTop: 12 }}>
          <Text style={styles.eyebrow}>Itemised quote</Text>
          <View style={{ gap: 12, marginTop: 4 }}>
            {ESTIMATE_ITEMS.map((it, i) => (
              <View key={i} style={styles.lineRow}>
                <Text style={styles.lineLabel}>{it.label}</Text>
                <Text style={styles.lineAmount}>{naira(it.amount)}</Text>
              </View>
            ))}
          </View>
          <View style={styles.dashedDiv} />
          <View style={styles.lineRow}>
            <Text style={styles.subtotalLabel}>Subtotal</Text>
            <Text style={styles.subtotalAmount}>{naira(subtotal)}</Text>
          </View>
          <View style={[styles.lineRow, { marginTop: 8 }]}>
            <Text style={styles.subtotalLabel}>Mecon service fee</Text>
            <Text style={styles.subtotalAmount}>{naira(SERVICE_FEE)}</Text>
          </View>
          <View style={styles.dashedDiv} />
          <View style={styles.lineRow}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalAmount}>{naira(total)}</Text>
          </View>
        </CardView>

        {/* trust note */}
        <View style={styles.trustRow}>
          <Ionicons name="shield-checkmark" size={20} color={C.primary} style={{ flexShrink: 0 }} />
          <Text style={styles.trustText}>
            Mecon holds your payment until the job is marked complete. Full refund protection if work isn't done.
          </Text>
        </View>
      </ScrollView>

      {/* footer */}
      <View style={styles.footer}>
        <Pressable style={styles.acceptBtn} onPress={handleAccept}>
          <Ionicons name="checkmark" size={20} color="#fff" />
          <Text style={styles.acceptBtnText}>Accept · pay {naira(total)}</Text>
        </Pressable>
        <Pressable style={styles.rejectBtn} onPress={handleReject}>
          <Text style={styles.rejectBtnText}>Decline estimate</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  topbar: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, paddingBottom: 8 },
  backBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
  h1: { fontSize: 20, fontWeight: '700', color: C.ink },
  scroll: { padding: 16, paddingTop: 8, paddingBottom: 24 },
  mechRow: { flexDirection: 'row', alignItems: 'center', gap: 13 },
  mechName: { fontSize: 16, fontWeight: '700', color: C.ink },
  mechShop: { fontSize: 12.5, color: C.inkFaint, marginTop: 2 },
  awaitingPill: { backgroundColor: C.amberBg, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 100 },
  awaitingText: { fontSize: 12, fontWeight: '700', color: C.amber },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1.5, textTransform: 'uppercase', color: C.inkFaint, marginBottom: 8 },
  diagText: { fontSize: 14.5, color: C.ink, lineHeight: 21 },
  lineRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  lineLabel: { fontSize: 14.5, color: C.ink },
  lineAmount: { fontSize: 14.5, fontWeight: '700', color: C.ink, fontVariant: ['tabular-nums'] },
  dashedDiv: { height: 1.5, borderWidth: 1, borderColor: C.line, borderStyle: 'dashed', marginVertical: 12 },
  subtotalLabel: { fontSize: 14, color: C.inkSoft },
  subtotalAmount: { fontSize: 14, fontWeight: '700', color: C.ink, fontVariant: ['tabular-nums'] },
  totalLabel: { fontSize: 15, fontWeight: '700', color: C.ink },
  totalAmount: { fontSize: 22, fontWeight: '800', color: C.primary, fontVariant: ['tabular-nums'] },
  trustRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginTop: 14, paddingHorizontal: 4 },
  trustText: { fontSize: 13, color: C.inkSoft, lineHeight: 19, flex: 1 },
  footer: { padding: 16, borderTopWidth: 1.5, borderTopColor: C.line, backgroundColor: C.surface, gap: 10 },
  acceptBtn: { height: 58, borderRadius: 16, backgroundColor: C.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  acceptBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
  rejectBtn: { height: 48, borderRadius: 16, borderWidth: 1.5, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  rejectBtnText: { fontSize: 15, fontWeight: '700', color: C.accent },
});
