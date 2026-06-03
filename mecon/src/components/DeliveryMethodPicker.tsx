import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FontAwesome5 } from '@expo/vector-icons';
import { C } from '../constants/colors';

export type DeliveryMethod = 'sms' | 'whatsapp';

type Props = {
  value: DeliveryMethod;
  onChange: (v: DeliveryMethod) => void;
};

export function DeliveryMethodPicker({ value, onChange }: Props) {
  return (
    <>
      <View style={styles.card}>
        <Row
          icon={<Ionicons name="chatbubble-outline" size={22} color={C.inkSoft} />}
          label="Use SMS"
          selected={value === 'sms'}
          onPress={() => onChange('sms')}
        />
        <View style={styles.divider} />
        <Row
          icon={<FontAwesome5 name="whatsapp" size={22} color="#25D366" />}
          label="Use WhatsApp"
          selected={value === 'whatsapp'}
          onPress={() => onChange('whatsapp')}
        />
      </View>
      <Text style={styles.consent}>
        Mecon will not send anything without your consent.
      </Text>
    </>
  );
}

function Row({
  icon, label, selected, onPress,
}: {
  icon: React.ReactNode;
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable style={styles.row} onPress={onPress}>
      <View style={styles.iconWrap}>{icon}</View>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.radio, selected && styles.radioOn]}>
        {selected && <View style={styles.dot} />}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card:     { borderRadius: 14, borderWidth: 1.5, borderColor: C.line, overflow: 'hidden', marginBottom: 10 },
  row:      { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 16, gap: 14 },
  iconWrap: { width: 28, alignItems: 'center' },
  label:    { flex: 1, fontSize: 15.5, fontWeight: '500', color: C.ink },
  divider:  { height: 1, backgroundColor: C.lineSoft, marginHorizontal: 16 },
  radio:    { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  radioOn:  { borderColor: '#25D366', backgroundColor: '#25D366' },
  dot:      { width: 8, height: 8, borderRadius: 4, backgroundColor: '#fff' },
  consent:  { fontSize: 13, color: C.inkFaint, lineHeight: 18 },
});
