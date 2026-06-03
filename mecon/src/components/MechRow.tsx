import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Avatar } from './Avatar';
import { C } from '../constants/colors';
import type { Mechanic } from '../constants/data';

type Props = {
  mechanic: Mechanic;
  onPress?: () => void;
  right?: React.ReactNode;
};

export function MechRow({ mechanic: m, onPress, right }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && onPress && styles.pressed]}
    >
      <Avatar letter={m.name[0]} color={m.color} size={46} radius={13} />
      <View style={styles.body}>
        <View style={styles.nameRow}>
          <Text style={styles.name} numberOfLines={1}>{m.name}</Text>
          {m.verified && (
            <Ionicons name="shield-checkmark" size={15} color={C.primary} />
          )}
        </View>
        <View style={styles.sub}>
          <Ionicons name="star" size={13} color={C.amber} />
          <Text style={styles.rating}>{m.rating.toFixed(1)}</Text>
          <Text style={styles.meta}>· {m.jobs} jobs · {m.dist}</Text>
        </View>
      </View>
      {right ?? <Ionicons name="chevron-forward" size={20} color={C.inkFaint} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 15,
    backgroundColor: C.surface,
    borderRadius: 15,
  },
  pressed: { backgroundColor: C.surface2 },
  body: { flex: 1, minWidth: 0 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { fontSize: 15.5, fontWeight: '700', color: C.ink, flex: 1 },
  sub: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 3 },
  rating: { fontSize: 13, fontWeight: '700', color: C.ink },
  meta: { fontSize: 12.5, color: C.inkFaint },
});
