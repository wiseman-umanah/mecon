import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Avatar } from '../../../components/Avatar';
import { AnimatedPressable } from '../../../components/AnimatedPressable';
import { C } from '../../../constants/colors';
import { ME, naira } from '../../../constants/mechanic-data';
import { useMechJob } from '../../../context/MechJobContext';
import { useToast } from '../../../context/ToastContext';
import { haptic } from '../../../utils/haptics';

export function MechCompleteScreen() {
  const router = useRouter();
  const { activeRequest, setActiveRequest, quote } = useMechJob();
  if (!quote) return null;
  const { showToast } = useToast();
  const [rating, setRating] = useState(0);
  const req = activeRequest;

  const handleRating = (n: number) => {
    haptic.light();
    setRating(n);
  };

  const handleDone = () => {
    haptic.success();
    if (rating > 0) showToast(`Thanks for rating ${req?.customer?.split(' ')[0]}!`);
    setActiveRequest(null);
    router.replace('/(mech)/(tabs)/');
  };

  return (
    <LinearGradient colors={['#0b95e8', '#075c97']} style={styles.root}>
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.center}>
          {/* wallet icon */}
          <View style={styles.walletCircle}>
            <Ionicons name="wallet" size={44} color="#fff" />
          </View>

          <Text style={styles.earnedLabel}>YOU EARNED</Text>
          <Text style={styles.earnedVal}>{naira(quote.payout)}</Text>
          <Text style={styles.earnedSub}>
            Job complete · {naira(quote.total)} from customer
          </Text>

          {/* breakdown */}
          <View style={styles.breakdown}>
            <View style={styles.breakRow}>
              <Text style={styles.breakLabel}>Customer paid</Text>
              <Text style={styles.breakVal}>{naira(quote.total)}</Text>
            </View>
            <View style={styles.breakRow}>
              <Text style={styles.breakLabel}>Mecon fee (12%)</Text>
              <Text style={[styles.breakVal, { color: 'rgba(255,255,255,0.6)' }]}>−{naira(quote.fee)}</Text>
            </View>
            <View style={[styles.breakRow, styles.breakRowHighlight]}>
              <Text style={[styles.breakLabel, { fontWeight: '700' }]}>Your wallet</Text>
              <Text style={[styles.breakVal, { fontWeight: '800' }]}>{naira(quote.payout)}</Text>
            </View>
          </View>

          {/* rate customer */}
          <Text style={styles.rateLabel}>Rate this customer</Text>
          {req && (
            <View style={styles.rateRow}>
              <Avatar letter={req.customer[0]} color={req.customerColor} size={40} radius={11} />
              <Text style={styles.rateName}>{req.customer}</Text>
              <View style={styles.stars}>
                {[1, 2, 3, 4, 5].map(n => (
                  <Pressable key={n} onPress={() => handleRating(n)} hitSlop={8}>
                    <Ionicons
                      name={n <= rating ? 'star' : 'star-outline'}
                      size={28}
                      color={n <= rating ? C.amber : 'rgba(255,255,255,0.4)'}
                    />
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          <AnimatedPressable style={styles.doneBtn} onPress={handleDone}>
            <Text style={styles.doneBtnText}>Back to dashboard</Text>
          </AnimatedPressable>

          <Text style={styles.walletNote}>
            Payout will appear in your wallet within minutes.
          </Text>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  safe: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28 },
  walletCircle: { width: 96, height: 96, borderRadius: 48, backgroundColor: '#e0611c', alignItems: 'center', justifyContent: 'center', marginBottom: 20, shadowColor: '#e0611c', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.5, shadowRadius: 40, elevation: 20 },
  earnedLabel: { fontSize: 12, fontWeight: '700', letterSpacing: 2, color: 'rgba(255,255,255,0.7)', textTransform: 'uppercase' },
  earnedVal: { fontSize: 52, fontWeight: '800', color: '#fff', fontVariant: ['tabular-nums'], marginTop: 4 },
  earnedSub: { fontSize: 14, color: 'rgba(255,255,255,0.7)', marginTop: 4, marginBottom: 24 },
  breakdown: { width: '100%', backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 16, overflow: 'hidden', marginBottom: 28 },
  breakRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 16 },
  breakRowHighlight: { backgroundColor: 'rgba(255,255,255,0.12)' },
  breakLabel: { fontSize: 14, color: 'rgba(255,255,255,0.8)' },
  breakVal: { fontSize: 15, fontWeight: '700', color: '#fff', fontVariant: ['tabular-nums'] },
  rateLabel: { fontSize: 13, fontWeight: '700', color: 'rgba(255,255,255,0.75)', letterSpacing: 0.5, marginBottom: 12 },
  rateRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 32 },
  rateName: { fontSize: 15, fontWeight: '700', color: '#fff', flex: 1 },
  stars: { flexDirection: 'row', gap: 4 },
  doneBtn: { width: '100%', height: 58, borderRadius: 16, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  doneBtnText: { fontSize: 16, fontWeight: '700', color: C.primary },
  walletNote: { fontSize: 12.5, color: 'rgba(255,255,255,0.55)', textAlign: 'center' },
});
