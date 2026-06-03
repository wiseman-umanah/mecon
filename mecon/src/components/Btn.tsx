import React, { useState } from 'react';
import { Pressable, Text, StyleSheet, ActivityIndicator, View } from 'react-native';
import { C, shadow } from '../constants/colors';

type Variant = 'primary' | 'ghost' | 'dark' | 'outline-light' | 'orange';

type Props = {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  size?: 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  full?: boolean;
};

export function Btn({ label, onPress, variant = 'primary', size = 'md', disabled, loading, icon, full }: Props) {
  const [pressed, setPressed] = useState(false);
  const h = size === 'lg' ? 62 : 56;
  const r = size === 'lg' ? 18 : 16;

  const bg: Record<Variant, string> = {
    primary: C.primary,
    ghost: C.surface,
    dark: C.accent,
    orange: C.accent,
    'outline-light': 'transparent',
  };

  const textColor: Record<Variant, string> = {
    primary: '#f4f0e4',
    ghost: C.ink,
    dark: '#fff',
    orange: '#fff',
    'outline-light': '#fff',
  };

  const borderStyle = variant === 'ghost'
    ? { borderWidth: 1.5, borderColor: C.line }
    : variant === 'outline-light'
    ? { borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.4)' }
    : {};

  const shadowStyle = variant === 'primary'
    ? shadow.cta
    : variant === 'dark' || variant === 'orange'
    ? { shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.22, shadowRadius: 14, elevation: 5 }
    : {};

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      style={[
        styles.base,
        { height: h, borderRadius: r, backgroundColor: bg[variant], width: full ? '100%' : undefined },
        borderStyle,
        shadowStyle,
        (disabled || loading) ? styles.disabled : undefined,
        pressed ? styles.pressed : undefined,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColor[variant]} size="small" />
      ) : (
        <>
          {icon && <View style={{ marginRight: 8 }}>{icon}</View>}
          <Text style={[styles.label, { color: textColor[variant], fontSize: size === 'lg' ? 18 : 16.5 }]}>
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontWeight: '700',
    letterSpacing: -0.1,
  },
  disabled: { opacity: 0.45 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.975 }] },
});
