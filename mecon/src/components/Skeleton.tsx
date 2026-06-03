import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';
import { C } from '../constants/colors';

type Props = {
  width?: number | string;
  height?: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
};

export function Skeleton({ width = '100%', height = 16, radius = 8, style }: Props) {
  const opacity = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.4, duration: 700, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  return (
    <Animated.View
      style={[
        { width: width as any, height, borderRadius: radius, backgroundColor: C.line, opacity },
        style,
      ]}
    />
  );
}

export function SkeletonMechCard() {
  return (
    <View style={skStyles.card}>
      <Skeleton width={52} height={52} radius={14} />
      <View style={{ flex: 1, gap: 8 }}>
        <Skeleton width="60%" height={14} radius={7} />
        <Skeleton width="40%" height={12} radius={6} />
        <Skeleton width="80%" height={12} radius={6} />
      </View>
    </View>
  );
}

export function SkeletonHistoryRow() {
  return (
    <View style={skStyles.histRow}>
      <Skeleton width={46} height={46} radius={13} />
      <View style={{ flex: 1, gap: 8 }}>
        <Skeleton width="55%" height={14} radius={7} />
        <Skeleton width="70%" height={12} radius={6} />
        <Skeleton width="35%" height={20} radius={10} />
      </View>
    </View>
  );
}

const skStyles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: C.surface, borderRadius: 16, padding: 16 },
  histRow: { flexDirection: 'row', gap: 14, padding: 15, backgroundColor: C.surface, borderRadius: 15 },
});
