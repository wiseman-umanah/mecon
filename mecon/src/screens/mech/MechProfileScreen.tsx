import React from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CardView } from '../../components/CardView';
import { Avatar } from '../../components/Avatar';
import { C } from '../../constants/colors';
import { ME, REVIEWS } from '../../constants/mechanic-data';
import { CAT_MAP } from '../../constants/data';
import { useAuth } from '../../context/AuthContext';

function Row({ icon, label, sub, right, danger, onPress }: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  sub?: string;
  right?: React.ReactNode;
  danger?: boolean;
  onPress?: () => void;
}) {
  return (
    <Pressable style={styles.row} onPress={onPress}>
      <View style={[styles.rowIcon, danger && styles.rowIconDanger]}>
        <Ionicons name={icon} size={20} color={danger ? '#c0392b' : C.inkSoft} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[styles.rowLabel, danger && styles.rowLabelDanger]}>{label}</Text>
        {sub ? <Text style={styles.rowSub}>{sub}</Text> : null}
      </View>
      {right}
      {!danger && <Ionicons name="chevron-forward" size={18} color={C.inkFaint} />}
    </Pressable>
  );
}

export function MechProfileScreen() {
  const { logout, becomeMechanic, state } = useAuth();

  const switchToCustomer = () => {
    becomeMechanic(); // toggles isMechanic — in a real app would be separate action
    Alert.alert('Switching mode', 'Reopen the app after toggling if needed.');
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.topbar}>
        <Text style={styles.h1}>Profile</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* header */}
        <CardView style={styles.headerCard}>
          <Avatar letter={ME.name[0]} color={ME.color} size={62} radius={18} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={styles.mechName}>{ME.name}</Text>
              <Ionicons name="shield-checkmark" size={17} color={C.primary} />
            </View>
            <Text style={styles.mechShop}>{ME.shop}</Text>
            <View style={styles.verifiedPill}>
              <Ionicons name="shield-checkmark" size={12} color={C.primary} />
              <Text style={styles.verifiedText}>Verified partner</Text>
            </View>
          </View>
        </CardView>

        {/* stats */}
        <View style={styles.statsRow}>
          {([
            [ME.rating.toFixed(1), 'Rating'],
            [String(ME.jobs), 'Jobs'],
            [`${ME.acceptance}%`, 'Acceptance'],
          ] as [string, string][]).map(([n, l]) => (
            <CardView inset key={l} style={styles.statCard}>
              <Text style={styles.statNum}>{n}</Text>
              <Text style={styles.statLabel}>{l}</Text>
            </CardView>
          ))}
        </View>

        {/* work settings */}
        <CardView style={[styles.section, { paddingHorizontal: 14, paddingVertical: 6 }]}>
          <Text style={styles.eyebrow}>Work settings</Text>
          <Row
            icon="location-outline"
            label="Service area"
            sub={ME.service}
            right={<View style={styles.radiusPill}><Text style={styles.radiusText}>{ME.radius} km</Text></View>}
          />
          <View style={styles.divider} />
          <Row
            icon="construct-outline"
            label="Specialties"
            sub={ME.cats.map(c => CAT_MAP[c]?.label).filter(Boolean).join(' · ')}
          />
          <View style={styles.divider} />
          <Row
            icon="time-outline"
            label="Working hours"
            sub="Mon–Sat · 7AM – 8PM"
          />
        </CardView>

        {/* reviews */}
        <View style={styles.reviewsHeader}>
          <Text style={styles.eyebrow}>Recent reviews</Text>
          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map(n => (
              <Ionicons key={n} name="star" size={14} color={n <= Math.round(ME.rating) ? C.amber : C.line} />
            ))}
          </View>
        </View>

        <View style={{ gap: 10 }}>
          {REVIEWS.map(r => (
            <CardView key={r.id} style={{ gap: 10 }}>
              <View style={styles.reviewHeader}>
                <View style={styles.reviewAvatar}>
                  <Text style={styles.reviewAvatarText}>{r.name[0]}</Text>
                </View>
                <Text style={styles.reviewName}>{r.name}</Text>
                <View style={{ flex: 1 }} />
                <Text style={styles.reviewStars}>{'★'.repeat(r.stars)}</Text>
              </View>
              <Text style={styles.reviewText}>"{r.text}"</Text>
              <Text style={styles.reviewDate}>{r.date}</Text>
            </CardView>
          ))}
        </View>

        {/* switch to customer */}
        <Pressable style={styles.switchCard} onPress={switchToCustomer}>
          <View style={styles.switchIcon}>
            <Ionicons name="car-outline" size={22} color={C.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.switchTitle}>Switch to Customer mode</Text>
            <Text style={styles.switchSub}>Need a mechanic yourself? Use the rider app</Text>
          </View>
          <Ionicons name="chevron-forward" size={19} color={C.inkFaint} />
        </Pressable>

        <CardView style={[styles.section, { paddingHorizontal: 14, paddingVertical: 6 }]}>
          <Row icon="card-outline" label="Payout account" sub="GTBank •••• 0142" />
          <View style={styles.divider} />
          <Row icon="help-circle-outline" label="Partner support" onPress={() => Alert.alert('Support', 'Call: +234 800 MECON (63266)')} />
          <View style={styles.divider} />
          <Row icon="log-out-outline" label="Log out" danger onPress={logout} />
        </CardView>

        <Text style={styles.footer}>Mecon Partner v1.0 · Made in Lagos 🇳🇬</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  topbar: { padding: 16, paddingBottom: 8 },
  h1: { fontSize: 22, fontWeight: '700', color: C.ink },
  scroll: { padding: 16, paddingTop: 4, paddingBottom: 32, gap: 12 },
  headerCard: { flexDirection: 'row', alignItems: 'center', gap: 15 },
  mechName: { fontSize: 19, fontWeight: '700', color: C.ink },
  mechShop: { fontSize: 13, color: C.inkFaint, marginTop: 2 },
  verifiedPill: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 7 },
  verifiedText: { fontSize: 12, fontWeight: '700', color: C.primary },
  statsRow: { flexDirection: 'row', gap: 10 },
  statCard: { flex: 1, alignItems: 'center', paddingVertical: 13, paddingHorizontal: 6 },
  statNum: { fontSize: 22, fontWeight: '700', color: C.primary },
  statLabel: { fontSize: 12, color: C.inkFaint, marginTop: 1, textAlign: 'center' },
  section: {},
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1.5, textTransform: 'uppercase', color: C.inkFaint, paddingTop: 12, paddingBottom: 4, paddingHorizontal: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 13, paddingVertical: 13, paddingHorizontal: 4 },
  rowIcon: { width: 42, height: 42, borderRadius: 12, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
  rowIconDanger: { backgroundColor: '#fdecea' },
  rowLabel: { fontSize: 15, fontWeight: '600', color: C.ink },
  rowLabelDanger: { color: '#c0392b' },
  rowSub: { fontSize: 12.5, color: C.inkFaint, marginTop: 1 },
  radiusPill: { backgroundColor: C.surface2, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 100, marginRight: 6 },
  radiusText: { fontSize: 12, fontWeight: '700', color: C.inkSoft },
  divider: { height: 1.5, backgroundColor: C.lineSoft },
  reviewsHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  starsRow: { flexDirection: 'row', gap: 2 },
  reviewHeader: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  reviewAvatar: { width: 34, height: 34, borderRadius: 10, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
  reviewAvatarText: { fontSize: 14, fontWeight: '700', color: C.inkSoft },
  reviewName: { fontSize: 14.5, fontWeight: '700', color: C.ink },
  reviewStars: { fontSize: 12, color: C.amber },
  reviewText: { fontSize: 13.5, color: C.ink, lineHeight: 19 },
  reviewDate: { fontSize: 12, color: C.inkFaint },
  switchCard: { flexDirection: 'row', alignItems: 'center', gap: 13, backgroundColor: C.surface, borderRadius: 16, padding: 14, paddingHorizontal: 16, borderWidth: 1.5, borderColor: C.line },
  switchIcon: { width: 44, height: 44, borderRadius: 13, backgroundColor: C.primaryTint, alignItems: 'center', justifyContent: 'center' },
  switchTitle: { fontSize: 15, fontWeight: '700', color: C.ink },
  switchSub: { fontSize: 12.5, color: C.inkFaint, marginTop: 1 },
  footer: { textAlign: 'center', fontSize: 12.5, color: C.inkFaint, marginTop: 6 },
});
