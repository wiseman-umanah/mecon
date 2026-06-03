import React, { useCallback, useRef, useEffect } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import BottomSheet, { BottomSheetView, BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { Ionicons } from '@expo/vector-icons';
import { Avatar } from '../Avatar';
import { Btn } from '../Btn';
import { C } from '../../constants/colors';
import { CAT_MAP, MECH_REVIEWS, naira } from '../../constants/data';
import type { Mechanic } from '../../constants/data';

type Props = {
  mechanic: Mechanic | null;
  onClose: () => void;
  onRequest: (m: Mechanic) => void;
};

export function MechSheet({ mechanic: m, onClose, onRequest }: Props) {
  const ref = useRef<BottomSheet>(null);

  useEffect(() => {
    if (m) ref.current?.expand();
    else ref.current?.close();
  }, [m]);

  const handleChange = useCallback((index: number) => {
    if (index === -1) onClose();
  }, [onClose]);

  if (!m) return null;

  const reviews = MECH_REVIEWS[m.id] ?? [];

  return (
    <BottomSheet
      ref={ref}
      index={0}
      snapPoints={['60%', '88%']}
      enablePanDownToClose
      onClose={onClose}
      onChange={handleChange}
      backgroundStyle={styles.bg}
      handleIndicatorStyle={styles.handle}
    >
      <BottomSheetScrollView contentContainerStyle={styles.content}>
        {/* header */}
        <View style={styles.header}>
          <Avatar letter={m.name[0]} color={m.color} size={64} radius={18} />
          <View style={styles.headerText}>
            <View style={styles.nameRow}>
              <Text style={styles.name}>{m.name}</Text>
            </View>
            <Text style={styles.shop}>{m.shop}</Text>
            {m.verified && (
              <View style={styles.badge}>
                <Ionicons name="shield-checkmark" size={13} color={C.primary} />
                <Text style={styles.badgeText}>Verified by Mecon</Text>
              </View>
            )}
          </View>
        </View>

        {/* stats */}
        <View style={styles.stats}>
          {[
            { value: m.rating.toFixed(1), label: 'Rating',    icon: 'star' as const },
            { value: String(m.jobs),       label: 'Jobs done', icon: 'construct-outline' as const },
            { value: m.dist,               label: 'Away',      icon: 'location-outline' as const },
          ].map(s => (
            <View key={s.label} style={styles.stat}>
              <Ionicons name={s.icon} size={18} color={C.primary} />
              <Text style={styles.statVal}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* specialties */}
        <View style={styles.cats}>
          {m.cats.map(c => (
            <View key={c} style={styles.cat}>
              <Ionicons name={CAT_MAP[c]?.icon as any ?? 'construct-outline'} size={14} color={C.primary} />
              <Text style={styles.catText}>{CAT_MAP[c]?.label}</Text>
            </View>
          ))}
        </View>

        {/* price + eta */}
        <View style={styles.priceRow}>
          <View>
            <Text style={styles.priceLabel}>Typical call-out</Text>
            <Text style={styles.price}>from {naira(m.price)}</Text>
          </View>
          <View style={styles.eta}>
            <Ionicons name="time-outline" size={17} color={C.inkSoft} />
            <Text style={styles.etaText}>~{m.eta} min away</Text>
          </View>
        </View>

        <Btn
          label={`Request ${m.name.split(' ')[0]}`}
          onPress={() => onRequest(m)}
          variant="primary"
          size="lg"
          full
          icon={<Ionicons name="construct-outline" size={20} color="#f4f0e4" />}
        />

        {/* reviews */}
        {reviews.length > 0 && (
          <View style={styles.reviewsSection}>
            <View style={styles.reviewsHeader}>
              <Text style={styles.reviewsTitle}>Reviews</Text>
              <View style={styles.reviewsRating}>
                <Ionicons name="star" size={14} color={C.amber} />
                <Text style={styles.reviewsRatingText}>{m.rating} · {reviews.length} reviews</Text>
              </View>
            </View>
            {reviews.map((r, i) => (
              <View key={r.id}>
                {i > 0 && <View style={styles.reviewDivider} />}
                <View style={styles.reviewCard}>
                  <View style={styles.reviewHeader}>
                    <View style={[styles.reviewAvatar, { backgroundColor: r.userColor }]}>
                      <Text style={styles.reviewAvatarText}>{r.user[0]}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.reviewUser}>{r.user}</Text>
                      <Text style={styles.reviewDate}>{r.date}</Text>
                    </View>
                    <View style={styles.reviewStars}>
                      {[1, 2, 3, 4, 5].map(n => (
                        <Ionicons key={n} name="star" size={11} color={n <= r.stars ? C.amber : C.line} />
                      ))}
                    </View>
                  </View>
                  <Text style={styles.reviewText}>"{r.text}"</Text>
                </View>
              </View>
            ))}
          </View>
        )}
      </BottomSheetScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  bg: { backgroundColor: C.bg },
  handle: { backgroundColor: C.line, width: 42 },
  content: { paddingHorizontal: 20, paddingBottom: 36, gap: 16 },
  header: { flexDirection: 'row', gap: 14 },
  headerText: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  name: { fontSize: 20, fontWeight: '700', color: C.ink },
  shop: { fontSize: 13, color: C.inkSoft, marginTop: 2 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 7, backgroundColor: C.primaryTint, paddingHorizontal: 9, paddingVertical: 3, borderRadius: 100, alignSelf: 'flex-start' },
  badgeText: { fontSize: 12, fontWeight: '700', color: C.primary },
  stats: { flexDirection: 'row', gap: 10 },
  stat: { flex: 1, backgroundColor: C.surface2, borderRadius: 14, padding: 12, alignItems: 'center', gap: 4 },
  statVal: { fontSize: 16, fontWeight: '700', color: C.ink },
  statLabel: { fontSize: 12, color: C.inkFaint },
  cats: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cat: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.primaryTint, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 100 },
  catText: { fontSize: 12.5, fontWeight: '700', color: C.primary },
  priceRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: C.surface2, padding: 14, borderRadius: 14 },
  priceLabel: { fontSize: 12, color: C.inkFaint },
  price: { fontSize: 19, fontWeight: '800', color: C.ink, fontVariant: ['tabular-nums'] },
  eta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  etaText: { fontSize: 14, fontWeight: '700', color: C.inkSoft },
  reviewsSection: { gap: 12, borderTopWidth: 1.5, borderTopColor: C.lineSoft, paddingTop: 16 },
  reviewsHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  reviewsTitle: { fontSize: 15, fontWeight: '700', color: C.ink },
  reviewsRating: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  reviewsRatingText: { fontSize: 13, fontWeight: '700', color: C.inkSoft },
  reviewDivider: { height: 1, backgroundColor: C.lineSoft, marginVertical: 10 },
  reviewCard: { gap: 8 },
  reviewHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  reviewAvatar: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  reviewAvatarText: { fontSize: 13, fontWeight: '700', color: '#fff' },
  reviewUser: { fontSize: 13.5, fontWeight: '700', color: C.ink },
  reviewDate: { fontSize: 11.5, color: C.inkFaint, marginTop: 1 },
  reviewStars: { flexDirection: 'row', gap: 2 },
  reviewText: { fontSize: 13.5, color: C.inkSoft, lineHeight: 19 },
});
