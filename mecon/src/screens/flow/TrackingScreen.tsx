import React, { useState, useEffect, useRef } from 'react';
import { View, Text, Pressable, StyleSheet, Alert, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CardView } from '../../components/CardView';
import { Avatar } from '../../components/Avatar';
import { ChatSheet } from '../../components/sheets/ChatSheet';
import { MapWebView } from '../../components/MapWebView';
import { C, shadow } from '../../constants/colors';
import { MECH_MAP, VEHICLES, CAT_MAP } from '../../constants/data';
import { useJob } from '../../context/JobContext';

export function TrackingScreen() {
  const router = useRouter();
  const { state, setStatus, setEta, clearJob } = useJob();
  const job = state.activeJob;
  const [chatOpen, setChatOpen] = useState(false);
  const [arrived, setArrived] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const m = job ? MECH_MAP[job.mech] : null;
  const veh = job ? VEHICLES.find(v => v.id === job.vehicle) : null;

  useEffect(() => {
    if (!job || arrived) return;
    let currentEta = job.eta;

    timerRef.current = setInterval(() => {
      currentEta -= 1;
      if (currentEta <= 0) {
        clearInterval(timerRef.current!);
        setArrived(true);
        setStatus(3);
        setEta(0);
      } else {
        setEta(currentEta);
      }
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [arrived]);

  if (!job || !m) {
    return (
      <SafeAreaView style={styles.root} edges={['top']}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: C.inkSoft }}>No active job</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.root}>
      {/* full-screen map */}
      <MapWebView mechanics={[m]} style={StyleSheet.absoluteFill} />

      {/* top bar */}
      <SafeAreaView edges={['top']} style={styles.topOverlay}>
        <View style={styles.topRow}>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={22} color={C.ink} />
          </Pressable>
          <CardView style={styles.statusCard} padding={9}>
            <View style={[styles.statusDot, { backgroundColor: arrived ? C.primary : C.amber }]} />
            <Text style={styles.statusText}>{arrived ? 'Mechanic has arrived' : 'En route to you'}</Text>
          </CardView>
        </View>

        {!arrived && (
          <View style={styles.etaBadge}>
            <Ionicons name="time-outline" size={18} color={C.amber} />
            <Text style={styles.etaNum}>{job.eta}</Text>
            <Text style={styles.etaUnit}>min away</Text>
          </View>
        )}
      </SafeAreaView>

      {/* bottom sheet */}
      <View style={styles.bottomSheet}>
        <View style={styles.grab} />

        {/* mechanic row */}
        <View style={styles.mechRow}>
          <Avatar letter={m.name[0]} color={m.color} size={52} radius={15} />
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={styles.mechName}>{m.name}</Text>
              {m.verified && <Ionicons name="shield-checkmark" size={15} color={C.primary} />}
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
              <Ionicons name="star" size={13} color={C.amber} />
              <Text style={styles.mechRating}>{m.rating.toFixed(1)}</Text>
              <Text style={styles.mechShop}>· {m.shop}</Text>
            </View>
          </View>
          <View style={styles.actionBtns}>
            <Pressable style={styles.actionBtn} onPress={() => Linking.openURL('tel:+2348012345678')}>
              <Ionicons name="call-outline" size={20} color={C.primary} />
            </Pressable>
            <Pressable style={[styles.actionBtn, { position: 'relative' }]} onPress={() => setChatOpen(true)}>
              <Ionicons name="chatbubble-outline" size={20} color={C.primary} />
              <View style={styles.chatDot} />
            </Pressable>
          </View>
        </View>

        {/* vehicle + issue pill */}
        <CardView inset style={styles.vehicleRow}>
          <Ionicons name="car-outline" size={18} color={C.inkSoft} />
          <Text style={styles.vehicleName}>{veh?.make} {veh?.model}</Text>
          <Text style={styles.vehiclePlate}>{veh?.plate}</Text>
          <View style={{ flex: 1 }} />
          <View style={styles.issuePill}>
            <Text style={styles.issuePillText}>{CAT_MAP[job.issue]?.label}</Text>
          </View>
        </CardView>

        {arrived ? (
          <Pressable style={styles.estimateBtn} onPress={() => router.push('/(app)/flow/estimate')}>
            <Ionicons name="receipt-outline" size={20} color="#fff" />
            <Text style={styles.estimateBtnText}>View repair estimate</Text>
          </Pressable>
        ) : (
          <Pressable
            style={styles.cancelBtn}
            onPress={() =>
              Alert.alert(
                'Cancel request?',
                'The mechanic is already on the way. A cancellation fee may apply.',
                [
                  { text: 'Keep request', style: 'cancel' },
                  {
                    text: 'Cancel anyway',
                    style: 'destructive',
                    onPress: () => {
                      clearJob();
                      router.replace('/(app)/(tabs)/');
                    },
                  },
                ]
              )
            }
          >
            <Ionicons name="close-outline" size={18} color={C.accent} />
            <Text style={styles.cancelBtnText}>Cancel request</Text>
          </Pressable>
        )}
      </View>

      {chatOpen && m && <ChatSheet mechanic={m} onClose={() => setChatOpen(false)} />}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  topOverlay: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10, paddingHorizontal: 14 },
  topRow: { flexDirection: 'row', gap: 10, marginTop: 6, alignItems: 'center' },
  backBtn: { width: 46, height: 46, borderRadius: 23, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center', ...shadow.card },
  statusCard: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 14 },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontSize: 14, fontWeight: '700', color: C.ink },
  etaBadge: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'center', marginTop: 10, backgroundColor: C.surface, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 100, ...shadow.pop },
  etaNum: { fontSize: 17, fontWeight: '800', color: C.ink, fontVariant: ['tabular-nums'] },
  etaUnit: { fontSize: 13.5, color: C.inkSoft },
  bottomSheet: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: C.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 18, paddingBottom: 32, gap: 14, shadowColor: '#0f240f', shadowOffset: { width: 0, height: -8 }, shadowOpacity: 0.14, shadowRadius: 30, elevation: 20 },
  grab: { width: 40, height: 4, borderRadius: 2, backgroundColor: C.line, alignSelf: 'center', marginBottom: 4 },
  mechRow: { flexDirection: 'row', alignItems: 'center', gap: 13 },
  mechName: { fontSize: 16, fontWeight: '700', color: C.ink },
  mechRating: { fontSize: 13, fontWeight: '700', color: C.ink },
  mechShop: { fontSize: 12.5, color: C.inkFaint },
  actionBtns: { flexDirection: 'row', gap: 8 },
  actionBtn: { width: 46, height: 46, borderRadius: 23, backgroundColor: C.primaryTint, alignItems: 'center', justifyContent: 'center' },
  chatDot: { position: 'absolute', top: 8, right: 8, width: 8, height: 8, borderRadius: 4, backgroundColor: C.amber, borderWidth: 2, borderColor: C.primaryTint },
  vehicleRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  vehicleName: { fontSize: 14, fontWeight: '700', color: C.ink },
  vehiclePlate: { fontSize: 12, color: C.inkFaint, fontVariant: ['tabular-nums'] },
  issuePill: { backgroundColor: C.surface2, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 100 },
  issuePillText: { fontSize: 12.5, fontWeight: '600', color: C.inkSoft },
  estimateBtn: { height: 58, borderRadius: 16, backgroundColor: C.accent, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  estimateBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
  cancelBtn: { height: 52, borderRadius: 16, borderWidth: 1.5, borderColor: C.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  cancelBtnText: { fontSize: 15, fontWeight: '700', color: C.accent },
});
