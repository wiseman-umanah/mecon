import React, { useState, useEffect } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CardView } from '../../../components/CardView';
import { Avatar } from '../../../components/Avatar';
import { C } from '../../../constants/colors';
import { CAT_MAP } from '../../../constants/data';
import { naira } from '../../../constants/mechanic-data';
import { useMechJob } from '../../../context/MechJobContext';
import { haptic } from '../../../utils/haptics';

const ACCENT = '#e0611c';
const GREEN = '#27ae60';

const CHECKLIST = [
  'Diagnose and confirm fault',
  'Source or verify parts',
  'Complete repair / replacement',
  'Test and verify fix',
  'Clean up work area',
];

export function MechWorkingScreen() {
  const router = useRouter();
  const { activeRequest, quote } = useMechJob();
  if (!quote) return null;
  const [secs, setSecs] = useState(0);
  const [checked, setChecked] = useState<boolean[]>(Array(CHECKLIST.length).fill(false));
  const req = activeRequest;

  useEffect(() => {
    const t = setInterval(() => setSecs(s => s + 1), 1000);
    return () => clearInterval(t);
  }, []);

  if (!req) return null;

  const cat = CAT_MAP[req.issue];
  const allChecked = checked.every(Boolean);
  const checkedCount = checked.filter(Boolean).length;

  const mm = String(Math.floor(secs / 60)).padStart(2, '0');
  const ss = String(secs % 60).padStart(2, '0');

  const toggle = (i: number) => {
    haptic.light();
    setChecked(prev => {
      const next = [...prev];
      next[i] = !next[i];
      return next;
    });
  };

  const complete = () => {
    haptic.success();
    router.replace('/(mech)/flow/complete');
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      {/* green job header */}
      <View style={styles.jobHeader}>
        <View style={styles.jobHeaderInner}>
          <View style={styles.pulseDot} />
          <Text style={styles.jobHeaderText}>Job in progress</Text>
          <View style={{ flex: 1 }} />
          <Text style={styles.timer}>{mm}:{ss}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* customer + job summary */}
        <CardView style={styles.summaryCard}>
          <Avatar letter={req.customer[0]} color={req.customerColor} size={44} radius={12} />
          <View style={{ flex: 1 }}>
            <Text style={styles.customerName}>{req.customer}</Text>
            <Text style={styles.customerMeta}>
              {cat?.label} · {req.vehicle.year} {req.vehicle.make} {req.vehicle.plate}
            </Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={styles.payoutVal}>{naira(quote.payout)}</Text>
            <Text style={styles.payoutLabel}>your earn</Text>
          </View>
        </CardView>

        {/* checklist */}
        <Text style={styles.eyebrow}>Work checklist</Text>
        <CardView style={{ gap: 0, padding: 0, overflow: 'hidden' }}>
          {CHECKLIST.map((step, i) => (
            <View key={i}>
              {i > 0 && <View style={styles.itemDivider} />}
              <Pressable style={styles.checkRow} onPress={() => toggle(i)}>
                <View style={[styles.checkbox, checked[i] && styles.checkboxDone]}>
                  {checked[i] && <Ionicons name="checkmark" size={14} color="#fff" />}
                </View>
                <Text style={[styles.checkLabel, checked[i] && styles.checkLabelDone]}>
                  {step}
                </Text>
              </Pressable>
            </View>
          ))}
        </CardView>

        <View style={styles.progressRow}>
          <Text style={styles.progressText}>{checkedCount}/{CHECKLIST.length} steps done</Text>
          <View style={styles.progressTrack}>
            <View style={[styles.progressBar, { width: `${(checkedCount / CHECKLIST.length) * 100}%` }]} />
          </View>
        </View>

        {/* add photo */}
        <Pressable style={styles.photoBtn}>
          <Ionicons name="camera-outline" size={18} color={C.inkSoft} />
          <Text style={styles.photoBtnText}>Add photo of completed work</Text>
        </Pressable>

        {/* complete button */}
        <Pressable
          style={[styles.completeBtn, !allChecked && styles.completeBtnDisabled]}
          onPress={complete}
          disabled={!allChecked}
        >
          <Ionicons name="flag" size={20} color={allChecked ? '#fff' : C.inkFaint} />
          <Text style={[styles.completeBtnText, !allChecked && styles.completeBtnTextDisabled]}>
            {allChecked ? 'Mark job complete' : `Finish all tasks (${checkedCount}/${CHECKLIST.length})`}
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  jobHeader: { backgroundColor: GREEN },
  jobHeaderInner: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, paddingHorizontal: 18 },
  pulseDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: '#fff' },
  jobHeaderText: { fontSize: 14, fontWeight: '700', color: '#fff' },
  timer: { fontSize: 20, fontWeight: '800', color: '#fff', fontVariant: ['tabular-nums'] },
  scroll: { padding: 16, paddingBottom: 32, gap: 14 },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1.5, textTransform: 'uppercase', color: C.inkFaint },
  summaryCard: { flexDirection: 'row', alignItems: 'center', gap: 13 },
  customerName: { fontSize: 15, fontWeight: '700', color: C.ink },
  customerMeta: { fontSize: 12.5, color: C.inkFaint, marginTop: 2 },
  payoutVal: { fontSize: 16, fontWeight: '800', color: C.primary, fontVariant: ['tabular-nums'] },
  payoutLabel: { fontSize: 11, color: C.inkFaint, marginTop: 1 },
  itemDivider: { height: 1, backgroundColor: C.lineSoft, marginHorizontal: 14 },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, paddingHorizontal: 14 },
  checkbox: { width: 24, height: 24, borderRadius: 7, borderWidth: 2, borderColor: C.line, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  checkboxDone: { backgroundColor: GREEN, borderColor: GREEN },
  checkLabel: { fontSize: 14.5, color: C.ink, flex: 1 },
  checkLabelDone: { color: C.inkFaint, textDecorationLine: 'line-through' },
  progressRow: { gap: 6 },
  progressText: { fontSize: 12, color: C.inkFaint, fontWeight: '600' },
  progressTrack: { height: 6, backgroundColor: C.surface2, borderRadius: 3, overflow: 'hidden' },
  progressBar: { height: '100%', backgroundColor: GREEN, borderRadius: 3 },
  photoBtn:            { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 50, borderRadius: 14, borderWidth: 1.5, borderColor: C.line, borderStyle: 'dashed' },
  photoBtnText:        { fontSize: 14, fontWeight: '600', color: C.inkSoft },
  completeBtn:         { height: 58, borderRadius: 16, backgroundColor: ACCENT, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  completeBtnDisabled: { backgroundColor: C.surface2 },
  completeBtnText:     { fontSize: 15, fontWeight: '700', color: '#fff' },
  completeBtnTextDisabled: { color: C.inkFaint },
});
