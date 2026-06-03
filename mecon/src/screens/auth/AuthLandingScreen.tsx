import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuthBackground } from '../../components/AuthBackground';
import { Btn } from '../../components/Btn';
import { C, shadow } from '../../constants/colors';

export function AuthLandingScreen() {
  const router = useRouter();
  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <AuthBackground />
      <View style={styles.center}>
        <View style={styles.logo}>
          <Ionicons name="construct" size={40} color="#fff" />
        </View>
        <Text style={styles.wordmark}>Mecon</Text>
        <Text style={styles.eyebrow}>Verified mechanics · on demand</Text>
        <Text style={styles.tagline}>
          Broken down? Get a trusted mechanic to your exact location, fast — and track them the whole way.
        </Text>
      </View>

      <View style={styles.actions}>
        <Btn
          label="Create account"
          onPress={() => router.push('/(auth)/signup')}
          variant="primary"
          size="lg"
          full
        />
        <Btn
          label="I already have an account"
          onPress={() => router.push('/(auth)/login')}
          variant="ghost"
          size="lg"
          full
        />
        <Pressable onPress={() => router.push('/(auth)/mech-onboarding')} style={styles.mechLink}>
          <Text style={styles.mechLinkText}>
            Are you a mechanic? <Text style={{ color: C.primary, fontWeight: '700' }}>Sign in to work →</Text>
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.surface },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  logo: {
    width: 78, height: 78, borderRadius: 22,
    backgroundColor: C.primary,
    alignItems: 'center', justifyContent: 'center',
    ...shadow.cta,
  },
  wordmark: { fontSize: 36, fontWeight: '800', letterSpacing: -1, color: C.ink, marginTop: 22 },
  eyebrow: { fontSize: 12, fontWeight: '700', letterSpacing: 2, textTransform: 'uppercase', color: C.primary, marginTop: 10 },
  tagline: { fontSize: 16, lineHeight: 25, color: C.inkSoft, textAlign: 'center', marginTop: 20, maxWidth: 290 },
  actions: { padding: 24, paddingBottom: 32, gap: 12 },
  mechLink: { alignItems: 'center', paddingVertical: 8 },
  mechLinkText: { fontSize: 14, color: C.inkSoft, textAlign: 'center' },
});
