import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TextInput, Pressable, StyleSheet, Dimensions,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { FontAwesome5 } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { C } from '../../constants/colors';

const { width: SCREEN_W } = Dimensions.get('window');
const BOX_W = Math.floor((SCREEN_W - 48 - 36) / 4);
const BOX_H = Math.round(BOX_W * 1.1);

const MOCK_GOOGLE_NAME = 'Demo User';

export function OTPScreen() {
  const router = useRouter();
  const { dialCode, phone, method, fromGoogle } = useLocalSearchParams<{
    dialCode: string;
    phone: string;
    method?: string;
    fromGoogle: string;
  }>();
  const { login } = useAuth();
  const isGoogle = fromGoogle === '1';
  const isWhatsApp = method === 'whatsapp';

  const [otp, setOtp] = useState('');
  const [secs, setSecs] = useState(28);
  const [proceeding, setProceeding] = useState(false);
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    const t = setInterval(() => setSecs(s => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 80);
  }, []);

  const handleChange = (v: string) => {
    const digits = v.replace(/\D/g, '').slice(0, 4);
    setOtp(digits);
    if (digits.length === 4 && !proceeding) {
      setProceeding(true);
      setTimeout(() => {
        if (isGoogle) {
          login({
            name: MOCK_GOOGLE_NAME,
            phone: `+${dialCode ?? '234'} ${phone ?? ''}`,
            email: '',
            isMechanic: false,
          });
        } else {
          router.push({
            pathname: '/(auth)/name',
            params: { dialCode: dialCode ?? '234', phone: phone ?? '' },
          });
        }
      }, 320);
    }
  };

  const displayPhone = phone && phone !== '0000000000'
    ? `+${dialCode ?? '234'} *** *** ${phone.slice(-4)}`
    : `+${dialCode ?? '234'} ***`;

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      {/* Back */}
      <Pressable style={styles.backBtn} onPress={() => router.back()}>
        <Ionicons name="arrow-back" size={24} color={C.ink} />
      </Pressable>

      <View style={styles.content}>
        <Text style={styles.heading}>Enter the code</Text>

        {/* Delivery method indicator */}
        <View style={styles.sentRow}>
          {isWhatsApp ? (
            <FontAwesome5 name="whatsapp" size={16} color="#25D366" />
          ) : (
            <Ionicons name="chatbubble-outline" size={16} color={C.inkSoft} />
          )}
          <Text style={styles.sub}>
            {isWhatsApp ? 'WhatsApp code sent to ' : 'SMS code sent to '}
            <Text style={styles.phone}>{displayPhone}</Text>
          </Text>
        </View>

        {/* OTP boxes */}
        <Pressable style={styles.boxRow} onPress={() => inputRef.current?.focus()}>
          {[0, 1, 2, 3].map(i => {
            const filled = !!otp[i];
            const active = i === otp.length && !proceeding;
            return (
              <View
                key={i}
                style={[
                  styles.box,
                  filled && styles.boxFilled,
                  active && styles.boxActive,
                  proceeding && otp.length === 4 && styles.boxDone,
                ]}
              >
                <Text style={[styles.boxDigit, !filled && styles.boxDigitEmpty]}>
                  {otp[i] || ''}
                </Text>
              </View>
            );
          })}
          <TextInput
            ref={inputRef}
            value={otp}
            onChangeText={handleChange}
            keyboardType="number-pad"
            maxLength={4}
            style={styles.hiddenInput}
            caretHidden
          />
        </Pressable>

        {/* Resend */}
        <View style={styles.resendRow}>
          {secs > 0 ? (
            <Text style={styles.resendText}>
              Resend code in <Text style={styles.resendTimer}>{secs}</Text>
            </Text>
          ) : (
            <Pressable onPress={() => setSecs(28)}>
              <Text style={[styles.resendText, { color: C.primary, fontWeight: '700' }]}>
                Resend code
              </Text>
            </Pressable>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root:          { flex: 1, backgroundColor: '#fff' },
  backBtn:       { padding: 20, paddingBottom: 8, alignSelf: 'flex-start' },
  content:       { paddingHorizontal: 24, paddingTop: 12 },

  heading:       { fontSize: 28, fontWeight: '800', letterSpacing: -0.6, color: C.ink, marginBottom: 12 },
  sentRow:       { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 32 },
  sub:           { fontSize: 15, color: C.inkSoft, flex: 1 },
  phone:         { fontWeight: '700', color: C.ink },

  boxRow:        { flexDirection: 'row', gap: 12, marginBottom: 24 },
  box:           {
    width: BOX_W, height: BOX_H,
    borderRadius: 14,
    backgroundColor: C.surface2,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: 'transparent',
  },
  boxFilled:     { backgroundColor: '#fff', borderColor: C.line },
  boxActive:     { borderColor: C.primary, backgroundColor: '#fff', shadowColor: C.primary, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.15, shadowRadius: 8, elevation: 2 },
  boxDone:       { borderColor: '#27ae60', backgroundColor: '#f0faf4' },
  boxDigit:      { fontSize: 28, fontWeight: '800', color: C.ink, fontVariant: ['tabular-nums'] },
  boxDigitEmpty: { color: 'transparent' },
  hiddenInput:   { position: 'absolute', opacity: 0, width: 1, height: 1 },

  resendRow:     { flexDirection: 'row' },
  resendText:    { fontSize: 14.5, color: C.inkSoft },
  resendTimer:   { fontWeight: '700', color: C.ink },
});
