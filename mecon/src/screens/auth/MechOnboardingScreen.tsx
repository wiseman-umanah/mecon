import React, { useState, useRef, useEffect } from 'react';
import { View, Text, Pressable, StyleSheet, Animated, Easing } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { C } from '../../constants/colors';

const ACCENT = '#e0611c';

const SLIDES = [
  {
    title: 'Get jobs the moment you go online',
    sub: 'Nearby drivers who need help are matched straight to you — no chasing customers.',
    icon: 'flash' as const,
    chips: ['car-outline', 'location-outline', 'construct-outline'] as const,
  },
  {
    title: 'Set your price, get paid same day',
    sub: 'Build a transparent estimate, do the work, and withdraw to your bank instantly.',
    icon: 'wallet-outline' as const,
    chips: ['trending-up-outline', 'business-outline', 'card-outline'] as const,
  },
  {
    title: 'Build a trusted reputation',
    sub: 'Your verified badge and customer reviews help you win more jobs every week.',
    icon: 'shield-checkmark' as const,
    chips: ['star-outline', 'thumbs-up-outline', 'checkmark-circle-outline'] as const,
  },
];

const CHIP_POS = [
  { top: '6%',    left: '4%'  },
  { top: '12%',   right: '2%' },
  { bottom: '8%', left: '12%' },
] as const;

export function MechOnboardingScreen() {
  const router = useRouter();
  const [idx, setIdx] = useState(0);
  const touchX = useRef<number | null>(null);

  const floatAnim    = useRef(new Animated.Value(0)).current;
  const orbitAnim    = useRef(new Animated.Value(0)).current;
  const pulseAnim    = useRef(new Animated.Value(0)).current;
  const contentFade  = useRef(new Animated.Value(0)).current;
  const contentSlide = useRef(new Animated.Value(16)).current;
  const ringAnims    = useRef(Array.from({ length: 3 }, () => new Animated.Value(0))).current;

  // Mount entrance
  useEffect(() => {
    Animated.parallel([
      Animated.timing(contentFade,  { toValue: 1, duration: 520, useNativeDriver: true }),
      Animated.timing(contentSlide, { toValue: 0, duration: 520, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start();
  }, []);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, { toValue: 1, duration: 2400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(floatAnim, { toValue: 0, duration: 2400, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    ).start();
  }, []);

  useEffect(() => {
    Animated.loop(
      Animated.timing(orbitAnim, { toValue: 1, duration: 22000, easing: Easing.linear, useNativeDriver: true })
    ).start();
  }, []);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1, duration: 950, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 0, duration: 950, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    ).start();
  }, []);

  // Orange pulse rings
  useEffect(() => {
    const anims = ringAnims.map((anim, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 1100),
          Animated.timing(anim, { toValue: 1, duration: 3400, easing: Easing.linear, useNativeDriver: true }),
          Animated.timing(anim, { toValue: 0, duration: 0, useNativeDriver: true }),
        ])
      )
    );
    anims.forEach(a => a.start());
    return () => anims.forEach(a => a.stop());
  }, []);

  const floatY       = floatAnim.interpolate({ inputRange: [0, 1], outputRange: [0, -14] });
  const orbit        = orbitAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const counterOrbit = orbitAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '-360deg'] });
  const centerScale  = pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.07] });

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
    else router.replace('/(auth)/mech-landing');
  };
  const skip = () => router.replace('/(auth)/mech-landing');
  const s = SLIDES[idx];

  return (
    <LinearGradient colors={['#1c3a1c', '#0f240f']} style={styles.root} start={{ x: 0.3, y: 0 }} end={{ x: 0.6, y: 1 }}>
      {/* Decorative static lines */}
      <View style={styles.line1} />
      <View style={styles.line2} />
      <View style={styles.line3} />

      {/* Animated orange rings */}
      <View style={styles.ringAnchor} pointerEvents="none">
        {ringAnims.map((anim, i) => {
          const scale   = anim.interpolate({ inputRange: [0, 1], outputRange: [0.05, 3.2] });
          const opacity = anim.interpolate({ inputRange: [0, 0.1, 0.6, 1], outputRange: [0, 0.3, 0.08, 0] });
          return <Animated.View key={i} style={[styles.ring, { opacity, transform: [{ scale }] }]} />;
        })}
      </View>

      <SafeAreaView
        style={{ flex: 1 }}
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
        {/* Brand row */}
        <View style={styles.brand}>
          <View style={styles.logoWrap}>
            <Ionicons name="construct" size={17} color="#fff" />
          </View>
          <Text style={styles.brandName}>Mecon</Text>
          <View style={styles.partnerPill}>
            <Ionicons name="briefcase-outline" size={12} color="rgba(255,255,255,0.9)" />
            <Text style={styles.partnerText}>Mechanic / Partner</Text>
          </View>
        </View>

        {/* Floating art */}
        <Animated.View style={[styles.artWrap, { transform: [{ translateY: floatY }] }]}>
          <View style={styles.artOuter}>
            <View style={styles.artInner}>
              <Animated.View style={[styles.artCenter, { transform: [{ scale: centerScale }] }]}>
                <Animated.View style={{ opacity: contentFade }}>
                  <Ionicons name={s.icon} size={48} color="#fff" />
                </Animated.View>
              </Animated.View>
            </View>
            <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ rotate: orbit }] }]}>
              {s.chips.map((chip, i) => (
                <Animated.View
                  key={i}
                  style={[styles.chip, CHIP_POS[i] as any, { transform: [{ rotate: counterOrbit }] }]}
                >
                  <Ionicons name={chip} size={22} color="rgba(255,255,255,0.85)" />
                </Animated.View>
              ))}
            </Animated.View>
          </View>
        </Animated.View>

        {/* Slide text */}
        <Animated.View style={[styles.textBlock, { opacity: contentFade, transform: [{ translateX: contentSlide }] }]}>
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
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root:        { flex: 1 },

  // Decorative lines
  line1:       { position: 'absolute', top: '27%', left: -100, right: -100, height: 1, backgroundColor: 'rgba(255,255,255,0.12)', transform: [{ rotate: '2deg' }] },
  line2:       { position: 'absolute', top: '67%', left: -100, right: -100, height: 1, backgroundColor: 'rgba(255,255,255,0.10)', transform: [{ rotate: '-1.5deg' }] },
  line3:       { position: 'absolute', top: '46%', left: -100, right: -100, height: 1, backgroundColor: 'rgba(255,255,255,0.06)', transform: [{ rotate: '3deg' }] },

  // Rings
  ringAnchor:  { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  ring:        { position: 'absolute', width: 160, height: 160, borderRadius: 80, borderWidth: 1.5, borderColor: ACCENT },

  // Brand
  brand:       { flexDirection: 'row', alignItems: 'center', gap: 9, padding: 20, paddingBottom: 0 },
  logoWrap:    { width: 30, height: 30, borderRadius: 9, backgroundColor: ACCENT, alignItems: 'center', justifyContent: 'center' },
  brandName:   { fontSize: 17, fontWeight: '800', letterSpacing: -0.4, color: '#f4f0e4' },
  partnerPill: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: 'rgba(255,255,255,0.12)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 100 },
  partnerText: { fontSize: 11.5, fontWeight: '700', color: 'rgba(255,255,255,0.9)' },

  // Art
  artWrap:     { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  artOuter:    { width: 240, height: 240, position: 'relative', alignItems: 'center', justifyContent: 'center' },
  artInner:    { width: 240, height: 240, borderRadius: 120, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center' },
  artCenter:   { width: 96, height: 96, borderRadius: 28, backgroundColor: ACCENT, alignItems: 'center', justifyContent: 'center', shadowColor: ACCENT, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.5, shadowRadius: 20, elevation: 8 },
  chip:        { position: 'absolute', width: 48, height: 48, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.12)', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },

  // Text
  textBlock:   { paddingHorizontal: 30, paddingBottom: 8 },
  title:       { fontSize: 27, fontWeight: '800', letterSpacing: -0.6, lineHeight: 32, textAlign: 'center', color: '#f4f0e4' },
  sub:         { fontSize: 15.5, color: 'rgba(255,255,255,0.7)', textAlign: 'center', lineHeight: 23, marginTop: 12 },

  // Footer
  footer:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 24, paddingBottom: 36 },
  footerBtn:   { width: 60 },
  skipText:    { fontSize: 15, fontWeight: '600', color: 'rgba(255,255,255,0.45)' },
  nextText:    { fontSize: 15, fontWeight: '700', color: ACCENT, textAlign: 'right' },
  dots:        { flexDirection: 'row', gap: 7 },
  dot:         { width: 7, height: 7, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.25)' },
  dotActive:   { width: 22, backgroundColor: ACCENT },
});
