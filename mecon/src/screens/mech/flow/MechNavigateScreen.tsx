import React, { useState, useEffect, useRef } from 'react';
import { View, Text, Pressable, StyleSheet, Linking, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MapWebView } from '../../../components/MapWebView';
import { CardView } from '../../../components/CardView';
import { Avatar } from '../../../components/Avatar';
import { C, shadow } from '../../../constants/colors';
import { CAT_MAP } from '../../../constants/data';
import { useMechJob } from '../../../context/MechJobContext';

const ACCENT = '#e0611c';

export function MechNavigateScreen() {
  const router = useRouter();
  const { activeRequest } = useMechJob();
  const [eta, setEta] = useState(activeRequest?.driveMinutes ?? 6);
  const [arrived, setArrived] = useState(false);
  const req = activeRequest;

  useEffect(() => {
    if (arrived) return;
    const t = setInterval(() => {
      setEta(e => {
        if (e <= 1) { clearInterval(t); setArrived(true); return 0; }
        return e - 1;
      });
    }, 15000); // 15s per simulated minute for demo
    return () => clearInterval(t);
  }, [arrived]);

  const handleCall = () => {
    Linking.openURL('tel:+2348023456789').catch(() =>
      Alert.alert('Cannot call', 'Phone call not available on this device.')
    );
  };

  const handleArrive = () => {
    router.replace('/(mech)/flow/estimate');
  };

  if (!req) return null;

  const cat = CAT_MAP[req.issue];

  return (
    <View style={styles.root}>
      <MapWebView mechanics={[]} style={StyleSheet.absoluteFill} />

      {/* top bar */}
      <SafeAreaView edges={['top']} style={styles.topOverlay}>
        <CardView style={styles.topCard} padding={12}>
          <View style={[styles.navDot, arrived && styles.navDotArrived]} />
          <View style={{ flex: 1 }}>
            <Text style={styles.navStatus}>
              {arrived ? 'You have arrived' : `Navigating · ${eta} min away`}
            </Text>
            <Text style={styles.navAddress} numberOfLines={1}>{req.address}</Text>
          </View>
        </CardView>
      </SafeAreaView>

      {/* bottom panel */}
      <View style={styles.bottomPanel}>
        <CardView style={styles.panel}>
          {/* customer row */}
          <View style={styles.customerRow}>
            <Avatar letter={req.customer[0]} color={req.customerColor} size={46} radius={13} />
            <View style={{ flex: 1 }}>
              <Text style={styles.customerName}>{req.customer}</Text>
              <Text style={styles.customerMeta}>
                {cat?.label} · {req.vehicle.year} {req.vehicle.make}
              </Text>
            </View>
            <Pressable style={styles.callBtn} onPress={handleCall}>
              <Ionicons name="call" size={20} color="#fff" />
            </Pressable>
          </View>

          <View style={styles.divider} />

          {/* location row */}
          <View style={styles.locationRow}>
            <Ionicons name="location" size={18} color={C.primary} />
            <Text style={styles.locationText} numberOfLines={2}>{req.address}</Text>
          </View>

          {/* arrive button */}
          <Pressable
            style={[styles.arriveBtn, arrived && styles.arriveBtnReady]}
            onPress={handleArrive}
          >
            <Ionicons
              name={arrived ? 'flag-outline' : 'navigate-outline'}
              size={20}
              color="#fff"
            />
            <Text style={styles.arriveBtnText}>
              {arrived ? 'Start inspection' : "I've arrived"}
            </Text>
          </Pressable>
        </CardView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  topOverlay: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10, padding: 14 },
  topCard: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 16 },
  navDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: ACCENT, flexShrink: 0 },
  navDotArrived: { backgroundColor: '#27ae60' },
  navStatus: { fontSize: 14, fontWeight: '700', color: C.ink },
  navAddress: { fontSize: 12.5, color: C.inkFaint, marginTop: 1 },
  bottomPanel: { position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 10 },
  panel: { borderRadius: 24, borderBottomLeftRadius: 0, borderBottomRightRadius: 0, gap: 14, padding: 20, paddingBottom: 36 },
  customerRow: { flexDirection: 'row', alignItems: 'center', gap: 13 },
  customerName: { fontSize: 16, fontWeight: '700', color: C.ink },
  customerMeta: { fontSize: 12.5, color: C.inkFaint, marginTop: 2 },
  callBtn: { width: 46, height: 46, borderRadius: 23, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' },
  divider: { height: 1.5, backgroundColor: C.lineSoft },
  locationRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 9 },
  locationText: { fontSize: 14, fontWeight: '600', color: C.ink, flex: 1, lineHeight: 20 },
  arriveBtn: { height: 58, borderRadius: 16, backgroundColor: ACCENT, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  arriveBtnReady: { backgroundColor: '#27ae60' },
  arriveBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
});
