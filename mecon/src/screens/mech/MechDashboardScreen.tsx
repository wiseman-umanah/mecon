import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MapWebView } from '../../components/MapWebView';
import { CardView } from '../../components/CardView';
import { Avatar } from '../../components/Avatar';
import { C, shadow } from '../../constants/colors';
import { ME, TODAY, INCOMING_REQUEST, naira } from '../../constants/mechanic-data';
import { MECHANICS } from '../../constants/data';
import { useMechJob } from '../../context/MechJobContext';
import { AnimatedPressable } from '../../components/AnimatedPressable';
import { haptic } from '../../utils/haptics';

const ACCENT = '#e0611c';

export function MechDashboardScreen() {
  const router = useRouter();
  const { isOnline, setIsOnline, setActiveRequest } = useMechJob();

  const simulateIncoming = () => {
    setActiveRequest(INCOMING_REQUEST);
    router.push('/(mech)/flow/incoming');
  };

  return (
    <View style={styles.root}>
      <MapWebView
        mechanics={isOnline ? MECHANICS : []}
        style={StyleSheet.absoluteFill}
      />

      {/* top bar */}
      <SafeAreaView edges={['top']} style={styles.topOverlay}>
        <View style={styles.topRow}>
          <CardView style={styles.nameCard} padding={10}>
            <Avatar letter={ME.name[0]} color={ME.color} size={38} radius={11} />
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={styles.nameText}>{ME.name.split(' ')[0]}'s shift</Text>
              <Text style={styles.shopText}>{ME.shop}</Text>
            </View>
          </CardView>
          <Pressable style={styles.bellBtn}>
            <Ionicons name="notifications-outline" size={20} color={C.ink} />
          </Pressable>
        </View>

        {isOnline && (
          <View style={styles.onlinePill}>
            <View style={styles.onlineDot} />
            <Text style={styles.onlineText}>Online · waiting for jobs</Text>
          </View>
        )}
      </SafeAreaView>

      {/* bottom control panel */}
      <View style={styles.bottomPanel}>
        <CardView style={styles.panel} padding={18}>
          {/* stats row */}
          <View style={styles.statsRow}>
            <CardView inset style={styles.statMain}>
              <Text style={styles.statLabel}>TODAY</Text>
              <Text style={[styles.statValue, { color: C.primary, fontSize: 22 }]}>{naira(TODAY.earnings)}</Text>
            </CardView>
            <CardView inset style={styles.statSmall}>
              <Text style={styles.statLabel}>JOBS</Text>
              <Text style={styles.statValue}>{TODAY.jobs}</Text>
            </CardView>
            <CardView inset style={styles.statSmall}>
              <Text style={styles.statLabel}>HRS</Text>
              <Text style={styles.statValue}>{TODAY.hours}</Text>
            </CardView>
          </View>

          {/* online toggle */}
          <AnimatedPressable
            style={[styles.onlineBtn, isOnline && styles.onlineBtnActive]}
            onPress={() => { haptic.medium(); setIsOnline(!isOnline); }}
            scale={0.97}
          >
            <Ionicons name="power" size={20} color={isOnline ? C.ink : '#fff'} />
            <Text style={[styles.onlineBtnText, isOnline && styles.onlineBtnTextActive]}>
              {isOnline ? 'Go offline' : 'Go online'}
            </Text>
          </AnimatedPressable>

          {isOnline && (
            <AnimatedPressable style={styles.simulateBtn} onPress={() => { haptic.light(); simulateIncoming(); }} scale={0.97}>
              <Ionicons name="flash" size={19} color="#fff" />
              <Text style={styles.simulateBtnText}>Simulate incoming request</Text>
            </AnimatedPressable>
          )}
        </CardView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  topOverlay: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10, paddingHorizontal: 14 },
  topRow: { flexDirection: 'row', gap: 10, marginTop: 6, alignItems: 'center' },
  nameCard: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 11, borderRadius: 14 },
  nameText: { fontSize: 14.5, fontWeight: '700', color: C.ink },
  shopText: { fontSize: 11.5, fontWeight: '600', color: C.inkFaint },
  bellBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center', ...shadow.card },
  onlinePill: { flexDirection: 'row', alignItems: 'center', gap: 7, alignSelf: 'center', marginTop: 10, backgroundColor: C.primaryTint, paddingHorizontal: 14, paddingVertical: 7, borderRadius: 100, ...shadow.card },
  onlineDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: C.primaryMid },
  onlineText: { fontSize: 12.5, fontWeight: '700', color: C.primary },
  bottomPanel: { position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 10 },
  panel: { borderRadius: 24, borderBottomLeftRadius: 0, borderBottomRightRadius: 0, gap: 14 },
  statsRow: { flexDirection: 'row', gap: 10 },
  statMain: { flex: 1, paddingVertical: 12, paddingHorizontal: 14 },
  statSmall: { width: 72, paddingVertical: 12, paddingHorizontal: 8, alignItems: 'center' },
  statLabel: { fontSize: 10, fontWeight: '700', letterSpacing: 0.8, color: C.inkFaint },
  statValue: { fontSize: 22, fontWeight: '800', color: C.ink, marginTop: 2, fontVariant: ['tabular-nums'] },
  onlineBtn: { height: 58, borderRadius: 16, backgroundColor: C.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  onlineBtnActive: { backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.line },
  onlineBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
  onlineBtnTextActive: { color: C.ink },
  simulateBtn: { height: 50, borderRadius: 14, backgroundColor: ACCENT, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9 },
  simulateBtnText: { fontSize: 14.5, fontWeight: '700', color: '#fff' },
});
