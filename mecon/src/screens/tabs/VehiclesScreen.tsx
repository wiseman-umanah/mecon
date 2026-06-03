import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CardView } from '../../components/CardView';
import { AddVehicleSheet } from '../../components/sheets/AddVehicleSheet';
import { C, shadow } from '../../constants/colors';
import { useVehicles } from '../../context/VehiclesContext';
import { useToast } from '../../context/ToastContext';
import { haptic } from '../../utils/haptics';
import type { Vehicle } from '../../constants/data';

export function VehiclesScreen() {
  const router = useRouter();
  const { vehicles, addVehicle, saveVehicle, setDefault } = useVehicles();
  const { showToast } = useToast();
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Vehicle | null>(null);

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.topbar}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={22} color={C.ink} />
        </Pressable>
        <Text style={styles.h1}>My Vehicles</Text>
        <Pressable style={styles.addBtn} onPress={() => setAdding(true)}>
          <Ionicons name="add" size={22} color="#fff" />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {vehicles.map(v => (
          <CardView key={v.id} padding={0} style={[styles.card, v.isDefault && styles.cardDefault]}>
            <View style={styles.cardBody}>
              <View style={styles.carIcon}>
                <Ionicons name="car-outline" size={28} color={C.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.cardTop}>
                  <Text style={styles.carName}>{v.make} {v.model}</Text>
                  {v.isDefault && (
                    <View style={styles.defaultBadge}>
                      <Ionicons name="checkmark" size={12} color={C.primary} />
                      <Text style={styles.defaultText}>Default</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.carMeta}>{v.year} · {v.color}</Text>
                <View style={styles.plateBadge}>
                  <Text style={styles.plateText}>{v.plate}</Text>
                </View>
              </View>
            </View>
            <View style={styles.actions}>
              {!v.isDefault && (
                <>
                  <Pressable onPress={() => setDefault(v.id)} style={styles.actionBtn}>
                    <Text style={[styles.actionText, { color: C.primary }]}>Set as default</Text>
                  </Pressable>
                  <View style={styles.actionDiv} />
                </>
              )}
              <Pressable style={styles.actionBtn} onPress={() => setEditing(v)}>
                <Ionicons name="create-outline" size={16} color={C.inkSoft} />
                <Text style={styles.actionText}>Edit</Text>
              </Pressable>
            </View>
          </CardView>
        ))}

        <Pressable style={styles.addMoreBtn} onPress={() => setAdding(true)}>
          <Ionicons name="add" size={20} color={C.inkSoft} />
          <Text style={styles.addMoreText}>Add another vehicle</Text>
        </Pressable>
      </ScrollView>

      {adding && (
        <AddVehicleSheet
          onClose={() => setAdding(false)}
          onAdd={v => { haptic.success(); addVehicle(v); setAdding(false); showToast(`${v.make} ${v.model} added`); }}
        />
      )}
      {editing && (
        <AddVehicleSheet
          vehicle={editing}
          onClose={() => setEditing(null)}
          onAdd={v => { haptic.light(); saveVehicle(v); setEditing(null); showToast('Vehicle updated'); }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  topbar:  { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, paddingBottom: 8 },
  backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
  h1:      { flex: 1, fontSize: 22, fontWeight: '700', color: C.ink },
  addBtn:  { width: 42, height: 42, borderRadius: 21, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center', ...shadow.cta },
  scroll: { padding: 16, paddingTop: 8, paddingBottom: 32, gap: 12 },
  card: { overflow: 'hidden' },
  cardDefault: { borderWidth: 1.5, borderColor: C.primary },
  cardBody: { flexDirection: 'row', gap: 14, padding: 16 },
  carIcon: { width: 56, height: 56, borderRadius: 14, backgroundColor: C.primaryTint, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flex: 1 },
  carName: { fontSize: 16, fontWeight: '700', color: C.ink },
  defaultBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: C.primaryTint, paddingHorizontal: 9, paddingVertical: 3, borderRadius: 100 },
  defaultText: { fontSize: 12, fontWeight: '700', color: C.primary },
  carMeta: { fontSize: 12.5, color: C.inkFaint, marginTop: 3 },
  plateBadge: { marginTop: 8, backgroundColor: C.surface2, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, alignSelf: 'flex-start' },
  plateText: { fontSize: 14, fontWeight: '700', fontVariant: ['tabular-nums'], letterSpacing: 1, color: C.ink },
  actions: { flexDirection: 'row', borderTopWidth: 1.5, borderTopColor: C.lineSoft },
  actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, padding: 13 },
  actionText: { fontSize: 13.5, fontWeight: '700', color: C.inkSoft },
  actionDiv: { width: 1.5, backgroundColor: C.lineSoft },
  addMoreBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 54, borderRadius: 16, borderWidth: 1.5, borderColor: C.line, borderStyle: 'dashed' },
  addMoreText: { fontSize: 15, fontWeight: '600', color: C.inkSoft },
});
