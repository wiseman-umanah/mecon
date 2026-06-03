import React, { useRef, useEffect } from 'react';
import {
  View, Text, Pressable, StyleSheet, Animated, Easing,
  Dimensions, ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { C } from '../constants/colors';

const { width: SCREEN_W } = Dimensions.get('window');
const DRAWER_W = Math.round(SCREEN_W * 0.78);

type Props = {
  visible: boolean;
  onClose: () => void;
};

export function HomeSidebar({ visible, onClose }: Props) {
  const router = useRouter();
  const { top, bottom } = useSafeAreaInsets();
  const { state, logout } = useAuth();
  const user = state.user;

  const drawerAnim  = useRef(new Animated.Value(-DRAWER_W)).current;
  const overlayAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(drawerAnim, {
          toValue: 0, duration: 280,
          easing: Easing.out(Easing.cubic), useNativeDriver: true,
        }),
        Animated.timing(overlayAnim, {
          toValue: 1, duration: 280, useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(drawerAnim, {
          toValue: -DRAWER_W, duration: 220,
          easing: Easing.in(Easing.cubic), useNativeDriver: true,
        }),
        Animated.timing(overlayAnim, {
          toValue: 0, duration: 220, useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  const navigate = (path: string) => {
    onClose();
    setTimeout(() => router.push(path as any), 240);
  };

  const handleLogout = () => {
    onClose();
    setTimeout(() => logout(), 240);
  };

  return (
    <>
      {/* Scrim */}
      <Animated.View
        style={[StyleSheet.absoluteFill, styles.scrim, { opacity: overlayAnim }]}
        pointerEvents={visible ? 'auto' : 'none'}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>

      {/* Drawer panel */}
      <Animated.View
        style={[
          styles.drawer,
          { paddingTop: top + 8, paddingBottom: bottom + 16 },
          { transform: [{ translateX: drawerAnim }] },
        ]}
        pointerEvents={visible ? 'auto' : 'none'}
      >
        {/* Close */}
        <Pressable style={styles.closeBtn} onPress={onClose}>
          <Ionicons name="close" size={22} color={C.inkSoft} />
        </Pressable>

        {/* User card */}
        <Pressable style={styles.userCard} onPress={() => navigate('/(app)/profile')}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user?.name?.[0]?.toUpperCase() ?? '?'}
            </Text>
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={styles.userName} numberOfLines={1}>{user?.name ?? 'Guest'}</Text>
            <Text style={styles.userPhone} numberOfLines={1}>{user?.phone ?? ''}</Text>
          </View>
        </Pressable>

        <View style={styles.divider} />

        <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
          <SidebarItem icon="wallet-outline"       label="Payments"       onPress={() => navigate('/(app)/wallet')} />
          <SidebarItem icon="car-outline"       label="My Vehicles"       onPress={() => navigate('/(app)/vehicles')} />
          <SidebarItem icon="heart-outline"     label="Saved Mechanics"   onPress={() => navigate('/(app)/favorites')} />
          <SidebarItem icon="notifications-outline" label="Notifications" onPress={() => navigate('/(app)/notifications')} />

          <View style={styles.divider} />

          <SidebarItem icon="help-circle-outline" label="Support"  onPress={() => {}} />
          <SidebarItem icon="information-circle-outline" label="About" onPress={() => {}} />

        </ScrollView>
      </Animated.View>
    </>
  );
}

function SidebarItem({
  icon, label, onPress, danger,
}: {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  onPress: () => void;
  danger?: boolean;
}) {
  return (
    <Pressable style={styles.item} onPress={onPress}>
      <View style={[styles.itemIcon, danger && styles.itemIconDanger]}>
        <Ionicons name={icon} size={20} color={C.inkSoft} />
      </View>
      <Text style={[styles.itemLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  scrim:          { backgroundColor: 'rgba(0,0,0,0.46)', zIndex: 30 },
  drawer:         {
    position: 'absolute', left: 0, top: 0, bottom: 0,
    width: DRAWER_W,
    backgroundColor: C.surface,
    zIndex: 31,
    shadowColor: '#000',
    shadowOffset: { width: 4, height: 0 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 20,
  },
  closeBtn:       { alignSelf: 'flex-end', padding: 12, paddingTop: 0, marginRight: 4 },
  userCard:       { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingBottom: 18 },
  avatar:         { width: 46, height: 46, borderRadius: 23, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' },
  avatarText:     { fontSize: 20, fontWeight: '800', color: '#fff' },
  userName:       { fontSize: 16, fontWeight: '700', color: C.ink },
  userPhone:      { fontSize: 13, color: C.inkFaint, marginTop: 2 },
  divider:        { height: 1, backgroundColor: C.lineSoft, marginVertical: 8 },
  item:           { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 13, paddingHorizontal: 20 },
  itemIcon:       { width: 38, height: 38, borderRadius: 11, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
  itemIconDanger: { backgroundColor: '#fdecea' },
  itemLabel:      { flex: 1, fontSize: 15, fontWeight: '600', color: C.ink },
  footer:         { textAlign: 'center', fontSize: 12, color: C.inkFaint, paddingHorizontal: 20 },
});
