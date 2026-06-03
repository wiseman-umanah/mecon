import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Modal, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { C } from '../../constants/colors';

type User = { name: string; phone: string; email: string };

type Props = {
  user: User;
  onClose: () => void;
  onSave: (fields: Partial<User>) => void;
};

export function EditProfileSheet({ user, onClose, onSave }: Props) {
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone);
  const [email, setEmail] = useState(user.email);

  const handleSave = () => {
    onSave({ name: name.trim(), phone: phone.trim(), email: email.trim() });
    onClose();
  };

  const changed = name !== user.name || phone !== user.phone || email !== user.email;

  return (
    <Modal transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.scrim} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={e => e.stopPropagation()}>
          <View style={styles.grab} />
          <View style={styles.headerRow}>
            <Text style={styles.h2}>Edit profile</Text>
            <Pressable style={styles.closeBtn} onPress={onClose}>
              <Ionicons name="close" size={20} color={C.inkSoft} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <View style={{ gap: 12, marginTop: 4 }}>
              <View>
                <Text style={styles.lab}>Full name</Text>
                <View style={styles.inputBox}>
                  <Ionicons name="person-outline" size={19} color={C.inkFaint} />
                  <TextInput
                    value={name}
                    onChangeText={setName}
                    style={styles.inp}
                    placeholderTextColor={C.inkFaint}
                    autoCapitalize="words"
                  />
                </View>
              </View>

              <View>
                <Text style={styles.lab}>Phone number</Text>
                <View style={styles.inputBox}>
                  <Ionicons name="call-outline" size={19} color={C.inkFaint} />
                  <TextInput
                    value={phone}
                    onChangeText={setPhone}
                    style={styles.inp}
                    placeholderTextColor={C.inkFaint}
                    keyboardType="phone-pad"
                  />
                </View>
              </View>

              <View>
                <Text style={styles.lab}>Email address</Text>
                <View style={styles.inputBox}>
                  <Ionicons name="mail-outline" size={19} color={C.inkFaint} />
                  <TextInput
                    value={email}
                    onChangeText={setEmail}
                    style={styles.inp}
                    placeholderTextColor={C.inkFaint}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>
              </View>
            </View>

            <Pressable
              style={[styles.saveBtn, !changed && styles.saveBtnDisabled]}
              onPress={handleSave}
              disabled={!changed}
            >
              <Text style={styles.saveBtnText}>Save changes</Text>
            </Pressable>
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: C.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, paddingBottom: 36 },
  grab: { width: 40, height: 4, borderRadius: 2, backgroundColor: C.line, alignSelf: 'center', marginBottom: 20 },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  h2: { fontSize: 20, fontWeight: '700', color: C.ink },
  closeBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
  lab: { fontSize: 13, fontWeight: '600', color: C.inkSoft, marginBottom: 7, marginLeft: 2 },
  inputBox: { flexDirection: 'row', alignItems: 'center', height: 56, backgroundColor: C.bg, borderRadius: 15, borderWidth: 1.5, borderColor: C.line, paddingHorizontal: 16, gap: 10 },
  inp: { flex: 1, fontSize: 16, color: C.ink },
  saveBtn: { height: 58, borderRadius: 16, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center', marginTop: 24 },
  saveBtnDisabled: { backgroundColor: C.line },
  saveBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
});
