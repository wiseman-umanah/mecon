import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { C, shadow } from '../constants/colors';

type Props = { value: string; length?: number };

export function OTPBoxes({ value, length = 4 }: Props) {
  return (
    <View style={styles.row}>
      {Array.from({ length }).map((_, i) => {
        const filled = !!value[i];
        const active = i === value.length;
        return (
          <View
            key={i}
            style={[
              styles.box,
              filled && styles.filled,
              active && styles.active,
            ]}
          >
            <Text style={styles.digit}>{value[i] || ''}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  box: {
    flex: 1,
    height: 62,
    borderRadius: 14,
    backgroundColor: C.surface,
    borderWidth: 1.5,
    borderColor: C.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filled: {
    borderColor: C.primary,
    backgroundColor: '#fff',
  },
  active: {
    borderColor: C.primary,
    ...shadow.card,
  },
  digit: {
    fontSize: 26,
    fontWeight: '700',
    color: C.ink,
    fontVariant: ['tabular-nums'],
  },
});
