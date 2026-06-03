import React from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { C } from '../../constants/colors';

type Notif = {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  iconBg: string;
  title: string;
  body: string;
  time: string;
  read: boolean;
};

const NOTIFS: Notif[] = [
  {
    id: 'n1',
    icon: 'checkmark-circle',
    iconColor: C.primary,
    iconBg: C.primaryTint,
    title: 'Payment confirmed',
    body: 'Your payment of ₦35,500 to Emeka Okafor has been processed successfully.',
    time: 'Today, 2:14 PM',
    read: false,
  },
  {
    id: 'n2',
    icon: 'location',
    iconColor: C.amber,
    iconBg: C.amberBg,
    title: 'Mechanic has arrived',
    body: 'Emeka Okafor has arrived at your location — Allen Avenue, Ikeja.',
    time: 'Today, 1:58 PM',
    read: false,
  },
  {
    id: 'n3',
    icon: 'construct',
    iconColor: C.primary,
    iconBg: C.primaryTint,
    title: 'Request accepted',
    body: 'Emeka Okafor accepted your battery request and is on the way.',
    time: 'Today, 1:41 PM',
    read: true,
  },
  {
    id: 'n4',
    icon: 'star',
    iconColor: C.amber,
    iconBg: C.amberBg,
    title: 'Rate your experience',
    body: 'How was your session with Bola Adeyemi on 12 May? Leave a review.',
    time: '12 May',
    read: true,
  },
  {
    id: 'n5',
    icon: 'gift-outline',
    iconColor: C.primary,
    iconBg: C.primaryTint,
    title: 'Refer a friend, earn ₦500',
    body: 'Share your referral code with friends. You both get ₦500 credit on your next job.',
    time: '10 May',
    read: true,
  },
  {
    id: 'n6',
    icon: 'shield-checkmark',
    iconColor: C.primary,
    iconBg: C.primaryTint,
    title: 'Mecon protection active',
    body: 'Your payment is held in escrow until the job is marked complete. You are protected.',
    time: '28 Apr',
    read: true,
  },
];

export function NotificationsScreen() {
  const router = useRouter();
  const unread = NOTIFS.filter(n => !n.read).length;

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.topbar}>
        <Pressable style={styles.backBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={22} color={C.ink} />
        </Pressable>
        <Text style={styles.h1}>Notifications</Text>
        {unread > 0 && (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadText}>{unread} new</Text>
          </View>
        )}
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {NOTIFS.map((n, i) => (
          <View key={n.id}>
            {i > 0 && <View style={styles.divider} />}
            <Pressable style={[styles.row, !n.read && styles.rowUnread]}>
              <View style={[styles.iconWrap, { backgroundColor: n.iconBg }]}>
                <Ionicons name={n.icon} size={22} color={n.iconColor} />
              </View>
              <View style={styles.body}>
                <View style={styles.titleRow}>
                  <Text style={styles.title}>{n.title}</Text>
                  {!n.read && <View style={styles.dot} />}
                </View>
                <Text style={styles.bodyText}>{n.body}</Text>
                <Text style={styles.time}>{n.time}</Text>
              </View>
            </Pressable>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  topbar: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, paddingBottom: 10 },
  backBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
  h1: { flex: 1, fontSize: 22, fontWeight: '700', color: C.ink },
  unreadBadge: { backgroundColor: C.primary, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 100 },
  unreadText: { fontSize: 12, fontWeight: '700', color: '#fff' },
  scroll: { paddingBottom: 32 },
  row: { flexDirection: 'row', gap: 13, padding: 16, paddingHorizontal: 16 },
  rowUnread: { backgroundColor: C.primaryTint },
  iconWrap: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1 },
  body: { flex: 1, gap: 3 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: 14.5, fontWeight: '700', color: C.ink, flex: 1 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.primary },
  bodyText: { fontSize: 13.5, color: C.inkSoft, lineHeight: 19 },
  time: { fontSize: 12, color: C.inkFaint, marginTop: 2 },
  divider: { height: 1, backgroundColor: C.lineSoft, marginHorizontal: 16 },
});
