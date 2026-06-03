import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView, TextInput, StyleSheet, ActivityIndicator, LayoutAnimation } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CardView } from '../../components/CardView';
import { C } from '../../constants/colors';
import { ESTIMATE_ITEMS, SERVICE_FEE, naira } from '../../constants/data';
import { useJob } from '../../context/JobContext';

type Method = 'card' | 'transfer' | 'ussd';

export function PaymentScreen() {
  const router = useRouter();
  const { state, setStatus } = useJob();
  const [method, setMethod] = useState<Method>('card');
  const [paying, setPaying] = useState(false);
  const [promoOpen, setPromoOpen] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const PROMO_DISCOUNT = 500;

  const subtotal = ESTIMATE_ITEMS.reduce((s, i) => s + i.amount, 0);
  const discount = promoApplied ? PROMO_DISCOUNT : 0;
  const total = subtotal + SERVICE_FEE - discount;

  const applyPromo = () => {
    if (promoCode.trim().length >= 4) {
      setPromoApplied(true);
    }
  };

  const job = state.activeJob;
  const mechName = 'Emeka Okafor';

  const pay = () => {
    setPaying(true);
    setTimeout(() => {
      setStatus(5);
      router.replace('/(app)/flow/success');
    }, 1600);
  };

  const payBtnLabel = () => {
    if (paying) return '';
    if (method === 'transfer') return "I've sent the transfer";
    if (method === 'ussd') return 'I have dialled the code';
    return `Pay ${naira(total)}`;
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.topbar}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={22} color={C.ink} />
        </Pressable>
        <Text style={styles.h1}>Payment</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* amount card */}
        <View style={styles.amountCard}>
          <Text style={styles.amountLabel}>Amount due</Text>
          <Text style={styles.amountValue}>{naira(total)}</Text>
          <Text style={styles.amountSub}>to {mechName} · held in escrow</Text>
        </View>

        {/* method selector */}
        <View style={styles.seg}>
          {([['card', 'Card'], ['transfer', 'Transfer'], ['ussd', 'USSD']] as [Method, string][]).map(([k, l]) => (
            <Pressable key={k} style={[styles.segBtn, method === k && styles.segBtnActive]} onPress={() => setMethod(k)}>
              <Text style={[styles.segText, method === k && styles.segTextActive]}>{l}</Text>
            </Pressable>
          ))}
        </View>

        {/* card form */}
        {method === 'card' && (
          <View style={{ gap: 12 }}>
            <View>
              <Text style={styles.lab}>Card number</Text>
              <View style={styles.inputBox}>
                <Ionicons name="card-outline" size={20} color={C.inkFaint} />
                <TextInput defaultValue="5061 8800 0000 4471" style={[styles.inp, styles.mono]} />
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.lab}>Expiry</Text>
                <View style={styles.inputBox}>
                  <TextInput defaultValue="08/28" style={[styles.inp, styles.mono]} />
                </View>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.lab}>CVV</Text>
                <View style={styles.inputBox}>
                  <TextInput defaultValue="•••" style={[styles.inp, styles.mono]} secureTextEntry />
                </View>
              </View>
            </View>
            <View>
              <Text style={styles.lab}>Card holder</Text>
              <View style={styles.inputBox}>
                <TextInput defaultValue="ADAEZE OBI" style={styles.inp} autoCapitalize="characters" />
              </View>
            </View>
          </View>
        )}

        {/* transfer form */}
        {method === 'transfer' && (
          <CardView flat style={{ gap: 0 }}>
            <Text style={styles.transferNote}>
              Transfer exactly <Text style={[styles.mono, { color: C.ink, fontWeight: '700' }]}>{naira(total)}</Text> to this one-time account:
            </Text>
            <CardView inset style={{ marginTop: 12 }}>
              {([
                ['Bank', 'Wema Bank (Paystack-Titan)'],
                ['Account number', '9920 014 471'],
                ['Account name', 'MECON / Adaeze Obi'],
              ] as [string, string][]).map(([k, v]) => (
                <View key={k} style={styles.transferRow}>
                  <Text style={styles.transferKey}>{k}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Text style={styles.transferVal}>{v}</Text>
                    {k === 'Account number' && <Ionicons name="copy-outline" size={15} color={C.primary} />}
                  </View>
                </View>
              ))}
            </CardView>
            <Text style={styles.transferExpiry}>Account expires in 30:00. We'll confirm automatically.</Text>
          </CardView>
        )}

        {/* ussd form */}
        {method === 'ussd' && (
          <CardView flat style={{ gap: 0 }}>
            <Text style={styles.transferNote}>
              Dial this code from your registered phone to pay with your bank's USSD:
            </Text>
            <CardView inset style={{ marginTop: 12, alignItems: 'center', paddingVertical: 20 }}>
              <Text style={styles.ussdCode}>*737*000*{total}#</Text>
              <Text style={styles.ussdBank}>GTBank · *737#</Text>
            </CardView>
            <View style={styles.bankPills}>
              {['GTBank', 'Access', 'Zenith', 'UBA', 'First Bank'].map(b => (
                <View key={b} style={styles.bankPill}>
                  <Text style={styles.bankPillText}>{b}</Text>
                </View>
              ))}
            </View>
          </CardView>
        )}

        {/* promo code */}
        <Pressable
          style={styles.promoToggle}
          onPress={() => { LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut); setPromoOpen(o => !o); }}
        >
          <Ionicons name="pricetag-outline" size={16} color={promoApplied ? '#27ae60' : C.primary} />
          <Text style={[styles.promoToggleText, promoApplied && { color: '#27ae60' }]}>
            {promoApplied ? `Promo applied · −${naira(PROMO_DISCOUNT)}` : 'Have a promo code?'}
          </Text>
          {!promoApplied && <Ionicons name={promoOpen ? 'chevron-up' : 'chevron-down'} size={15} color={C.inkFaint} />}
        </Pressable>

        {promoOpen && !promoApplied && (
          <View style={styles.promoRow}>
            <TextInput
              style={styles.promoInput}
              placeholder="Enter code (e.g. MECON50)"
              placeholderTextColor={C.inkFaint}
              autoCapitalize="characters"
              value={promoCode}
              onChangeText={setPromoCode}
            />
            <Pressable style={[styles.promoBtn, promoCode.length < 4 && styles.promoBtnDisabled]} onPress={applyPromo} disabled={promoCode.length < 4}>
              <Text style={styles.promoBtnText}>Apply</Text>
            </Pressable>
          </View>
        )}

        {/* security badge */}
        <View style={styles.secureRow}>
          <Ionicons name="shield-checkmark-outline" size={15} color={C.inkFaint} />
          <Text style={styles.secureText}>Secured by Paystack · 256-bit encryption</Text>
        </View>
      </ScrollView>

      {/* footer */}
      <View style={styles.footer}>
        <Pressable style={[styles.payBtn, paying && styles.payBtnDisabled]} onPress={pay} disabled={paying}>
          {paying
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.payBtnText}>{payBtnLabel()}</Text>}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  topbar: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, paddingBottom: 8 },
  backBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
  h1: { fontSize: 20, fontWeight: '700', color: C.ink },
  scroll: { padding: 16, paddingTop: 8, paddingBottom: 24, gap: 16 },
  amountCard: { backgroundColor: C.primary, borderRadius: 18, padding: 22, alignItems: 'center' },
  amountLabel: { fontSize: 13, fontWeight: '600', color: 'rgba(242,239,227,0.8)' },
  amountValue: { fontSize: 38, fontWeight: '800', color: '#f2efe3', marginTop: 4, fontVariant: ['tabular-nums'] },
  amountSub: { fontSize: 12.5, color: 'rgba(242,239,227,0.8)', marginTop: 4 },
  seg: { flexDirection: 'row', backgroundColor: C.surface2, borderRadius: 14, padding: 4, gap: 4 },
  segBtn: { flex: 1, height: 40, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  segBtnActive: { backgroundColor: C.surface, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 3, elevation: 2 },
  segText: { fontSize: 14, fontWeight: '600', color: C.inkSoft },
  segTextActive: { color: C.ink, fontWeight: '700' },
  lab: { fontSize: 13, fontWeight: '600', color: C.inkSoft, marginBottom: 7, marginLeft: 2 },
  inputBox: { flexDirection: 'row', alignItems: 'center', height: 56, backgroundColor: C.surface, borderRadius: 15, borderWidth: 1.5, borderColor: C.line, paddingHorizontal: 16, gap: 10 },
  inp: { flex: 1, fontSize: 16, color: C.ink },
  mono: { fontVariant: ['tabular-nums'] },
  transferNote: { fontSize: 14, color: C.inkSoft, lineHeight: 21 },
  transferRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 7 },
  transferKey: { fontSize: 12.5, color: C.inkFaint },
  transferVal: { fontSize: 14, fontWeight: '700', color: C.ink, fontVariant: ['tabular-nums'] },
  transferExpiry: { fontSize: 12.5, color: C.inkFaint, marginTop: 10 },
  ussdCode: { fontSize: 26, fontWeight: '800', color: C.ink, letterSpacing: 1, fontVariant: ['tabular-nums'] },
  ussdBank: { fontSize: 12.5, color: C.inkFaint, marginTop: 6 },
  bankPills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  bankPill: { backgroundColor: C.surface2, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 100 },
  bankPillText: { fontSize: 12.5, fontWeight: '600', color: C.inkSoft },
  promoToggle: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 4 },
  promoToggleText: { fontSize: 14, fontWeight: '600', color: C.primary, flex: 1 },
  promoRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  promoInput: { flex: 1, height: 50, backgroundColor: C.surface, borderRadius: 13, borderWidth: 1.5, borderColor: C.line, paddingHorizontal: 14, fontSize: 15, fontWeight: '700', color: C.ink, letterSpacing: 1 },
  promoBtn: { height: 50, paddingHorizontal: 20, borderRadius: 13, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' },
  promoBtnDisabled: { backgroundColor: C.line },
  promoBtnText: { fontSize: 14.5, fontWeight: '700', color: '#fff' },
  secureRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
  secureText: { fontSize: 12.5, fontWeight: '600', color: C.inkFaint },
  footer: { padding: 16, borderTopWidth: 1.5, borderTopColor: C.line, backgroundColor: C.surface },
  payBtn: { height: 58, borderRadius: 16, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' },
  payBtnDisabled: { opacity: 0.7 },
  payBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
});
