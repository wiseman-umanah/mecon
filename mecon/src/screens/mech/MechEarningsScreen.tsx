import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView, TextInput, StyleSheet, Modal, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CardView } from '../../components/CardView';
import { Avatar } from '../../components/Avatar';
import { C } from '../../constants/colors';
import { ME, WEEK, TXNS, naira } from '../../constants/mechanic-data';
import { useToast } from '../../context/ToastContext';
import { haptic } from '../../utils/haptics';
const ACCENT = '#e0611c';
const GREEN_DARK = '#132a13';
const GREEN_BAR = '#4caf50';

function WithdrawSheet({ wallet, onClose }: { wallet: number; onClose: () => void }) {
  const { showToast } = useToast();
  const [amt, setAmt] = useState(String(wallet));
  const [done, setDone] = useState(false);

  const numAmt = parseInt(amt.replace(/\D/g, '')) || 0;

  return (
    <Modal transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.scrim} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={e => e.stopPropagation()}>
          <View style={styles.grab} />

          {!done ? (
            <>
              <Text style={styles.sheetTitle}>Withdraw to bank</Text>
              <Text style={styles.sheetSub}>Instant transfer via Paystack · no fee</Text>
              <CardView inset style={styles.amtCard}>
                <Text style={styles.amtLabel}>AMOUNT</Text>
                <View style={styles.amtRow}>
                  <Text style={styles.amtSymbol}>₦</Text>
                  <TextInput
                    value={numAmt.toLocaleString('en-NG')}
                    onChangeText={v => setAmt(v.replace(/\D/g, '') || '0')}
                    keyboardType="numeric"
                    style={styles.amtInput}
                  />
                </View>
                <Text style={styles.amtAvail}>Available: {naira(wallet)}</Text>
              </CardView>
              <View style={styles.bankRow}>
                <View style={styles.bankIcon}>
                  <Ionicons name="card-outline" size={20} color={C.inkSoft} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.bankName}>GTBank</Text>
                  <Text style={styles.bankNum}>•••• 0142 · {ME.name}</Text>
                </View>
                <Ionicons name="checkmark" size={20} color={C.primary} />
              </View>
              <Pressable style={styles.withdrawBtn} onPress={() => { haptic.success(); setDone(true); }}>
                <Text style={styles.withdrawBtnText}>Withdraw {naira(numAmt)}</Text>
              </Pressable>
            </>
          ) : (
            <View style={styles.doneCard}>
              <View style={styles.doneCircle}>
                <Ionicons name="checkmark" size={40} color="#fff" />
              </View>
              <Text style={styles.doneTitle}>Transfer sent</Text>
              <Text style={styles.doneSub}>{naira(numAmt)} is on its way to your GTBank account.</Text>
              <Pressable style={styles.withdrawBtn} onPress={() => {
                showToast(`${naira(numAmt)} sent to your GTBank account`);
                onClose();
              }}>
                <Text style={styles.withdrawBtnText}>Done</Text>
              </Pressable>
            </View>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

export function MechEarningsScreen() {
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const max = Math.max(...WEEK.map(w => w.v), 1);
  const weekTotal = WEEK.reduce((s, w) => s + w.v, 0);

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.topbar}>
        <Text style={styles.h1}>Earnings</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* wallet card */}
        <View style={styles.walletCard}>
          <View style={styles.walletTop}>
            <View>
              <Text style={styles.walletLabel}>Available balance</Text>
              <Text style={styles.walletBalance}>{naira(ME.wallet)}</Text>
            </View>
            <View style={styles.walletIcon}>
              <Ionicons name="wallet-outline" size={24} color="#fff" />
            </View>
          </View>
          <View style={styles.walletBottom}>
            <View style={styles.pendingBox}>
              <Text style={styles.pendingLabel}>Pending</Text>
              <Text style={styles.pendingVal}>{naira(ME.pending)}</Text>
            </View>
            <Pressable style={styles.withdrawBtnSmall} onPress={() => setWithdrawOpen(true)}>
              <Ionicons name="arrow-down-outline" size={18} color="#fff" />
              <Text style={styles.withdrawBtnSmallText}>Withdraw</Text>
            </Pressable>
          </View>
        </View>

        {/* week chart */}
        <CardView style={{ marginTop: 14 }}>
          <View style={styles.chartHeader}>
            <Text style={styles.eyebrow}>This week</Text>
            <Text style={styles.weekTotal}>{naira(weekTotal)}</Text>
          </View>
          <View style={styles.chart}>
            {WEEK.map((w, i) => (
              <View key={i} style={styles.barCol}>
                <View style={styles.barTrack}>
                  <View style={[
                    styles.bar,
                    {
                      height: `${Math.max(4, (w.v / max) * 100)}%`,
                      backgroundColor: w.today ? ACCENT : w.v ? GREEN_BAR : C.line,
                    },
                  ]} />
                </View>
                <Text style={[styles.barLabel, w.today && { color: ACCENT }]}>{w.d}</Text>
              </View>
            ))}
          </View>
        </CardView>

        {/* transactions */}
        <Text style={[styles.eyebrow, { marginTop: 22, marginBottom: 10 }]}>Recent transactions</Text>
        <CardView padding={0}>
          {TXNS.map((t, i) => {
            const isPayout = t.kind === 'payout';
            return (
              <View key={t.id}>
                {i > 0 && <View style={styles.txnDivider} />}
                <View style={styles.txnRow}>
                  <View style={[styles.txnIcon, { backgroundColor: isPayout ? C.surface2 : C.primaryTint }]}>
                    <Ionicons
                      name={isPayout ? 'arrow-down-outline' : 'construct-outline'}
                      size={20}
                      color={isPayout ? C.inkSoft : C.primary}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.txnLabel}>{t.label}</Text>
                    <Text style={styles.txnDate}>{t.date}</Text>
                  </View>
                  <Text style={[styles.txnAmount, { color: t.amount < 0 ? C.inkSoft : C.primary }]}>
                    {t.amount < 0 ? '−' : '+'}{naira(Math.abs(t.amount))}
                  </Text>
                </View>
              </View>
            );
          })}
        </CardView>
      </ScrollView>

      {withdrawOpen && (
        <WithdrawSheet wallet={ME.wallet} onClose={() => setWithdrawOpen(false)} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  topbar: { padding: 16, paddingBottom: 8 },
  h1: { fontSize: 22, fontWeight: '700', color: C.ink },
  scroll: { padding: 16, paddingTop: 4, paddingBottom: 32 },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1.5, textTransform: 'uppercase', color: C.inkFaint },
  walletCard: { backgroundColor: C.primary, borderRadius: 20, padding: 20 },
  walletTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  walletLabel: { fontSize: 13, fontWeight: '600', color: 'rgba(242,239,227,0.8)' },
  walletBalance: { fontSize: 36, fontWeight: '800', color: '#f2efe3', marginTop: 2, fontVariant: ['tabular-nums'] },
  walletIcon: { width: 46, height: 46, borderRadius: 13, backgroundColor: 'rgba(255,255,255,0.14)', alignItems: 'center', justifyContent: 'center' },
  walletBottom: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14 },
  pendingBox: { flex: 1, backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 12, padding: 9, paddingHorizontal: 13 },
  pendingLabel: { fontSize: 11.5, color: 'rgba(255,255,255,0.8)' },
  pendingVal: { fontSize: 15, fontWeight: '700', color: '#fff', fontVariant: ['tabular-nums'], marginTop: 1 },
  withdrawBtnSmall: { flexDirection: 'row', alignItems: 'center', gap: 7, height: 48, paddingHorizontal: 18, borderRadius: 13, backgroundColor: ACCENT },
  withdrawBtnSmallText: { fontSize: 14.5, fontWeight: '700', color: '#fff' },
  chartHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  weekTotal: { fontSize: 16, fontWeight: '800', color: C.ink, fontVariant: ['tabular-nums'] },
  chart: { flexDirection: 'row', alignItems: 'flex-end', height: 120, marginTop: 14, gap: 6 },
  barCol: { flex: 1, alignItems: 'center', gap: 7, height: '100%', justifyContent: 'flex-end' },
  barTrack: { width: '100%', maxWidth: 26, flex: 1, justifyContent: 'flex-end' },
  bar: { width: '100%', borderRadius: 7 },
  barLabel: { fontSize: 11.5, fontWeight: '700', color: C.inkFaint },
  txnDivider: { height: 1, backgroundColor: C.lineSoft, marginHorizontal: 14 },
  txnRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  txnIcon: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  txnLabel: { fontSize: 14.5, fontWeight: '700', color: C.ink },
  txnDate: { fontSize: 12, color: C.inkFaint, marginTop: 1 },
  txnAmount: { fontSize: 15, fontWeight: '700', fontVariant: ['tabular-nums'] },
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: C.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, paddingBottom: 36 },
  grab: { width: 40, height: 4, borderRadius: 2, backgroundColor: C.line, alignSelf: 'center', marginBottom: 20 },
  sheetTitle: { fontSize: 20, fontWeight: '700', color: C.ink, marginBottom: 4 },
  sheetSub: { fontSize: 14, color: C.inkSoft, marginBottom: 16 },
  amtCard: { alignItems: 'center', padding: 18, marginBottom: 14 },
  amtLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 1, color: C.inkFaint },
  amtRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  amtSymbol: { fontSize: 28, fontWeight: '800', color: C.ink, fontVariant: ['tabular-nums'] },
  amtInput: { fontSize: 28, fontWeight: '800', color: C.ink, fontVariant: ['tabular-nums'], minWidth: 160, textAlign: 'center' },
  amtAvail: { fontSize: 12.5, color: C.inkFaint, marginTop: 6 },
  bankRow: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.surface, borderRadius: 14, borderWidth: 1.5, borderColor: C.line, padding: 14, marginBottom: 14 },
  bankIcon: { width: 42, height: 42, borderRadius: 12, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
  bankName: { fontSize: 14.5, fontWeight: '700', color: C.ink },
  bankNum: { fontSize: 12.5, color: C.inkFaint, fontVariant: ['tabular-nums'], marginTop: 1 },
  withdrawBtn: { height: 58, borderRadius: 16, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' },
  withdrawBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
  doneCard: { alignItems: 'center', paddingVertical: 20, gap: 14 },
  doneCircle: { width: 76, height: 76, borderRadius: 38, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' },
  doneTitle: { fontSize: 22, fontWeight: '700', color: C.ink },
  doneSub: { fontSize: 14.5, color: C.inkSoft, textAlign: 'center' },
});
