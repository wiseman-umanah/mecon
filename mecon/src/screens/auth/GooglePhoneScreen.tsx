import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, Pressable, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CountryPickerModal, NIGERIA } from '../../components/CountryPickerModal';
import { DeliveryMethodPicker } from '../../components/DeliveryMethodPicker';
import type { Country } from '../../components/CountryPickerModal';
import type { DeliveryMethod } from '../../components/DeliveryMethodPicker';
import { C } from '../../constants/colors';

export function GooglePhoneScreen() {
  const router = useRouter();
  const [country, setCountry] = useState<Country>(NIGERIA);
  const [phone, setPhone] = useState('');
  const [method, setMethod] = useState<DeliveryMethod>('whatsapp');
  const [pickerOpen, setPickerOpen] = useState(false);
  const inputRef = useRef<TextInput>(null);

  const digits = phone.replace(/\D/g, '').slice(0, 15);
  const canContinue = digits.length >= 6;

  const handleContinue = () => {
    if (!canContinue) return;
    router.push({
      pathname: '/(auth)/otp',
      params: {
        dialCode: country.countryCallingCode,
        phone: digits,
        method,
        fromGoogle: '1',
      },
    });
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
          {/* Back */}
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={C.ink} />
          </Pressable>

          {/* Heading */}
          <Text style={styles.heading}>Enter your number</Text>
          <Text style={styles.sub}>We'll send a code for verification</Text>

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
              keyboardType="number-pad"
              placeholder="Phone number"
              placeholderTextColor={C.inkFaint}
              style={styles.phoneInput}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={handleContinue}
            />
            {digits.length > 0 && (
              <Pressable onPress={() => setPhone('')} hitSlop={8}>
                <Ionicons name="close-circle" size={20} color={C.inkFaint} />
              </Pressable>
            )}
          </View>

          {/* Delivery method */}
          <DeliveryMethodPicker value={method} onChange={setMethod} />

          <View style={{ flex: 1, minHeight: 24 }} />

          {/* Continue */}
          <Pressable
            style={[styles.continueBtn, !canContinue && styles.continueBtnDisabled]}
            onPress={handleContinue}
            disabled={!canContinue}
          >
            <Text style={styles.continueBtnText}>Continue</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>

      <CountryPickerModal
        visible={pickerOpen}
        selected={country}
        onSelect={c => { setCountry(c); setPhone(''); inputRef.current?.focus(); }}
        onClose={() => setPickerOpen(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root:                 { flex: 1, backgroundColor: '#fff' },
  scroll:               { flexGrow: 1, paddingHorizontal: 24, paddingTop: 8, paddingBottom: 24 },

  backBtn:              { alignSelf: 'flex-start', marginBottom: 24 },
  heading:              { fontSize: 28, fontWeight: '800', letterSpacing: -0.6, color: C.ink, marginBottom: 6 },
  sub:                  { fontSize: 15, color: C.inkSoft, marginBottom: 24 },

  phoneBox:             { flexDirection: 'row', alignItems: 'center', height: 58, backgroundColor: C.surface, borderRadius: 14, borderWidth: 1.5, borderColor: C.line, paddingRight: 14, marginBottom: 16 },
  countryBtn:           { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, height: '100%' },
  flagEmoji:            { fontSize: 22 },
  dialCode:             { fontSize: 15, fontWeight: '700', color: C.ink, fontVariant: ['tabular-nums'] },
  phoneDivider:         { width: 1, height: 22, backgroundColor: C.line },
  phoneInput:           { flex: 1, paddingLeft: 12, fontSize: 17, fontWeight: '500', color: C.ink },

  continueBtn:          { height: 56, borderRadius: 14, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' },
  continueBtnDisabled:  { backgroundColor: C.line },
  continueBtnText:      { fontSize: 16, fontWeight: '700', color: '#fff' },
});
