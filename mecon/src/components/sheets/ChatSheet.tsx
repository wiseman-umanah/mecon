import React, { useState, useRef } from 'react';
import { View, Text, Pressable, TextInput, ScrollView, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Avatar } from '../Avatar';
import { C } from '../../constants/colors';
import type { Mechanic } from '../../constants/data';

type Message = { who: 'me' | 'them'; text: string };

const SEED: Message[] = [
  { who: 'them', text: "Hello! I've accepted your request, on my way now 👍" },
  { who: 'me',   text: "Thank you! I'm by the white gate opposite GTBank." },
  { who: 'them', text: 'Got it. About 6 minutes away.' },
];

const QUICK = ["I'm here at the gate", 'How long now?', 'Thank you!'];

type Props = { mechanic: Mechanic; onClose: () => void };

export function ChatSheet({ mechanic: m, onClose }: Props) {
  const [msgs, setMsgs] = useState<Message[]>(SEED);
  const [text, setText] = useState('');
  const scrollRef = useRef<ScrollView>(null);

  const send = (t?: string) => {
    const msg = (t ?? text).trim();
    if (!msg) return;
    setMsgs(prev => [...prev, { who: 'me', text: msg }]);
    setText('');
    setTimeout(() => {
      setMsgs(prev => [...prev, { who: 'them', text: 'Okay, no problem 👍' }]);
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 1100);
    scrollRef.current?.scrollToEnd({ animated: true });
  };

  return (
    <View style={styles.overlay}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.sheet}
      >
        {/* header */}
        <View style={styles.grab} />
        <View style={styles.header}>
          <Avatar letter={m.name[0]} color={m.color} size={40} radius={12} />
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{m.name}</Text>
            <Text style={styles.online}>● Online</Text>
          </View>
          <Pressable onPress={onClose} style={styles.closeBtn}>
            <Ionicons name="close" size={20} color={C.ink} />
          </Pressable>
        </View>

        {/* messages */}
        <ScrollView ref={scrollRef} style={styles.messages} contentContainerStyle={{ padding: 16, gap: 10 }}>
          {msgs.map((b, i) => (
            <View key={i} style={[styles.bubble, b.who === 'me' ? styles.bubbleMe : styles.bubbleThem]}>
              <Text style={[styles.bubbleText, b.who === 'me' && styles.bubbleTextMe]}>{b.text}</Text>
            </View>
          ))}
        </ScrollView>

        {/* quick replies */}
        <View style={styles.quickRow}>
          {QUICK.map(q => (
            <Pressable key={q} onPress={() => send(q)} style={styles.qr}>
              <Text style={styles.qrText}>{q}</Text>
            </Pressable>
          ))}
        </View>

        {/* input */}
        <View style={styles.inputRow}>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder="Message…"
            placeholderTextColor={C.inkFaint}
            style={styles.input}
            onSubmitEditing={() => send()}
            returnKeyType="send"
          />
          <Pressable onPress={() => send()} style={styles.sendBtn}>
            <Ionicons name="send" size={18} color="#fff" />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'flex-end', backgroundColor: 'rgba(15,24,15,0.45)', zIndex: 50 },
  sheet: { backgroundColor: C.bg, borderTopLeftRadius: 26, borderTopRightRadius: 26, height: '80%', paddingBottom: 16 },
  grab: { width: 42, height: 5, borderRadius: 3, backgroundColor: C.line, alignSelf: 'center', marginVertical: 10 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingHorizontal: 18, paddingBottom: 12, borderBottomWidth: 1.5, borderBottomColor: C.line },
  name: { fontSize: 15, fontWeight: '700', color: C.ink },
  online: { fontSize: 12, fontWeight: '600', color: C.primary, marginTop: 1 },
  closeBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
  messages: { flex: 1 },
  bubble: { maxWidth: '78%', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18 },
  bubbleMe: { backgroundColor: C.primary, borderBottomRightRadius: 6, alignSelf: 'flex-end' },
  bubbleThem: { backgroundColor: C.surface, borderBottomLeftRadius: 6, alignSelf: 'flex-start' },
  bubbleText: { fontSize: 14.5, lineHeight: 20, color: C.ink },
  bubbleTextMe: { color: '#f2efe3' },
  quickRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 12 },
  qr: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 100, backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.line },
  qrText: { fontSize: 13, fontWeight: '600', color: C.ink },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingTop: 6 },
  input: { flex: 1, height: 52, backgroundColor: C.surface, borderRadius: 14, borderWidth: 1.5, borderColor: C.line, paddingHorizontal: 16, fontSize: 15, color: C.ink },
  sendBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' },
});
