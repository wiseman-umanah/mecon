import React, { useState, useRef } from 'react';
import {
  View, Text, TextInput, Pressable, StyleSheet,
  KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { C } from '../../constants/colors';

export function NameScreen() {
  const router = useRouter();
  const { dialCode, phone } = useLocalSearchParams<{ dialCode: string; phone: string }>();
  const { login } = useAuth();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const lastNameRef = useRef<TextInput>(null);

  const canContinue = firstName.trim().length > 0;

  const handleContinue = () => {
    if (!canContinue) return;
    const name = [firstName.trim(), lastName.trim()].filter(Boolean).join(' ');
    login({
      name,
      phone: phone ? `+${dialCode ?? '234'} ${phone}` : '',
      email: '',
      isMechanic: false,
    });
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={C.ink} />
        </Pressable>

        <View style={styles.content}>
          <Text style={styles.heading}>What do we call you?</Text>
          <Text style={styles.sub}>Tell us your name to get started.</Text>

          {/* First name */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>First name</Text>
            <TextInput
              value={firstName}
              onChangeText={setFirstName}
              placeholder="Adaeze"
              placeholderTextColor={C.inkFaint}
              style={[styles.input, firstName.length > 0 && styles.inputFilled]}
              autoCapitalize="words"
              autoFocus
              returnKeyType="next"
              onSubmitEditing={() => lastNameRef.current?.focus()}
            />
          </View>

          {/* Last name */}
          <View style={styles.fieldGroup}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>Last name</Text>
              <Text style={styles.optional}>optional</Text>
            </View>
            <TextInput
              ref={lastNameRef}
              value={lastName}
              onChangeText={setLastName}
              placeholder="Obi"
              placeholderTextColor={C.inkFaint}
              style={[styles.input, lastName.length > 0 && styles.inputFilled]}
              autoCapitalize="words"
              returnKeyType="done"
              onSubmitEditing={handleContinue}
            />
          </View>

          {/* Continue */}
          <Pressable
            style={[styles.continueBtn, !canContinue && styles.continueBtnDisabled]}
            onPress={handleContinue}
            disabled={!canContinue}
          >
            <Text style={styles.continueBtnText}>Continue</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root:                { flex: 1, backgroundColor: '#fff' },
  backBtn:             { padding: 20, paddingBottom: 8, alignSelf: 'flex-start' },
  content:             { paddingHorizontal: 24, paddingTop: 12 },

  heading:             { fontSize: 28, fontWeight: '800', letterSpacing: -0.6, color: C.ink, marginBottom: 8 },
  sub:                 { fontSize: 15, color: C.inkSoft, marginBottom: 32 },

  fieldGroup:          { marginBottom: 18 },
  labelRow:            { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  label:               { fontSize: 13.5, fontWeight: '600', color: C.inkSoft, marginBottom: 8 },
  optional:            { fontSize: 12, color: C.inkFaint, backgroundColor: C.surface2, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 100 },
  input:               { height: 56, borderRadius: 14, borderWidth: 1.5, borderColor: C.line, paddingHorizontal: 16, fontSize: 16, color: C.ink, backgroundColor: C.surface },
  inputFilled:         { borderColor: C.primary },

  continueBtn:         { height: 56, borderRadius: 14, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  continueBtnDisabled: { backgroundColor: C.line },
  continueBtnText:     { fontSize: 16, fontWeight: '700', color: '#fff' },
});
