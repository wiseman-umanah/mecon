import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView, TextInput, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CardView } from '../../../components/CardView';
import { Avatar } from '../../../components/Avatar';
import { C } from '../../../constants/colors';
import { CAT_MAP } from '../../../constants/data';
import { QUOTE_SEED, QUICK_PARTS, PLATFORM_FEE, naira } from '../../../constants/mechanic-data';
import { useMechJob } from '../../../context/MechJobContext';
import { haptic } from '../../../utils/haptics';
import type { QuoteItem } from '../../../constants/mechanic-data';

const ACCENT = '#e0611c';

export function MechEstimateScreen() {
  const router = useRouter();
  const { activeRequest, setQuote } = useMechJob();
  const [diagnosis, setDiagnosis] = useState('');
  const [items, setItems] = useState<QuoteItem[]>(QUOTE_SEED);
  const [newLabel, setNewLabel] = useState('');
  const [newAmt, setNewAmt] = useState('');
  const req = activeRequest;

  if (!req) return null;

  const cat = CAT_MAP[req.issue];
  const subtotal = items.reduce((s, i) => s + i.amount, 0);
  const fee = Math.round(subtotal * PLATFORM_FEE);
  const payout = subtotal - fee;

  const removeItem = (id: string) => setItems(prev => prev.filter(i => i.id !== id));

  const addItem = (label: string, amount: number) => {
    setItems(prev => [...prev, { id: Date.now().toString(), label, amount }]);
  };

  const addCustomItem = () => {
    const amt = parseInt(newAmt.replace(/\D/g, ''));
    if (!newLabel.trim() || !amt) {
      Alert.alert('Invalid item', 'Enter both a description and an amount.');
      return;
    }
    addItem(newLabel.trim(), amt);
    setNewLabel('');
    setNewAmt('');
  };

  const sendEstimate = () => {
    if (items.length === 0) {
      haptic.error();
      Alert.alert('No items', 'Add at least one line item before sending.');
      return;
    }
    haptic.success();
    setQuote({ total: subtotal, fee, payout });
    router.replace('/(mech)/flow/awaiting');
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      {/* header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={C.ink} />
        </Pressable>
        <Text style={styles.h1}>Send estimate</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* customer context */}
        <CardView style={styles.contextCard}>
          <Avatar letter={req.customer[0]} color={req.customerColor} size={40} radius={11} />
          <View style={{ flex: 1 }}>
            <Text style={styles.contextName}>{req.customer}</Text>
            <Text style={styles.contextMeta}>
              {cat?.label} · {req.vehicle.year} {req.vehicle.make} {req.vehicle.model}
            </Text>
          </View>
        </CardView>

        {/* diagnosis */}
        <Text style={styles.eyebrow}>Diagnosis notes</Text>
        <CardView style={{ padding: 4 }}>
          <TextInput
            style={styles.diagInput}
            placeholder="Describe what you found and what needs to be done…"
            placeholderTextColor={C.inkFaint}
            multiline
            numberOfLines={4}
            value={diagnosis}
            onChangeText={setDiagnosis}
            textAlignVertical="top"
          />
        </CardView>

        {/* line items */}
        <Text style={[styles.eyebrow, { marginTop: 18 }]}>Line items</Text>
        <CardView style={{ gap: 0, padding: 0, overflow: 'hidden' }}>
          {items.map((item, i) => (
            <View key={item.id}>
              {i > 0 && <View style={styles.itemDivider} />}
              <View style={styles.itemRow}>
                <Text style={styles.itemLabel} numberOfLines={1}>{item.label}</Text>
                <Text style={styles.itemAmt}>{naira(item.amount)}</Text>
                <Pressable onPress={() => removeItem(item.id)} style={styles.removeBtn} hitSlop={8}>
                  <Ionicons name="close-circle" size={20} color={C.inkFaint} />
                </Pressable>
              </View>
            </View>
          ))}

          {/* add custom row */}
          <View style={styles.itemDivider} />
          <View style={styles.addRow}>
            <TextInput
              style={styles.addLabel}
              placeholder="Add item…"
              placeholderTextColor={C.inkFaint}
              value={newLabel}
              onChangeText={setNewLabel}
            />
            <TextInput
              style={styles.addAmt}
              placeholder="₦ 0"
              placeholderTextColor={C.inkFaint}
              keyboardType="numeric"
              value={newAmt}
              onChangeText={setNewAmt}
            />
            <Pressable onPress={addCustomItem} style={styles.addBtn}>
              <Ionicons name="add" size={20} color="#fff" />
            </Pressable>
          </View>
        </CardView>

        {/* quick-add chips */}
        <Text style={[styles.eyebrow, { marginTop: 14 }]}>Quick add</Text>
        <View style={styles.chips}>
          {QUICK_PARTS.map(p => (
            <Pressable key={p.label} style={styles.chip} onPress={() => addItem(p.label, p.amount)}>
              <Ionicons name="add-circle-outline" size={14} color={C.primary} />
              <Text style={styles.chipText}>{p.label}</Text>
              <Text style={styles.chipAmt}>{naira(p.amount)}</Text>
            </Pressable>
          ))}
        </View>

        {/* totals */}
        <CardView style={[styles.totalsCard, { marginTop: 18 }]}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Subtotal</Text>
            <Text style={styles.totalVal}>{naira(subtotal)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Mecon fee (12%)</Text>
            <Text style={styles.totalValFee}>−{naira(fee)}</Text>
          </View>
          <View style={styles.dividerThick} />
          <View style={styles.totalRow}>
            <Text style={styles.totalLabelBold}>You receive</Text>
            <Text style={styles.totalValBold}>{naira(payout)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Customer pays</Text>
            <Text style={styles.totalVal}>{naira(subtotal)}</Text>
          </View>
        </CardView>
      </ScrollView>

      {/* send button */}
      <View style={styles.footer}>
        <Pressable style={styles.sendBtn} onPress={sendEstimate}>
          <Ionicons name="send" size={18} color="#fff" />
          <Text style={styles.sendBtnText}>Send estimate · {naira(subtotal)}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, paddingBottom: 8 },
  backBtn: { width: 36, height: 36, borderRadius: 11, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
  h1: { fontSize: 20, fontWeight: '700', color: C.ink },
  scroll: { padding: 16, paddingTop: 4, paddingBottom: 32 },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1.5, textTransform: 'uppercase', color: C.inkFaint, marginBottom: 8 },
  contextCard: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 18 },
  contextName: { fontSize: 15, fontWeight: '700', color: C.ink },
  contextMeta: { fontSize: 12.5, color: C.inkFaint, marginTop: 2 },
  diagInput: { fontSize: 14.5, color: C.ink, padding: 12, minHeight: 90 },
  itemDivider: { height: 1, backgroundColor: C.lineSoft, marginHorizontal: 14 },
  itemRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14 },
  itemLabel: { flex: 1, fontSize: 14.5, color: C.ink },
  itemAmt: { fontSize: 14.5, fontWeight: '700', color: C.ink, fontVariant: ['tabular-nums'] },
  removeBtn: { marginLeft: 2 },
  addRow: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, paddingHorizontal: 14 },
  addLabel: { flex: 1, fontSize: 14, color: C.ink, paddingVertical: 8 },
  addAmt: { width: 80, fontSize: 14, color: C.ink, fontVariant: ['tabular-nums'], textAlign: 'right' },
  addBtn: { width: 34, height: 34, borderRadius: 10, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: C.surface, borderRadius: 100, borderWidth: 1, borderColor: C.line, paddingHorizontal: 11, paddingVertical: 8 },
  chipText: { fontSize: 13, color: C.ink, fontWeight: '600' },
  chipAmt: { fontSize: 12.5, color: C.inkFaint, fontVariant: ['tabular-nums'] },
  totalsCard: { gap: 10 },
  totalRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  totalLabel: { fontSize: 14, color: C.inkSoft },
  totalVal: { fontSize: 14, fontWeight: '700', color: C.ink, fontVariant: ['tabular-nums'] },
  totalValFee: { fontSize: 14, fontWeight: '700', color: '#e74c3c', fontVariant: ['tabular-nums'] },
  dividerThick: { height: 1.5, backgroundColor: C.line, marginVertical: 4 },
  totalLabelBold: { fontSize: 16, fontWeight: '700', color: C.ink },
  totalValBold: { fontSize: 18, fontWeight: '800', color: C.primary, fontVariant: ['tabular-nums'] },
  footer: { padding: 16, paddingBottom: 32 },
  sendBtn: { height: 58, borderRadius: 16, backgroundColor: ACCENT, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  sendBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
});
