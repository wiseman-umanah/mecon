import React, { useState, useRef, useEffect } from 'react';
import { View, Text, Pressable, StyleSheet, Animated, Easing } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuthBackground } from '../../components/AuthBackground';
import { C } from '../../constants/colors';

const SLIDES = [
  {
    title: 'Find a reliable mechanic nearby',
    sub: 'We connect you with experienced, verified mechanics just minutes from your location.',
    icon: 'location' as const,
    chips: ['car-outline', 'construct-outline', 'navigate-outline'] as const,
  },
  {
    title: 'Car service, in your hands',
    sub: 'Request, track and manage roadside help anytime — all from your phone.',
    icon: 'phone-portrait-outline' as const,
    chips: ['time-outline', 'chatbubble-outline', 'navigate-outline'] as const,
  },
  {
    title: 'Safety first, always',
    sub: 'Every mechanic is ID-verified and every payment is protected until the job is done.',
    icon: 'shield-checkmark' as const,
    chips: ['star-outline', 'checkmark-circle-outline', 'card-outline'] as const,
  },
];

const CHIP_POS = [
  { top: '6%',    left: '4%'  },
  { top: '12%',   right: '2%' },
  { bottom: '8%', left: '12%' },
] as const;


export function OnboardingScreen() {
  const router = useRouter();
  const [idx, setIdx] = useState(0);
  const touchX = useRef<number | null>(null);

  // --- content animations ---
  const floatAnim    = useRef(new Animated.Value(0)).current;
  const orbitAnim    = useRef(new Animated.Value(0)).current;
  const pulseAnim    = useRef(new Animated.Value(0)).current;
  const contentFade  = useRef(new Animated.Value(0)).current;
  const contentSlide = useRef(new Animated.Value(16)).current;

  // background handled by <AuthBackground />

  // Mount entrance
  useEffect(() => {
    Animated.parallel([
      Animated.timing(contentFade,  { toValue: 1, duration: 520, useNativeDriver: true }),
      Animated.timing(contentSlide, { toValue: 0, duration: 520, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, []);

  // Float illustration
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, { toValue: 1, duration: 2400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(floatAnim, { toValue: 0, duration: 2400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();
  }, []);

  // Chips orbit
  useEffect(() => {
    Animated.loop(
      Animated.timing(orbitAnim, { toValue: 1, duration: 22000, easing: Easing.linear, useNativeDriver: true })
    ).start();
  }, []);

  // Center icon breathe
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1, duration: 950, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 0, duration: 950, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    ).start();
  }, []);


  // Derived values
  const floatY       = floatAnim.interpolate({ inputRange: [0, 1], outputRange: [0, -14] });
  const orbit        = orbitAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const counterOrbit = orbitAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-360deg'] });
  const centerScale  = pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.07] });

  // Slide change with animated transition
  const changeSlide = (newIdx: number) => {
    const dir = newIdx > idx ? 1 : -1;
    Animated.parallel([
      Animated.timing(contentFade,  { toValue: 0, duration: 140, useNativeDriver: true }),
      Animated.timing(contentSlide, { toValue: dir * -28, duration: 140, useNativeDriver: true }),
    ]).start(() => {
      setIdx(newIdx);
      contentSlide.setValue(dir * 28);
      Animated.parallel([
        Animated.timing(contentFade,  { toValue: 1, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(contentSlide, { toValue: 0, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]).start();
    });
  };

  const next = () => {
    if (idx < SLIDES.length - 1) changeSlide(idx + 1);
    else router.replace('/(auth)/landing');
  };
  const skip = () => router.replace('/(auth)/landing');

  const s = SLIDES[idx];

  return (
    <SafeAreaView
      style={styles.root}
      edges={['top', 'bottom']}
      onTouchStart={e => { touchX.current = e.nativeEvent.pageX; }}
      onTouchEnd={e => {
        if (touchX.current == null) return;
        const dx = e.nativeEvent.pageX - touchX.current;
        if (dx < -40 && idx < SLIDES.length - 1) changeSlide(idx + 1);
        else if (dx > 40 && idx > 0) changeSlide(idx - 1);
        touchX.current = null;
      }}
    >

      <AuthBackground />

      {/* Brand */}
      <View style={styles.brand}>
        <View style={styles.logoWrap}>
          <Ionicons name="construct" size={17} color="#fff" />
        </View>
        <Text style={styles.brandName}>Mecon</Text>
      </View>

      {/* Floating illustration */}
      <Animated.View style={[styles.artWrap, { transform: [{ translateY: floatY }] }]}>
        <View style={styles.artOuter}>
          <View style={styles.artInner}>
            <Animated.View style={[styles.artCenter, { transform: [{ scale: centerScale }] }]}>
              <Animated.View style={{ opacity: contentFade }}>
                <Ionicons name={s.icon} size={48} color="#fff" />
              </Animated.View>
            </Animated.View>
          </View>

          {/* Orbiting chips */}
          <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ rotate: orbit }] }]}>
            {s.chips.map((chip, i) => (
              <Animated.View
                key={i}
                style={[styles.chip, CHIP_POS[i] as any, { transform: [{ rotate: counterOrbit }] }]}
              >
                <Ionicons name={chip} size={22} color={C.primary} />
              </Animated.View>
            ))}
          </Animated.View>
        </View>
      </Animated.View>

      {/* Slide text */}
      <Animated.View
        style={[styles.textBlock, { opacity: contentFade, transform: [{ translateX: contentSlide }] }]}
      >
        <Text style={styles.title}>{s.title}</Text>
        <Text style={styles.sub}>{s.sub}</Text>
      </Animated.View>

      {/* Footer */}
      <View style={styles.footer}>
        <Pressable onPress={skip} style={styles.footerBtn}>
          <Text style={styles.skipText}>Skip</Text>
        </Pressable>
        <View style={styles.dots}>
          {SLIDES.map((_, k) => (
            <View key={k} style={[styles.dot, k === idx && styles.dotActive]} />
          ))}
        </View>
        <Pressable onPress={next} style={styles.footerBtn}>
          <Text style={styles.nextText}>{idx === SLIDES.length - 1 ? 'Start' : 'Next'}</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root:       { flex: 1, backgroundColor: C.surface },
  brand:      { flexDirection: 'row', alignItems: 'center', gap: 9, padding: 20, paddingBottom: 0 },
  logoWrap:   { width: 30, height: 30, borderRadius: 9, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' },
  brandName:  { fontSize: 17, fontWeight: '800', letterSpacing: -0.4, color: C.ink },

  // Art
  artWrap:    { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  artOuter:   { width: 240, height: 240, position: 'relative', alignItems: 'center', justifyContent: 'center' },
  artInner:   { width: 240, height: 240, borderRadius: 120, backgroundColor: C.primaryTint, alignItems: 'center', justifyContent: 'center' },
  artCenter:  { width: 96, height: 96, borderRadius: 28, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' },
  chip:       { position: 'absolute', width: 48, height: 48, borderRadius: 15, backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },

  // Text
  textBlock:  { paddingHorizontal: 30, paddingBottom: 8 },
  title:      { fontSize: 27, fontWeight: '800', letterSpacing: -0.6, lineHeight: 32, textAlign: 'center', color: C.ink },
  sub:        { fontSize: 15.5, color: C.inkSoft, textAlign: 'center', lineHeight: 23, marginTop: 12 },

  // Footer
  footer:     { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 24, paddingBottom: 36 },
  footerBtn:  { width: 60 },
  skipText:   { fontSize: 15, fontWeight: '600', color: C.inkFaint },
  nextText:   { fontSize: 15, fontWeight: '700', color: C.primary, textAlign: 'right' },
  dots:       { flexDirection: 'row', gap: 7 },
  dot:        { width: 7, height: 7, borderRadius: 4, backgroundColor: C.line },
  dotActive:  { width: 22, backgroundColor: C.primary },
});
