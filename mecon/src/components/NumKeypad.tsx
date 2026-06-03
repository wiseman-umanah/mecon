import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C, shadow } from '../constants/colors';

type Props = {
  onKey: (k: string) => void;
  onBack: () => void;
};

const KEYS = ['1','2','3','4','5','6','7','8','9','','0','del'];

export function NumKeypad({ onKey, onBack }: Props) {
  return (
    <View style={styles.grid}>
      {KEYS.map((k, i) => {
        if (k === '') return <View key={i} />;
        const isDel = k === 'del';
        return (
          <Pressable
            key={i}
            onPress={() => isDel ? onBack() : onKey(k)}
            style={({ pressed }) => [styles.key, pressed && styles.keyPressed]}
          >
            {isDel ? (
              <Ionicons name="chevron-back" size={22} color={C.ink} />
            ) : (
              <Text style={styles.digit}>{k}</Text>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    paddingHorizontal: 6,
  },
  key: {
    width: '30%',
    height: 58,
    borderRadius: 16,
    backgroundColor: C.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.card,
  },
  keyPressed: {
    opacity: 0.75,
    transform: [{ scale: 0.97 }],
  },
  digit: {
    fontSize: 24,
    fontWeight: '700',
    color: C.ink,
    fontVariant: ['tabular-nums'],
  },
});
