import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuthBackground } from '../../components/AuthBackground';
import { Btn } from '../../components/Btn';
import { C, shadow } from '../../constants/colors';

const ACCENT = '#e0611c';

export function MechAuthLandingScreen() {
  const router = useRouter();
  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <AuthBackground />

      <View style={styles.center}>
        <View style={styles.logo}>
          <Ionicons name="construct" size={40} color="#fff" />
        </View>
        <Text style={styles.wordmark}>Mecon</Text>

        {/* Partner badge */}
        <View style={styles.badge}>
          <Ionicons name="briefcase-outline" size={14} color={ACCENT} />
          <Text style={styles.badgeText}>Mechanic / Partner</Text>
        </View>

        <Text style={styles.tagline}>
          Earn on your own schedule. Accept nearby jobs, set fair prices and get paid the same day.
        </Text>
      </View>

      <View style={styles.actions}>
        <Btn
          label="Log in to work"
          onPress={() => router.push('/(auth)/mech-login')}
          variant="primary"
          size="lg"
          full
        />
        <Btn
          label="Apply to become a partner"
          onPress={() => router.push('/(auth)/mech-login')}
          variant="ghost"
          size="lg"
          full
        />
        <Pressable
          onPress={() => router.replace('/(auth)/')}
          style={styles.crossLink}
        >
          <Text style={styles.crossLinkText}>
            Looking for a mechanic?{' '}
            <Text style={{ color: C.primary, fontWeight: '700' }}>Use the customer app →</Text>
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root:          { flex: 1, backgroundColor: C.surface },
  center:        { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  logo:          { width: 78, height: 78, borderRadius: 22, backgroundColor: ACCENT, alignItems: 'center', justifyContent: 'center', shadowColor: ACCENT, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.35, shadowRadius: 18, elevation: 8 },
  wordmark:      { fontSize: 36, fontWeight: '800', letterSpacing: -1, color: C.ink, marginTop: 22 },
  badge:         { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#fff3ee', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 100, marginTop: 12 },
  badgeText:     { fontSize: 12.5, fontWeight: '700', color: ACCENT },
  tagline:       { fontSize: 16, lineHeight: 25, color: C.inkSoft, textAlign: 'center', marginTop: 20, maxWidth: 290 },
  actions:       { padding: 24, paddingBottom: 32, gap: 12 },
  crossLink:     { alignItems: 'center', paddingVertical: 8 },
  crossLinkText: { fontSize: 14, color: C.inkSoft, textAlign: 'center' },
});
