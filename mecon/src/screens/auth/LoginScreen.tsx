import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, Pressable, ScrollView,
  TextInput, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { OTPBoxes } from '../../components/OTPBoxes';
import { AuthBackground } from '../../components/AuthBackground';
import { Btn } from '../../components/Btn';
import { useAuth } from '../../context/AuthContext';
import { MOCK_USER } from '../../constants/data';
import { C } from '../../constants/colors';

export function LoginScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [secs, setSecs] = useState(28);
  const otpRef = useRef<TextInput>(null);

  // OTP countdown
  useEffect(() => {
    if (step !== 'otp') return;
    setSecs(28);
    const t = setInterval(() => setSecs(s => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [step]);

  // Focus the hidden OTP input as soon as the OTP step mounts
  useEffect(() => {
    if (step === 'otp') {
      setTimeout(() => otpRef.current?.focus(), 100);
    }
  }, [step]);

  const fmtPhone = (p: string) => {
    const d = p.slice(0, 10);
    return [d.slice(0, 3), d.slice(3, 6), d.slice(6, 10)].filter(Boolean).join(' ');
  };

  const handleVerify = () => {
    login({ name: MOCK_USER.name, phone: '+234 ' + fmtPhone(phone), email: MOCK_USER.email, isMechanic: false });
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <AuthBackground />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.topbar}>
          <Pressable
            style={styles.back}
            onPress={() => step === 'otp' ? setStep('phone') : router.back()}
          >
            <Ionicons name="chevron-back" size={22} color={C.ink} />
          </Pressable>
        </View>

        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          {/* ── Phone step ─────────────────────────────── */}
          {step === 'phone' && (
            <>
              <Text style={styles.h1}>Welcome back</Text>
              <Text style={styles.sub}>
                Enter your phone number. We'll text you a verification code.
              </Text>

              {/* Phone input — native number keyboard */}
              <View style={styles.phoneInput}>
                <Text style={styles.prefix}>🇳🇬 +234</Text>
                <View style={styles.divider} />
                <TextInput
                  value={fmtPhone(phone)}
                  onChangeText={v => setPhone(v.replace(/\D/g, '').slice(0, 10))}
                  keyboardType="number-pad"
                  placeholder="801 234 5678"
                  placeholderTextColor={C.inkFaint}
                  style={styles.phoneDigits}
                  autoFocus
                  returnKeyType="done"
                />
              </View>

              <Btn
                label="Send code"
                onPress={() => setStep('otp')}
                disabled={phone.length < 10}
                variant="primary"
                size="lg"
                full
              />
            </>
          )}

          {/* ── OTP step ───────────────────────────────── */}
          {step === 'otp' && (
            <>
              <Text style={styles.h1}>Enter code</Text>
              <Text style={styles.sub}>
                Sent to <Text style={styles.mono}>+234 {fmtPhone(phone)}</Text>
              </Text>

              {/* Tap the boxes to re-focus the hidden input */}
              <Pressable onPress={() => otpRef.current?.focus()} style={styles.otpWrap}>
                <OTPBoxes value={otp} />
                {/* Hidden TextInput drives the OTP value */}
                <TextInput
                  ref={otpRef}
                  value={otp}
                  onChangeText={v => setOtp(v.replace(/\D/g, '').slice(0, 4))}
                  keyboardType="number-pad"
                  maxLength={4}
                  style={styles.hiddenInput}
                  caretHidden
                />
              </Pressable>

              <View style={styles.resendRow}>
                {secs > 0 ? (
                  <Text style={styles.resendText}>
                    Resend code in <Text style={styles.mono}>0:{String(secs).padStart(2, '0')}</Text>
                  </Text>
                ) : (
                  <Pressable onPress={() => setSecs(28)}>
                    <Text style={[styles.resendText, { color: C.primary, fontWeight: '700' }]}>
                      Resend code
                    </Text>
                  </Pressable>
                )}
              </View>

              <Btn
                label="Verify & continue"
                onPress={handleVerify}
                disabled={otp.length < 4}
                variant="primary"
                size="lg"
                full
              />
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root:        { flex: 1, backgroundColor: C.bg },
  topbar:      { padding: 16, paddingBottom: 0 },
  back:        { width: 42, height: 42, borderRadius: 21, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center' },
  scroll:      { padding: 20, paddingTop: 8, paddingBottom: 32 },
  h1:          { fontSize: 30, fontWeight: '800', letterSpacing: -0.8, color: C.ink, marginBottom: 8 },
  sub:         { fontSize: 15.5, color: C.inkSoft, lineHeight: 22, marginBottom: 28 },

  // Phone input
  phoneInput:  { flexDirection: 'row', alignItems: 'center', height: 64, backgroundColor: C.surface, borderRadius: 15, borderWidth: 1.5, borderColor: C.line, paddingHorizontal: 16, gap: 12, marginBottom: 24 },
  prefix:      { fontSize: 18, fontWeight: '700', color: C.inkSoft },
  divider:     { width: 1, height: 26, backgroundColor: C.line },
  phoneDigits: { flex: 1, fontSize: 22, fontWeight: '700', color: C.ink, fontVariant: ['tabular-nums'], letterSpacing: 1 },

  // OTP
  otpWrap:     { marginBottom: 20 },
  hiddenInput: { position: 'absolute', opacity: 0, width: 1, height: 1 },
  resendRow:   { marginBottom: 28 },
  resendText:  { fontSize: 14, color: C.inkSoft },
  mono:        { fontVariant: ['tabular-nums'], fontWeight: '700', color: C.ink },
});
