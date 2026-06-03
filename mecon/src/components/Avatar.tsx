import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

type Props = {
  letter: string;
  color: string;
  size?: number;
  radius?: number;
};

export function Avatar({ letter, color, size = 46, radius = 13 }: Props) {
  const fontSize = Math.round(size * 0.37);
  return (
    <View style={[styles.base, { width: size, height: size, borderRadius: radius, backgroundColor: color }]}>
      <Text style={[styles.letter, { fontSize }]}>{letter}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  letter: {
    color: '#fff',
    fontWeight: '800',
  },
});
