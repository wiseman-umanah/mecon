import React, { useState, useEffect } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CardView } from '../../../components/CardView';
import { Avatar } from '../../../components/Avatar';
import { AnimatedPressable } from '../../../components/AnimatedPressable';
import { C } from '../../../constants/colors';
import { CAT_MAP } from '../../../constants/data';
import { naira } from '../../../constants/mechanic-data';
import { useMechJob } from '../../../context/MechJobContext';
import { haptic } from '../../../utils/haptics';

const ACCENT = '#e0611c';
const TIMEOUT = 20;

export function MechIncomingScreen() {
  const router = useRouter();
  const { activeRequest, setActiveRequest } = useMechJob();
  const [secs, setSecs] = useState(TIMEOUT);
  const req = activeRequest;

  useEffect(() => {
    const t = setInterval(() => {
      setSecs(s => {
        if (s <= 1) {
          clearInterval(t);
          handleDecline();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const handleDecline = () => {
    haptic.warning();
    setActiveRequest(null);
    router.replace('/(mech)/(tabs)/');
  };

  const handleAccept = () => {
    haptic.success();
    router.replace('/(mech)/flow/navigate');
  };

  if (!req) return null;

  const cat = CAT_MAP[req.issue];
  const pct = (secs / TIMEOUT) * 100;

  return (
    <LinearGradient colors={['#0b95e8', '#075c97']} style={styles.root}>
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
      {/* countdown header */}
      <View style={styles.countdownHeader}>
        <View style={styles.newJobPill}>
          <Ionicons name="flash" size={16} color="#fff" />
          <Text style={styles.newJobText}>New job request</Text>
        </View>
        <Text style={styles.respondText}>
          Respond in <Text style={{ color: ACCENT }}>{secs}s</Text>
        </Text>
        <View style={styles.progressTrack}>
          <View style={[styles.progressBar, { width: `${pct}%` }]} />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* payout hero */}
        <CardView style={styles.payoutCard}>
          <Text style={styles.payoutLabel}>YOU EARN (EST.)</Text>
          <Text style={styles.payoutValue}>{naira(req.payout)}</Text>
          <View style={styles.payoutMeta}>
            <View style={styles.metaChip}>
              <Ionicons name="navigate-outline" size={16} color={C.inkSoft} />
              <Text style={styles.metaChipText}>{req.dist}</Text>
            </View>
            <View style={styles.metaDot} />
            <View style={styles.metaChip}>
              <Ionicons name="time-outline" size={16} color={ACCENT} />
              <Text style={[styles.metaChipText, { color: ACCENT, fontWeight: '700' }]}>{req.driveMinutes} min away</Text>
            </View>
          </View>
        </CardView>

        {/* job details */}
        <CardView style={{ marginTop: 12, gap: 12 }}>
          <View style={styles.issueRow}>
            <View style={styles.issueIcon}>
              <Ionicons name={cat?.icon as any ?? 'construct-outline'} size={26} color={C.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.issueName}>{cat?.label}</Text>
              <Text style={styles.issueMeta}>
                {req.vehicle.year} {req.vehicle.make} {req.vehicle.model} · {req.vehicle.color}
              </Text>
            </View>
            <View style={styles.platePill}>
              <Text style={styles.plateText}>{req.vehicle.plate}</Text>
            </View>
          </View>
          {req.note ? (
            <CardView inset style={styles.noteCard}>
              <Ionicons name="chatbubble-outline" size={17} color={C.inkFaint} style={{ flexShrink: 0, marginTop: 1 }} />
              <Text style={styles.noteText}>"{req.note}"</Text>
            </CardView>
          ) : null}
        </CardView>

        {/* customer + location */}
        <CardView style={{ marginTop: 12, gap: 12 }}>
          <View style={styles.customerRow}>
            <Avatar letter={req.customer[0]} color={req.customerColor} size={44} radius={12} />
            <View style={{ flex: 1 }}>
              <Text style={styles.customerName}>{req.customer}</Text>
              <View style={styles.ratingRow}>
                {[1, 2, 3, 4, 5].map(n => (
                  <Ionicons key={n} name="star" size={12} color={n <= Math.round(req.customerRating) ? C.amber : C.line} />
                ))}
                <Text style={styles.ratingMeta}>· {req.customerTrips} trips</Text>
              </View>
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.locationRow}>
            <Ionicons name="location" size={19} color={C.primary} />
            <Text style={styles.locationText}>{req.address}</Text>
          </View>
        </CardView>
      </ScrollView>

      {/* actions */}
      <View style={styles.actions}>
        <AnimatedPressable style={styles.declineBtn} onPress={handleDecline}>
          <Text style={styles.declineBtnText}>Decline</Text>
        </AnimatedPressable>
        <AnimatedPressable style={styles.acceptBtn} onPress={handleAccept} scale={0.97}>
          <Ionicons name="checkmark" size={20} color="#fff" />
          <Text style={styles.acceptBtnText}>Accept job</Text>
        </AnimatedPressable>
      </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  countdownHeader: { padding: 24, paddingBottom: 0, alignItems: 'center' },
  newJobPill: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: ACCENT, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 100 },
  newJobText: { fontSize: 13.5, fontWeight: '700', color: '#fff' },
  respondText: { fontSize: 15, color: 'rgba(255,255,255,0.8)', marginTop: 14, fontVariant: ['tabular-nums'] },
  progressTrack: { height: 6, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 3, marginTop: 10, width: '100%', overflow: 'hidden' },
  progressBar: { height: '100%', backgroundColor: ACCENT, borderRadius: 3 },
  scroll: { padding: 18, paddingBottom: 0 },
  payoutCard: { alignItems: 'center', padding: 18 },
  payoutLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 1, color: C.inkFaint },
  payoutValue: { fontSize: 40, fontWeight: '800', color: C.primary, marginTop: 2, fontVariant: ['tabular-nums'] },
  payoutMeta: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 },
  metaChip: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  metaChipText: { fontSize: 13.5, fontWeight: '600', color: C.inkSoft },
  metaDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: C.line },
  issueRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  issueIcon: { width: 48, height: 48, borderRadius: 13, backgroundColor: C.primaryTint, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  issueName: { fontSize: 17, fontWeight: '700', color: C.ink },
  issueMeta: { fontSize: 12.5, color: C.inkFaint, marginTop: 2 },
  platePill: { backgroundColor: C.surface2, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  plateText: { fontSize: 13, fontWeight: '700', color: C.ink, fontVariant: ['tabular-nums'], letterSpacing: 0.5 },
  noteCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 9 },
  noteText: { fontSize: 13.5, color: C.ink, flex: 1, lineHeight: 19 },
  customerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  customerName: { fontSize: 15, fontWeight: '700', color: C.ink },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 2, marginTop: 3 },
  ratingMeta: { fontSize: 12.5, color: C.inkFaint, marginLeft: 3 },
  divider: { height: 1.5, backgroundColor: C.lineSoft },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  locationText: { fontSize: 14, fontWeight: '600', color: C.ink },
  actions: { flexDirection: 'row', gap: 12, padding: 16, paddingBottom: 32 },
  declineBtn: { flex: 1, height: 58, borderRadius: 16, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.3)', alignItems: 'center', justifyContent: 'center' },
  declineBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
  acceptBtn: { flex: 2, height: 58, borderRadius: 16, backgroundColor: ACCENT, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  acceptBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
});
