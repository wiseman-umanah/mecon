import React, { useState, useEffect } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MapWebView } from '../../components/MapWebView';
import { CardView } from '../../components/CardView';
import { MechSheet } from '../../components/sheets/MechSheet';
import { HomeSidebar } from '../../components/HomeSidebar';
import { C, shadow } from '../../constants/colors';
import { MECHANICS, CATEGORIES, CAT_MAP } from '../../constants/data';
import type { Mechanic } from '../../constants/data';
import { useVehicles } from '../../context/VehiclesContext';
import { AnimatedPressable } from '../../components/AnimatedPressable';
import { haptic } from '../../utils/haptics';

export function HomeScreen() {
  const router = useRouter();
  const { vehicles } = useVehicles();
  const [located, setLocated] = useState(false);
  const [selectedMech, setSelectedMech] = useState<Mechanic | null>(null);
  const [activeVehicleId, setActiveVehicleId] = useState<string | null>(null);
  const [vehiclePickerOpen, setVehiclePickerOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const defaultId = vehicles.find(v => v.isDefault)?.id ?? vehicles[0]?.id ?? null;
  const resolvedId = activeVehicleId ?? defaultId;
  const activeVehicle = vehicles.find(v => v.id === resolvedId) ?? vehicles[0];

  useEffect(() => {
    const t = setTimeout(() => setLocated(true), 1400);
    return () => clearTimeout(t);
  }, []);

  const startRequest = (categoryId?: string, mech?: Mechanic) => {
    setSelectedMech(null);
    router.push({ pathname: '/(app)/flow/request', params: { category: categoryId, mechId: mech?.id } });
  };

  return (
    <View style={styles.root}>
      {/* Full-screen map */}
      <MapWebView
        mechanics={MECHANICS}
        onMechanicPress={id => {
          const m = MECHANICS.find(x => x.id === id);
          if (m) setSelectedMech(m);
        }}
        style={StyleSheet.absoluteFill}
      />

      {/* Top overlay */}
      <SafeAreaView edges={['top']} style={styles.topOverlay}>
        <View style={styles.topRow}>
          {/* Hamburger */}
          <Pressable style={styles.iconBtn} onPress={() => setSidebarOpen(true)}>
            <Ionicons name="menu" size={22} color={C.ink} />
          </Pressable>

          {/* Location card */}
          <CardView style={styles.locationCard} padding={11}>
            <Ionicons
              name={located ? 'locate' : 'refresh-circle-outline'}
              size={20}
              color={located ? C.primary : C.inkFaint}
            />
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={styles.locLabel}>YOUR LOCATION</Text>
              <Text style={styles.locValue} numberOfLines={1}>
                {located ? 'Allen Avenue, Ikeja' : 'Detecting location…'}
              </Text>
            </View>
          </CardView>

          {/* Bell */}
          <Pressable style={styles.iconBtn} onPress={() => router.push('/(app)/notifications')}>
            <Ionicons name="notifications-outline" size={20} color={C.ink} />
            <View style={styles.bellDot} />
          </Pressable>
        </View>

        {located && (
          <View style={styles.nearbyChip}>
            <View style={styles.nearbyDot} />
            <Text style={styles.nearbyText}>{MECHANICS.length} mechanics nearby</Text>
          </View>
        )}
      </SafeAreaView>

      {/* Bottom request panel */}
      <View style={styles.bottomPanel}>
        <CardView style={styles.panelCard} padding={18}>
          <View style={styles.panelHeader}>
            <Text style={styles.panelTitle}>Need a mechanic?</Text>
            <Text style={styles.panelSub}>Tap your issue, or request right away.</Text>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.catScroll}
            contentContainerStyle={{ gap: 12, paddingHorizontal: 2 }}
          >
            {CATEGORIES.slice(0, 6).map(c => (
              <Pressable key={c.id} onPress={() => startRequest(c.id)} style={styles.catItem}>
                <View style={styles.catIcon}>
                  <Ionicons name={c.icon as any} size={26} color={C.primary} />
                </View>
                <Text style={styles.catLabel} numberOfLines={2}>{c.label}</Text>
              </Pressable>
            ))}
          </ScrollView>

          <Pressable onPress={() => setVehiclePickerOpen(true)}>
            <CardView inset style={styles.vehicleRow} padding={10}>
              <Ionicons name="car-outline" size={18} color={C.inkSoft} />
              <View style={{ flex: 1 }}>
                <Text style={styles.vehicleName}>{activeVehicle?.make} {activeVehicle?.model}</Text>
                <Text style={styles.vehiclePlate}>{activeVehicle?.plate}</Text>
              </View>
              <Text style={styles.changeText}>Change</Text>
            </CardView>
          </Pressable>

          <AnimatedPressable
            style={styles.mainCTA}
            onPress={() => { haptic.medium(); startRequest(undefined); }}
            scale={0.97}
          >
            <Ionicons name="construct-outline" size={20} color="#f4f0e4" />
            <Text style={styles.ctaText}>Request a mechanic</Text>
          </AnimatedPressable>
        </CardView>
      </View>

      {/* Mechanic sheet */}
      <MechSheet
        mechanic={selectedMech}
        onClose={() => setSelectedMech(null)}
        onRequest={m => startRequest(m.cats[0], m)}
      />

      {/* Vehicle picker modal */}
      <Modal transparent animationType="slide" visible={vehiclePickerOpen} onRequestClose={() => setVehiclePickerOpen(false)}>
        <Pressable style={styles.pickerScrim} onPress={() => setVehiclePickerOpen(false)}>
          <Pressable style={styles.pickerSheet} onPress={e => e.stopPropagation()}>
            <View style={styles.pickerGrab} />
            <Text style={styles.pickerTitle}>Select vehicle</Text>
            {vehicles.map(v => (
              <Pressable
                key={v.id}
                style={[styles.pickerRow, resolvedId === v.id && styles.pickerRowActive]}
                onPress={() => { setActiveVehicleId(v.id); setVehiclePickerOpen(false); }}
              >
                <Ionicons name="car-outline" size={20} color={resolvedId === v.id ? C.primary : C.inkSoft} />
                <View style={{ flex: 1 }}>
                  <Text style={[styles.pickerName, resolvedId === v.id && { color: C.primary }]}>{v.make} {v.model}</Text>
                  <Text style={styles.pickerPlate}>{v.plate}</Text>
                </View>
                {resolvedId === v.id && <Ionicons name="checkmark-circle" size={20} color={C.primary} />}
              </Pressable>
            ))}
          </Pressable>
        </Pressable>
      </Modal>

      {/* Sidebar — always rendered, slides in/out via animation */}
      <HomeSidebar visible={sidebarOpen} onClose={() => setSidebarOpen(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  root:            { flex: 1 },

  // Top overlay
  topOverlay:      { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10, paddingHorizontal: 14 },
  topRow:          { flexDirection: 'row', gap: 10, marginTop: 6, alignItems: 'center' },
  iconBtn:         { width: 44, height: 44, borderRadius: 22, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center', ...shadow.card },
  locationCard:    { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 14 },
  locLabel:        { fontSize: 10.5, fontWeight: '700', color: C.inkFaint, letterSpacing: 0.5 },
  locValue:        { fontSize: 14, fontWeight: '700', color: C.ink },
  bellDot:         { position: 'absolute', top: 8, right: 8, width: 8, height: 8, borderRadius: 4, backgroundColor: C.accent, borderWidth: 2, borderColor: C.surface },
  nearbyChip:      { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'center', marginTop: 8, backgroundColor: C.primaryTint, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 100, ...shadow.card },
  nearbyDot:       { width: 7, height: 7, borderRadius: 4, backgroundColor: C.primaryMid },
  nearbyText:      { fontSize: 12.5, fontWeight: '700', color: C.primary },

  // Bottom panel
  bottomPanel:     { position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 10 },
  panelCard:       { borderRadius: 24, borderBottomLeftRadius: 0, borderBottomRightRadius: 0 },
  panelHeader:     { marginBottom: 14 },
  panelTitle:      { fontSize: 19, fontWeight: '700', color: C.ink },
  panelSub:        { fontSize: 13.5, color: C.inkSoft, marginTop: 2 },
  catScroll:       { marginBottom: 14, marginHorizontal: -2 },
  catItem:         { alignItems: 'center', gap: 6, width: 70 },
  catIcon:         { width: 56, height: 56, borderRadius: 16, backgroundColor: C.primaryTint, alignItems: 'center', justifyContent: 'center' },
  catLabel:        { fontSize: 11.5, fontWeight: '600', color: C.inkSoft, textAlign: 'center', lineHeight: 14 },
  vehicleRow:      { flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 12, borderRadius: 14 },
  vehicleName:     { fontSize: 13, fontWeight: '700', color: C.ink },
  vehiclePlate:    { fontSize: 10.5, color: C.inkSoft, fontVariant: ['tabular-nums'], letterSpacing: 0.5 },
  changeText:      { fontSize: 12.5, fontWeight: '700', color: C.primary },
  mainCTA:         { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, height: 62, borderRadius: 18, backgroundColor: C.primary, ...shadow.cta },
  ctaText:         { fontSize: 18, fontWeight: '700', color: '#f4f0e4', letterSpacing: -0.1 },

  // Vehicle picker
  pickerScrim:     { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  pickerSheet:     { backgroundColor: C.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 36 },
  pickerGrab:      { width: 40, height: 4, borderRadius: 2, backgroundColor: C.line, alignSelf: 'center', marginBottom: 16 },
  pickerTitle:     { fontSize: 18, fontWeight: '700', color: C.ink, marginBottom: 14 },
  pickerRow:       { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13, borderRadius: 14, paddingHorizontal: 4 },
  pickerRowActive: { backgroundColor: C.primaryTint, paddingHorizontal: 10 },
  pickerName:      { fontSize: 14.5, fontWeight: '700', color: C.ink },
  pickerPlate:     { fontSize: 12, color: C.inkFaint, marginTop: 2, fontVariant: ['tabular-nums'] },
});
