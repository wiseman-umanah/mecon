import React from 'react';
import { Ionicons } from '@expo/vector-icons';

type Props = {
  name: React.ComponentProps<typeof Ionicons>['name'];
  size?: number;
  color?: string;
};

export function Icon({ name, size = 22, color }: Props) {
  return <Ionicons name={name} size={size} color={color} />;
}
