import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, Pressable, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView,
  Animated, Easing,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FontAwesome5 } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CountryPickerModal, NIGERIA } from '../../components/CountryPickerModal';
import { DeliveryMethodPicker } from '../../components/DeliveryMethodPicker';
import type { Country } from '../../components/CountryPickerModal';
import type { DeliveryMethod } from '../../components/DeliveryMethodPicker';
import { C } from '../../constants/colors';

export function AuthEntryScreen() {
  const router = useRouter();
  const [country, setCountry] = useState<Country>(NIGERIA);
  const [phone, setPhone] = useState('');
  const [method, setMethod] = useState<DeliveryMethod>('whatsapp');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [methodVisible, setMethodVisible] = useState(false);
  const inputRef = useRef<TextInput>(null);
  const methodAnim = useRef(new Animated.Value(0)).current;

  const digits = phone.replace(/\D/g, '').slice(0, 15);
  const canContinue = digits.length >= 6 && methodVisible;

  // Reveal the delivery picker the first time the input is focused
  const handleFocus = () => {
    if (methodVisible) return;
    setMethodVisible(true);
    Animated.timing(methodAnim, {
      toValue: 1,
      duration: 260,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  };

  const handleSignIn = () => {
    if (!canContinue) return;
    router.push({
      pathname: '/(auth)/otp',
      params: {
        dialCode: country.countryCallingCode,
        phone: digits,
        method,
        fromGoogle: '0',
      },
    });
  };

  const handleGoogle = () => {
    router.push('/(auth)/google-phone');
  };

  const methodAnimStyle = {
    opacity: methodAnim,
    transform: [{
      translateY: methodAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [-10, 0],
      }),
    }],
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Logo */}
          <View style={styles.logoRow}>
            <View style={styles.logoBox}>
              <Ionicons name="construct" size={20} color="#fff" />
            </View>
            <Text style={styles.wordmark}>Mecon</Text>
          </View>

          {/* Heading */}
          <Text style={styles.heading}>Enter your number</Text>
          <Text style={styles.sub}>We'll send you a verification code</Text>

          {/* Phone input */}
          <View style={styles.phoneBox}>
            <Pressable
              style={styles.countryBtn}
              onPress={() => setPickerOpen(true)}
            >
              <Text style={styles.flagEmoji}>{country.flag}</Text>
              <Text style={styles.dialCode}>+{country.countryCallingCode}</Text>
              <Ionicons name="chevron-down" size={14} color={C.inkFaint} />
            </Pressable>
            <View style={styles.phoneDivider} />
            <TextInput
              ref={inputRef}
              value={digits}
              onChangeText={v => setPhone(v.replace(/\D/g, '').slice(0, 15))}
              onFocus={handleFocus}
              keyboardType="number-pad"
              placeholder="Phone number"
              placeholderTextColor={C.inkFaint}
              style={styles.phoneInput}
              returnKeyType="done"
              onSubmitEditing={handleSignIn}
            />
            {digits.length > 0 && (
              <Pressable onPress={() => setPhone('')} hitSlop={8}>
                <Ionicons name="close-circle" size={20} color={C.inkFaint} />
              </Pressable>
            )}
          </View>

          {/* Delivery method — slides down on first focus */}
          {methodVisible && (
            <Animated.View style={[styles.methodWrapper, methodAnimStyle]}>
              <DeliveryMethodPicker value={method} onChange={setMethod} />
            </Animated.View>
          )}

          {/* Sign In button */}
          <Pressable
            style={[styles.signInBtn, !canContinue && styles.signInBtnDisabled]}
            onPress={handleSignIn}
            disabled={!canContinue}
          >
            <Text style={styles.signInBtnText}>Sign In</Text>
          </Pressable>

          {/* OR divider */}
          <View style={styles.orRow}>
            <View style={styles.orLine} />
            <Text style={styles.orText}>OR</Text>
            <View style={styles.orLine} />
          </View>

          {/* Continue with Google */}
          <Pressable style={styles.googleBtn} onPress={handleGoogle}>
            <FontAwesome5 name="google" size={16} color="#4285F4" />
            <Text style={styles.googleBtnText}>Continue with Google</Text>
          </Pressable>

          <View style={{ flex: 1, minHeight: 40 }} />

          {/* Terms */}
          <Text style={styles.terms}>
            By signing up, you agree to our{' '}
            <Text style={styles.termsLink}>Terms & Conditions</Text>
            {' '}and{' '}
            <Text style={styles.termsLink}>Privacy Policy</Text>
          </Text>

          {/* Mechanic link */}
          <Pressable
            style={styles.mechLink}
            onPress={() => router.push('/(auth)/mech-onboarding')}
          >
            <Text style={styles.mechLinkText}>
              Are you a mechanic?{' '}
              <Text style={{ color: C.primary, fontWeight: '700' }}>Sign in to work →</Text>
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>

      <CountryPickerModal
        visible={pickerOpen}
        selected={country}
        onSelect={c => {
          setCountry(c);
          setPhone('');
          inputRef.current?.focus();
        }}
        onClose={() => setPickerOpen(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root:              { flex: 1, backgroundColor: '#fff' },
  scroll:            { flexGrow: 1, paddingHorizontal: 24, paddingTop: 20, paddingBottom: 24 },

  logoRow:           { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 44 },
  logoBox:           { width: 36, height: 36, borderRadius: 10, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' },
  wordmark:          { fontSize: 18, fontWeight: '800', letterSpacing: -0.4, color: C.ink },

  heading:           { fontSize: 28, fontWeight: '800', letterSpacing: -0.6, color: C.ink, marginBottom: 6 },
  sub:               { fontSize: 15, color: C.inkSoft, marginBottom: 28 },

  phoneBox:          { flexDirection: 'row', alignItems: 'center', height: 58, backgroundColor: C.surface, borderRadius: 14, borderWidth: 1.5, borderColor: C.line, paddingRight: 14, marginBottom: 14 },
  countryBtn:        { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, height: '100%' },
  flagEmoji:         { fontSize: 22 },
  dialCode:          { fontSize: 15, fontWeight: '700', color: C.ink, fontVariant: ['tabular-nums'] },
  phoneDivider:      { width: 1, height: 22, backgroundColor: C.line },
  phoneInput:        { flex: 1, paddingLeft: 12, fontSize: 17, fontWeight: '500', color: C.ink },

  methodWrapper:     { marginBottom: 14 },

  signInBtn:         { height: 56, borderRadius: 14, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  signInBtnDisabled: { backgroundColor: C.line },
  signInBtnText:     { fontSize: 16, fontWeight: '700', color: '#fff' },

  orRow:             { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  orLine:            { flex: 1, height: 1, backgroundColor: C.line },
  orText:            { fontSize: 13, fontWeight: '600', color: C.inkFaint },

  googleBtn:         { height: 56, borderRadius: 14, borderWidth: 1.5, borderColor: C.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, backgroundColor: '#fff' },
  googleBtnText:     { fontSize: 15, fontWeight: '600', color: C.ink },

  terms:             { fontSize: 12, color: C.inkFaint, textAlign: 'center', lineHeight: 18, marginBottom: 12 },
  termsLink:         { color: C.primary, fontWeight: '600' },
  mechLink:          { alignItems: 'center', paddingVertical: 4 },
  mechLinkText:      { fontSize: 13.5, color: C.inkSoft, textAlign: 'center' },
});
