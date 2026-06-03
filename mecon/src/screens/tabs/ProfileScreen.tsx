import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, Modal, Alert, Linking, Share } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CardView } from '../../components/CardView';
import { Avatar } from '../../components/Avatar';
import { EditProfileSheet } from '../../components/sheets/EditProfileSheet';
import { C } from '../../constants/colors';
import { useAuth } from '../../context/AuthContext';

type RowProps = {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  sub?: string;
  danger?: boolean;
  right?: React.ReactNode;
  onPress?: () => void;
};

function ProfileRow({ icon, label, sub, danger, right, onPress }: RowProps) {
  return (
    <Pressable style={styles.row} onPress={onPress}>
      <View style={[styles.rowIcon, danger && styles.rowIconDanger]}>
        <Ionicons name={icon} size={20} color={danger ? '#c0392b' : C.inkSoft} />
      </View>
      <View style={styles.rowBody}>
        <Text style={[styles.rowLabel, danger && styles.rowLabelDanger]}>{label}</Text>
        {sub ? <Text style={styles.rowSub}>{sub}</Text> : null}
      </View>
      {right}
      {!danger && <Ionicons name="chevron-forward" size={18} color={C.inkFaint} />}
    </Pressable>
  );
}

function BecomeMechanicSheet({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  return (
    <Modal transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.scrim} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={e => e.stopPropagation()}>
          <View style={styles.grab} />
          <View style={{ alignItems: 'center', paddingBottom: 4 }}>
            <View style={styles.becomeMecIcon}>
              <Ionicons name="construct" size={30} color={C.primary} />
            </View>
            <Text style={styles.sheetH2}>Become a Mecon partner</Text>
            <Text style={styles.sheetSub}>Accept jobs near you, set your own prices and get paid the same day.</Text>
          </View>
          <CardView inset style={{ marginTop: 16 }}>
            {([
              ['person-outline', 'Your details & ID', 'For verification'],
              ['construct-outline', 'Skills & specialties', 'What you can fix'],
              ['card-outline', 'Payout account', 'Where you get paid'],
            ] as const).map(([ic, t, s], i) => (
              <View key={i}>
                {i > 0 && <View style={styles.divider} />}
                <View style={styles.requireRow}>
                  <Ionicons name={ic} size={20} color={C.primary} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.requireTitle}>{t}</Text>
                    <Text style={styles.requireSub}>{s}</Text>
                  </View>
                  <Ionicons name="checkmark" size={17} color={C.primary} />
                </View>
              </View>
            ))}
          </CardView>
          <Pressable style={styles.primaryBtn} onPress={onDone}>
            <Text style={styles.primaryBtnText}>Activate partner mode (demo)</Text>
          </Pressable>
          <Text style={styles.sheetNote}>In the real app this is reviewed within 24 hours.</Text>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

export function ProfileScreen() {
  const { state, logout, becomeMechanic, updateUser } = useAuth();
  const [applying, setApplying] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [notifOn, setNotifOn] = useState(true);
  const user = state.user;
  const isMechanic = user?.isMechanic ?? false;

  if (!user) return null;

  const referralCode = `MECON-${user.name.split(' ')[0].toUpperCase()}`;
  const shareReferral = async () => {
    try {
      await Share.share({
        message: `Use my Mecon code ${referralCode} to get ₦500 off your first mechanic booking! Download Mecon now.`,
        title: 'Get ₦500 off Mecon',
      });
    } catch {/* ignore cancel */}
  };

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.topbar}>
        <Text style={styles.h1}>Profile</Text>
      </View>
      <ScrollView contentContainerStyle={styles.scroll}>
        {/* header card */}
        <CardView style={styles.headerCard}>
          <Avatar letter={user.name[0]} color={C.primary} size={62} radius={18} />
          <View style={{ flex: 1 }}>
            <Text style={styles.userName}>{user.name}</Text>
            <Text style={styles.userPhone}>{user.phone}</Text>
            <Text style={styles.userSince}>Member since Jan 2025</Text>
          </View>
          <Pressable style={styles.editBtn} onPress={() => setEditingProfile(true)}>
            <Ionicons name="create-outline" size={18} color={C.inkSoft} />
          </Pressable>
        </CardView>

        {/* referral card */}
        <CardView style={styles.referCard}>
          <View style={styles.referTop}>
            <View style={styles.referIcon}>
              <Ionicons name="gift-outline" size={22} color={C.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.referTitle}>Refer a friend, earn ₦500</Text>
              <Text style={styles.referSub}>Share your code — you both get ₦500 off</Text>
            </View>
          </View>
          <View style={styles.referCodeRow}>
            <Text style={styles.referCode}>{referralCode}</Text>
            <Pressable style={styles.referShareBtn} onPress={shareReferral}>
              <Ionicons name="share-social-outline" size={17} color="#fff" />
              <Text style={styles.referShareText}>Share</Text>
            </Pressable>
          </View>
        </CardView>

        {/* mechanic mode banner */}
        {isMechanic && (
          <Pressable style={styles.mechBanner}>
            <View style={styles.mechBannerIcon}>
              <Ionicons name="construct" size={22} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.mechBannerTitle}>Switch to Mechanic mode</Text>
              <Text style={styles.mechBannerSub}>You're a verified partner · start earning</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#fff" />
          </Pressable>
        )}

        {/* payment section */}
        <CardView style={styles.sectionCard}>
          <Text style={styles.eyebrow}>Payment</Text>
          <ProfileRow
            icon="card-outline"
            label="Payment methods"
            sub="•••• 4471 · 1 bank · USSD"
            onPress={() => Alert.alert('Payment Methods', 'Visa •••• 4471\nGTBank (USSD)\n\nAdd a new card or bank in the full release.')}
          />
          <View style={styles.divider} />
          <ProfileRow
            icon="receipt-outline"
            label="Payment history"
            sub="View receipts"
            onPress={() => Alert.alert('Payment History', 'May 12 — ₦4,200 (Flat Tyre)\nApr 28 — ₦6,500 (Battery)\nApr 3 — ₦12,000 (Engine)')}
          />
        </CardView>

        {/* account section */}
		<CardView style={styles.sectionCard}>
          <Text style={styles.eyebrow}>Account</Text>
          <ProfileRow
            icon="location-outline"
            label="Saved addresses"
            sub="Home · Work"
            onPress={() => Alert.alert('Saved Addresses', '🏠 Home — Allen Avenue, Ikeja\n🏢 Work — Victoria Island, Lagos\n\nManage addresses in the full release.')}
          />
          <View style={styles.divider} />
          <ProfileRow
            icon="notifications-outline"
            label="Notifications"
            onPress={() => setNotifOn(v => !v)}
            right={
              <View style={[styles.onPill, !notifOn && styles.offPill]}>
                <Text style={[styles.onPillText, !notifOn && styles.offPillText]}>{notifOn ? 'On' : 'Off'}</Text>
              </View>
            }
          />
          <View style={styles.divider} />
          <ProfileRow
            icon="settings-outline"
            label="Settings"
            onPress={() => Alert.alert('Settings', 'App language, dark mode, and advanced settings available in the full release.')}
          />
        </CardView>

        {/* support section */}
		<CardView style={styles.sectionCard}>
          <ProfileRow
            icon="help-circle-outline"
            label="Help & Support"
            sub="24/7 roadside helpline"
            onPress={() => Linking.openURL('tel:+2348001234567')}
          />
          <View style={styles.divider} />
          <ProfileRow
            icon="shield-outline"
            label="Safety & Trust"
            onPress={() => Alert.alert('Safety & Trust', 'All Mecon mechanics are background-checked and verified. Payments are held in escrow until work is complete. Full refund protection applies.')}
          />
        </CardView>

        {/* logout */}
		<CardView style={styles.sectionCard}>
          <ProfileRow icon="log-out-outline" label="Log out" danger onPress={logout} />
        </CardView>

        <Text style={styles.footer}>Mecon v1.0 · Made in Lagos 🇳🇬</Text>
      </ScrollView>

      {applying && (
        <BecomeMechanicSheet
          onClose={() => setApplying(false)}
          onDone={() => { setApplying(false); becomeMechanic(); }}
        />
      )}

      {editingProfile && (
        <EditProfileSheet
          user={user}
          onClose={() => setEditingProfile(false)}
          onSave={fields => updateUser(fields)}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  topbar: { padding: 16, paddingBottom: 8 },
  h1: { fontSize: 22, fontWeight: '700', color: C.ink },
  scroll: { padding: 16, paddingTop: 4, paddingBottom: 32, gap: 12 },
  headerCard: { flexDirection: 'row', alignItems: 'center', gap: 15 },
  userName: { fontSize: 19, fontWeight: '700', color: C.ink },
  userPhone: { fontSize: 13, color: C.inkFaint, marginTop: 2, fontVariant: ['tabular-nums'] },
  userSince: { fontSize: 12.5, color: C.inkFaint, marginTop: 2 },
  editBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
  statsRow: { flexDirection: 'row', gap: 10 },
  statCard: { flex: 1, alignItems: 'center', paddingVertical: 13, paddingHorizontal: 6 },
  statNum: { fontSize: 22, fontWeight: '700', color: C.primary },
  statLabel: { fontSize: 12, color: C.inkFaint, marginTop: 1, textAlign: 'center' },
  mechBanner: { flexDirection: 'row', alignItems: 'center', gap: 13, backgroundColor: C.primary, borderRadius: 16, padding: 15, paddingHorizontal: 16 },
  mechBannerIcon: { width: 44, height: 44, borderRadius: 13, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' },
  mechBannerTitle: { fontSize: 15.5, fontWeight: '700', color: '#fff' },
  mechBannerSub: { fontSize: 12.5, color: 'rgba(255,255,255,0.82)', marginTop: 1 },
  earnBanner: { flexDirection: 'row', alignItems: 'center', gap: 13, padding: 14, paddingHorizontal: 16 },
  earnBannerIcon: { width: 44, height: 44, borderRadius: 13, backgroundColor: C.primaryTint, alignItems: 'center', justifyContent: 'center' },
  earnTitle: { fontSize: 15, fontWeight: '700', color: C.ink },
  earnSub: { fontSize: 12.5, color: C.inkFaint, marginTop: 1 },
  sectionCard: { paddingHorizontal: 14, paddingVertical: 6 },
  eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 1.5, textTransform: 'uppercase', color: C.inkFaint, paddingTop: 12, paddingBottom: 4, paddingHorizontal: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 13, paddingVertical: 13, paddingHorizontal: 4 },
  rowIcon: { width: 42, height: 42, borderRadius: 12, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
  rowIconDanger: { backgroundColor: '#fdecea' },
  rowBody: { flex: 1 },
  rowLabel: { fontSize: 15, fontWeight: '600', color: C.ink },
  rowLabelDanger: { color: '#c0392b' },
  rowSub: { fontSize: 12.5, color: C.inkFaint, marginTop: 1 },
  onPill: { backgroundColor: C.primaryTint, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 100, marginRight: 6 },
  onPillText: { fontSize: 12, fontWeight: '700', color: C.primary },
  offPill: { backgroundColor: C.surface2 },
  offPillText: { color: C.inkFaint },
  divider: { height: 1.5, backgroundColor: C.lineSoft },
  footer: { textAlign: 'center', fontSize: 12.5, color: C.inkFaint, marginTop: 6 },
  referCard: { gap: 14 },
  referTop: { flexDirection: 'row', alignItems: 'center', gap: 13 },
  referIcon: { width: 46, height: 46, borderRadius: 13, backgroundColor: C.primaryTint, alignItems: 'center', justifyContent: 'center' },
  referTitle: { fontSize: 15, fontWeight: '700', color: C.ink },
  referSub: { fontSize: 12.5, color: C.inkFaint, marginTop: 2 },
  referCodeRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.surface2, borderRadius: 13, padding: 12, gap: 12 },
  referCode: { flex: 1, fontSize: 17, fontWeight: '800', color: C.primary, letterSpacing: 1.5, fontVariant: ['tabular-nums'] },
  referShareBtn: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: C.primary, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 10 },
  referShareText: { fontSize: 14, fontWeight: '700', color: '#fff' },
  scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: C.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, paddingBottom: 36 },
  grab: { width: 40, height: 4, borderRadius: 2, backgroundColor: C.line, alignSelf: 'center', marginBottom: 20 },
  becomeMecIcon: { width: 62, height: 62, borderRadius: 18, backgroundColor: C.primaryTint, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  sheetH2: { fontSize: 20, fontWeight: '700', color: C.ink, textAlign: 'center' },
  sheetSub: { fontSize: 14.5, color: C.inkSoft, textAlign: 'center', marginTop: 6, lineHeight: 21 },
  requireRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 4 },
  requireTitle: { fontSize: 14, fontWeight: '700', color: C.ink },
  requireSub: { fontSize: 12.5, color: C.inkFaint },
  primaryBtn: { height: 58, borderRadius: 16, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center', marginTop: 18 },
  primaryBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
  sheetNote: { textAlign: 'center', fontSize: 12.5, color: C.inkFaint, marginTop: 10 },
});
