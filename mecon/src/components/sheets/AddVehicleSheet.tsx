import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ScrollView } from 'react-native';
import { Btn } from '../Btn';
import { C } from '../../constants/colors';
import type { Vehicle } from '../../constants/data';

type Props = {
  onClose: () => void;
  onAdd: (v: Vehicle) => void;
  vehicle?: Vehicle;
};

export function AddVehicleSheet({ onClose, onAdd, vehicle }: Props) {
  const editing = !!vehicle;
  const [f, setF] = useState({
    make: vehicle?.make ?? '',
    model: vehicle?.model ?? '',
    year: vehicle?.year?.toString() ?? '',
    plate: vehicle?.plate ?? '',
    color: vehicle?.color ?? '',
  });
  const set = (k: keyof typeof f) => (v: string) => setF(prev => ({ ...prev, [k]: v }));
  const ready = f.make.length > 0 && f.model.length > 0 && f.plate.length > 0;

  const handleAdd = () => {
    onAdd({
      id: vehicle?.id ?? 'v' + Date.now(),
      make: f.make,
      model: f.model,
      year: Number(f.year) || new Date().getFullYear(),
      plate: f.plate.toUpperCase(),
      color: f.color || '—',
      isDefault: vehicle?.isDefault ?? false,
    });
  };

  return (
    <View style={styles.overlay}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      <View style={styles.sheet}>
        <View style={styles.grab} />
        <Text style={styles.title}>{editing ? 'Edit vehicle' : 'Add a vehicle'}</Text>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.lab}>Make</Text>
              <View style={styles.input}>
                <TextInput value={f.make} onChangeText={set('make')} placeholder="Toyota" placeholderTextColor={C.inkFaint} style={styles.inp} />
              </View>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.lab}>Model</Text>
              <View style={styles.input}>
                <TextInput value={f.model} onChangeText={set('model')} placeholder="Camry" placeholderTextColor={C.inkFaint} style={styles.inp} />
              </View>
            </View>
          </View>
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.lab}>Year</Text>
              <View style={styles.input}>
                <TextInput value={f.year} onChangeText={v => set('year')(v.replace(/\D/g, '').slice(0, 4))} keyboardType="numeric" placeholder="2015" placeholderTextColor={C.inkFaint} style={[styles.inp, styles.mono]} />
              </View>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.lab}>Colour</Text>
              <View style={styles.input}>
                <TextInput value={f.color} onChangeText={set('color')} placeholder="Grey" placeholderTextColor={C.inkFaint} style={styles.inp} />
              </View>
            </View>
          </View>
          <Text style={styles.lab}>Plate number</Text>
          <View style={styles.input}>
            <TextInput value={f.plate} onChangeText={v => set('plate')(v.toUpperCase())} placeholder="LSR-238-KJA" placeholderTextColor={C.inkFaint} style={[styles.inp, styles.mono]} autoCapitalize="characters" />
          </View>
          <View style={{ marginTop: 20 }}>
            <Btn label={editing ? 'Save changes' : 'Save vehicle'} onPress={handleAdd} disabled={!ready} variant="primary" size="lg" full />
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'flex-end', backgroundColor: 'rgba(15,24,15,0.45)', zIndex: 50 },
  sheet: { backgroundColor: C.bg, borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 20, paddingBottom: 32, maxHeight: '80%' },
  grab: { width: 42, height: 5, borderRadius: 3, backgroundColor: C.line, alignSelf: 'center', marginBottom: 16 },
  title: { fontSize: 22, fontWeight: '700', color: C.ink, marginBottom: 16 },
  row: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  lab: { fontSize: 13, fontWeight: '600', color: C.inkSoft, marginBottom: 7, marginLeft: 2 },
  input: { height: 56, borderRadius: 15, backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.line, paddingHorizontal: 16, justifyContent: 'center', marginBottom: 12 },
  inp: { flex: 1, fontSize: 16, color: C.ink },
  mono: { fontVariant: ['tabular-nums'], letterSpacing: 1 },
});
