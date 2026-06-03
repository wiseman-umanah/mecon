import React, { useRef, useEffect } from 'react';
import { View, StyleSheet, Animated, Easing, Dimensions } from 'react-native';
import { C } from '../constants/colors';

const { height: SCREEN_H } = Dimensions.get('window');

const PARTICLES = [
  { left: '8%',  size: 4, duration: 6200, delay: 0    },
  { left: '22%', size: 3, duration: 5100, delay: 900  },
  { left: '37%', size: 5, duration: 7200, delay: 1700 },
  { left: '54%', size: 3, duration: 5700, delay: 350  },
  { left: '68%', size: 4, duration: 6600, delay: 1100 },
  { left: '82%', size: 5, duration: 5300, delay: 2300 },
  { left: '46%', size: 3, duration: 6900, delay: 3100 },
];

export function AuthBackground() {
  const ringAnims     = useRef(Array.from({ length: 3 }, () => new Animated.Value(0))).current;
  const particleAnims = useRef(PARTICLES.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    const anims = ringAnims.map((anim, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 1100),
          Animated.timing(anim, { toValue: 1, duration: 3300, easing: Easing.linear, useNativeDriver: true }),
          Animated.timing(anim, { toValue: 0, duration: 0, useNativeDriver: true }),
        ])
      )
    );
    anims.forEach(a => a.start());
    return () => anims.forEach(a => a.stop());
  }, []);

  useEffect(() => {
    const anims = particleAnims.map((anim, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(PARTICLES[i].delay),
          Animated.timing(anim, { toValue: 1, duration: PARTICLES[i].duration, easing: Easing.linear, useNativeDriver: true }),
          Animated.timing(anim, { toValue: 0, duration: 0, useNativeDriver: true }),
        ])
      )
    );
    anims.forEach(a => a.start());
    return () => anims.forEach(a => a.stop());
  }, []);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* Expanding rings */}
      <View style={styles.ringAnchor}>
        {ringAnims.map((anim, i) => {
          const scale   = anim.interpolate({ inputRange: [0, 1], outputRange: [0.05, 3.4] });
          const opacity = anim.interpolate({ inputRange: [0, 0.12, 0.65, 1], outputRange: [0, 0.18, 0.06, 0] });
          return <Animated.View key={i} style={[styles.ring, { opacity, transform: [{ scale }] }]} />;
        })}
      </View>

      {/* Rising particles */}
      {particleAnims.map((anim, i) => {
        const p = PARTICLES[i];
        const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [SCREEN_H * 0.85, -40] });
        const opacity    = anim.interpolate({ inputRange: [0, 0.08, 0.8, 1], outputRange: [0, 0.25, 0.15, 0] });
        return (
          <Animated.View
            key={i}
            style={[
              styles.particle,
              { left: p.left, width: p.size, height: p.size, borderRadius: p.size / 2, opacity, transform: [{ translateY }] },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  ringAnchor: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  ring:       { position: 'absolute', width: 180, height: 180, borderRadius: 90, borderWidth: 1.5, borderColor: C.primary },
  particle:   { position: 'absolute', top: 0, backgroundColor: C.primary },
});
