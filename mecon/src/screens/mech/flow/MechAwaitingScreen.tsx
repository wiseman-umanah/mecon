import React, { useState, useEffect, useRef } from 'react';
import { View, Text, Pressable, StyleSheet, Animated, Easing, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CardView } from '../../../components/CardView';
import { C } from '../../../constants/colors';
import { naira } from '../../../constants/mechanic-data';
import { useMechJob } from '../../../context/MechJobContext';

const ACCENT = '#e0611c';

export function MechAwaitingScreen() {
  const router = useRouter();
  const { quote } = useMechJob();
  if (!quote) return null;
  const [approved, setApproved] = useState(false);

  // pulsing rings animation
  const ring1 = useRef(new Animated.Value(0)).current;
  const ring2 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const pulse = (anim: Animated.Value, delay: number) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim, {
            toValue: 1,
            duration: 1600,
            easing: Easing.out(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(anim, { toValue: 0, duration: 0, useNativeDriver: true }),
        ])
      ).start();

    pulse(ring1, 0);
    pulse(ring2, 800);
  }, []);

  // auto-approve after 2.6 s
  useEffect(() => {
    const t = setTimeout(() => setApproved(true), 2600);
    return () => clearTimeout(t);
  }, []);

  const startJob = () => {
    router.replace('/(mech)/flow/working');
  };

  const ringStyle = (anim: Animated.Value) => ({
    transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [1, 2.2] }) }],
    opacity: anim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.5, 0.2, 0] }),
  });

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      {/* topbar */}
      <View style={styles.topbar}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={22} color={C.ink} />
        </Pressable>
        <Text style={styles.topTitle}>Estimate sent</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* waiting / approved illustration */}
        <View style={styles.center}>
          {!approved ? (
            <>
              <View style={styles.ringWrap}>
                <Animated.View style={[styles.ring, ringStyle(ring1)]} />
                <Animated.View style={[styles.ring, ringStyle(ring2)]} />
                <View style={styles.iconCircle}>
                  <Ionicons name="time-outline" size={38} color={C.primary} />
                </View>
              </View>
              <Text style={styles.waitTitle}>Waiting for {'\n'}customer approval</Text>
              <Text style={styles.waitSub}>
                Your estimate of{' '}
                <Text style={{ fontWeight: '700', color: C.ink }}>{naira(quote.total)}</Text>{' '}
                has been sent. You'll be notified when they respond.
              </Text>
            </>
          ) : (
            <>
              <View style={[styles.iconCircle, styles.iconCircleGreen]}>
                <Ionicons name="checkmark" size={42} color="#fff" />
              </View>
              <Text style={styles.approvedTitle}>Estimate approved!</Text>
              <Text style={styles.approvedSub}>
                The customer accepted and payment is held securely until you finish.
              </Text>
            </>
          )}
        </View>

        {/* quote breakdown card */}
        <CardView style={styles.quoteCard}>
          <View style={styles.quoteRow}>
            <Text style={styles.quoteLabel}>Customer pays</Text>
            <Text style={styles.quoteVal}>{naira(quote.total)}</Text>
          </View>
          <View style={styles.quoteDash} />
          <View style={styles.quoteRow}>
            <Text style={styles.quoteLabel}>Mecon fee (12%)</Text>
            <Text style={[styles.quoteVal, { color: '#e74c3c' }]}>−{naira(quote.fee)}</Text>
          </View>
          <View style={styles.quoteDash} />
          <View style={styles.quoteRow}>
            <Text style={styles.quoteLabelBold}>Your payout</Text>
            <Text style={styles.quoteValBold}>{naira(quote.payout)}</Text>
          </View>
        </CardView>
      </ScrollView>

      {/* footer CTA */}
      <View style={styles.footer}>
        <Pressable
          style={[styles.startBtn, !approved && styles.startBtnWaiting]}
          onPress={approved ? startJob : undefined}
        >
          {approved
            ? <><Ionicons name="play" size={20} color="#fff" /><Text style={styles.startBtnText}>Start the job</Text></>
            : <Text style={styles.startBtnText}>Waiting for approval…</Text>
          }
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root:            { flex: 1, backgroundColor: C.bg },
  topbar:          { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, paddingBottom: 8 },
  backBtn:         { width: 42, height: 42, borderRadius: 21, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
  topTitle:        { fontSize: 20, fontWeight: '700', color: C.ink },
  scroll:          { padding: 20, paddingTop: 8, paddingBottom: 24 },
  center:          { alignItems: 'center', paddingVertical: 32 },
  ringWrap:        { width: 120, height: 120, alignItems: 'center', justifyContent: 'center', marginBottom: 28 },
  ring:            { position: 'absolute', width: 100, height: 100, borderRadius: 50, backgroundColor: C.primaryTint },
  iconCircle:      { width: 88, height: 88, borderRadius: 44, backgroundColor: C.primaryTint, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  iconCircleGreen: { backgroundColor: '#27ae60' },
  waitTitle:       { fontSize: 22, fontWeight: '700', color: C.ink, textAlign: 'center', marginBottom: 10, lineHeight: 30 },
  waitSub:         { fontSize: 14.5, color: C.inkSoft, textAlign: 'center', lineHeight: 22 },
  approvedTitle:   { fontSize: 24, fontWeight: '800', color: C.ink, textAlign: 'center', marginBottom: 10 },
  approvedSub:     { fontSize: 14.5, color: C.inkSoft, textAlign: 'center', lineHeight: 22 },
  quoteCard:       { gap: 0 },
  quoteRow:        { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 14 },
  quoteDash:       { height: 1.5, borderWidth: 1, borderColor: C.line, borderStyle: 'dashed' },
  quoteLabel:      { fontSize: 14, color: C.inkSoft },
  quoteVal:        { fontSize: 15, fontWeight: '700', color: C.ink, fontVariant: ['tabular-nums'] },
  quoteLabelBold:  { fontSize: 15, fontWeight: '700', color: C.ink },
  quoteValBold:    { fontSize: 22, fontWeight: '800', color: C.primary, fontVariant: ['tabular-nums'] },
  footer:          { padding: 16, paddingBottom: 32, borderTopWidth: 1.5, borderTopColor: C.line, backgroundColor: C.surface },
  startBtn:        { height: 58, borderRadius: 16, backgroundColor: ACCENT, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  startBtnWaiting: { backgroundColor: C.line },
  startBtnText:    { fontSize: 16, fontWeight: '700', color: '#fff' },
});
