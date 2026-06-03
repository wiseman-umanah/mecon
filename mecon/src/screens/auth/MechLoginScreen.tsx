import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, Pressable,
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
import { ME } from '../../constants/mechanic-data';
import { C } from '../../constants/colors';

const ACCENT = '#e0611c';

export function MechLoginScreen() {
  const router = useRouter();
  const { login } = useAuth();
  const [otp, setOtp] = useState('');
  const [secs, setSecs] = useState(28);
  const otpRef = useRef<TextInput>(null);

  // Countdown timer
  useEffect(() => {
    setSecs(28);
    const t = setInterval(() => setSecs(s => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, []);

  // Auto-focus OTP input on mount
  useEffect(() => {
    setTimeout(() => otpRef.current?.focus(), 100);
  }, []);

  const handleStart = () => {
    login({
      name: ME.name,
      phone: ME.phone,
      email: MOCK_USER.email,
      isMechanic: true,
    });
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <AuthBackground />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.topbar}>
          <Pressable style={styles.back} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={22} color={C.ink} />
          </Pressable>
        </View>

        <View style={styles.content}>
          {/* Mechanic identity pill */}
          <View style={styles.mechPill}>
            <View style={styles.mechAvatar}>
              <Text style={styles.mechAvatarLetter}>{ME.name[0]}</Text>
            </View>
            <View>
              <Text style={styles.mechName}>{ME.name}</Text>
              <Text style={styles.mechShop}>{ME.shop}</Text>
            </View>
          </View>

          <Text style={styles.h1}>Verify it's you</Text>
          <Text style={styles.sub}>
            Code sent to{' '}
            <Text style={styles.mono}>{ME.phone}</Text>
          </Text>

          {/* OTP input — tap boxes to focus hidden input */}
          <Pressable onPress={() => otpRef.current?.focus()} style={styles.otpWrap}>
            <OTPBoxes value={otp} />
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
                Resend code in{' '}
                <Text style={styles.mono}>0:{String(secs).padStart(2, '0')}</Text>
              </Text>
            ) : (
              <Pressable onPress={() => setSecs(28)}>
                <Text style={[styles.resendText, { color: ACCENT, fontWeight: '700' }]}>
                  Resend code
                </Text>
              </Pressable>
            )}
          </View>

          <Btn
            label="Start working"
            onPress={handleStart}
            disabled={otp.length < 4}
            variant="primary"
            size="lg"
            full
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root:         { flex: 1, backgroundColor: C.bg },
  topbar:       { padding: 16, paddingBottom: 0 },
  back:         { width: 42, height: 42, borderRadius: 21, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center' },
  content:      { flex: 1, padding: 20, paddingTop: 8 },

  mechPill:     { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.surface, borderRadius: 16, padding: 12, marginBottom: 28, borderWidth: 1.5, borderColor: C.line },
  mechAvatar:   { width: 44, height: 44, borderRadius: 13, backgroundColor: '#0e1726', alignItems: 'center', justifyContent: 'center' },
  mechAvatarLetter: { fontSize: 18, fontWeight: '800', color: '#fff' },
  mechName:     { fontSize: 15, fontWeight: '700', color: C.ink },
  mechShop:     { fontSize: 12.5, color: C.inkFaint, marginTop: 2 },

  h1:           { fontSize: 30, fontWeight: '800', letterSpacing: -0.8, color: C.ink, marginBottom: 8 },
  sub:          { fontSize: 15.5, color: C.inkSoft, lineHeight: 22, marginBottom: 28 },

  otpWrap:      { marginBottom: 20 },
  hiddenInput:  { position: 'absolute', opacity: 0, width: 1, height: 1 },
  resendRow:    { marginBottom: 28 },
  resendText:   { fontSize: 14, color: C.inkSoft },
  mono:         { fontVariant: ['tabular-nums'], fontWeight: '700', color: C.ink },
});
