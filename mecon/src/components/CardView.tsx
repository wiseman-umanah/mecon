import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { C, shadow } from '../constants/colors';

type Props = {
  children: React.ReactNode;
  style?: ViewStyle;
  flat?: boolean;
  inset?: boolean;
  padding?: number;
};

export function CardView({ children, style, flat, inset, padding = 18 }: Props) {
  return (
    <View style={[
      styles.base,
      { padding },
      flat && styles.flat,
      inset && styles.inset,
      !flat && !inset && shadow.card,
      style,
    ]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: C.surface,
    borderRadius: 18,
  },
  flat: {
    borderWidth: 1.5,
    borderColor: C.line,
    shadowColor: 'transparent',
    elevation: 0,
  },
  inset: {
    backgroundColor: C.surface2,
    shadowColor: 'transparent',
    elevation: 0,
  },
});
