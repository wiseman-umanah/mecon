import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { CardView } from '../../components/CardView';
import { AnimatedPressable } from '../../components/AnimatedPressable';
import { C } from '../../constants/colors';
import { MECH_MAP, ESTIMATE_ITEMS, SERVICE_FEE, naira } from '../../constants/data';
import { useJob } from '../../context/JobContext';
import { useToast } from '../../context/ToastContext';
import { haptic } from '../../utils/haptics';

export function SuccessScreen() {
  const router = useRouter();
  const { state, clearJob } = useJob();
  const { showToast } = useToast();
  const [rating, setRating] = useState(0);
  const [reviewText, setReviewText] = useState('');
  const [saved, setSaved] = useState(false);

  const job = state.activeJob;
  const m = job ? MECH_MAP[job.mech] : null;
  const subtotal = ESTIMATE_ITEMS.reduce((s, i) => s + i.amount, 0);
  const total = subtotal + SERVICE_FEE;

  const handleDone = () => {
    clearJob();
    router.replace('/(app)/(tabs)/');
  };

  return (
    <LinearGradient colors={['#0b95e8', '#075c97']} style={styles.root} start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }}>
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
        <ScrollView contentContainerStyle={styles.scroll}>
          {/* check icon */}
          <View style={styles.iconWrap}>
            <View style={styles.checkCircle}>
              <Ionicons name="checkmark" size={52} color="#fff" />
            </View>
          </View>

          <Text style={styles.title}>Payment complete</Text>
          <Text style={styles.sub}>
            You paid <Text style={styles.amount}>{naira(total)}</Text>
            {m ? ` to ${m.name}.` : '.'}
          </Text>
          <Text style={styles.ref}>Ref · MEC-7F3A91KX</Text>

          {/* rating card */}
          <CardView style={styles.ratingCard}>
            <Text style={styles.ratingTitle}>
              How was {m ? m.name.split(' ')[0] : 'the mechanic'}?
            </Text>
            <View style={styles.stars}>
              {[1, 2, 3, 4, 5].map(n => (
                <Pressable key={n} onPress={() => { haptic.light(); setRating(n); }} hitSlop={8}>
                  <Ionicons
                    name={n <= rating ? 'star' : 'star-outline'}
                    size={36}
                    color={n <= rating ? C.amber : C.line}
                  />
                </Pressable>
              ))}
            </View>
            {rating > 0 && (
              <TextInput
                style={styles.reviewInput}
                placeholder={`Tell others about ${m?.name.split(' ')[0] ?? 'the mechanic'}…`}
                placeholderTextColor={C.inkFaint}
                multiline
                numberOfLines={3}
                value={reviewText}
                onChangeText={setReviewText}
                textAlignVertical="top"
              />
            )}
            <AnimatedPressable
              style={[styles.favBtn, saved && styles.favBtnSaved]}
              onPress={() => {
                if (!saved) { haptic.medium(); showToast(`${m?.name.split(' ')[0] ?? 'Mechanic'} saved to favourites`, 'success'); }
                setSaved(true);
              }}
            >
              <Ionicons name={saved ? 'heart' : 'heart-outline'} size={18} color={saved ? '#c0392b' : C.primary} />
              <Text style={[styles.favBtnText, saved && styles.favBtnSavedText]}>
                {saved ? 'Saved to favourites' : 'Save to favourites'}
              </Text>
            </AnimatedPressable>
          </CardView>
        </ScrollView>

        {/* done button */}
        <View style={styles.footer}>
          <AnimatedPressable style={styles.doneBtn} onPress={() => { haptic.success(); handleDone(); }}>
            <Text style={styles.doneBtnText}>Done</Text>
          </AnimatedPressable>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { flexGrow: 1, padding: 24, alignItems: 'center', justifyContent: 'center', paddingTop: 40 },
  iconWrap: { marginBottom: 26 },
  checkCircle: {
    width: 96, height: 96, borderRadius: 48,
    backgroundColor: C.accent,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: C.accent, shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.5, shadowRadius: 40, elevation: 20,
  },
  title: { fontSize: 28, fontWeight: '800', color: '#f4f0e4', textAlign: 'center', letterSpacing: -0.5 },
  sub: { fontSize: 16, color: 'rgba(255,255,255,0.75)', textAlign: 'center', marginTop: 8 },
  amount: { fontWeight: '700', fontVariant: ['tabular-nums'] },
  ref: { fontSize: 12, color: 'rgba(255,255,255,0.4)', marginTop: 6, fontVariant: ['tabular-nums'] },
  ratingCard: { marginTop: 28, width: '100%', alignItems: 'center' },
  ratingTitle: { fontSize: 16, fontWeight: '700', color: C.ink, textAlign: 'center' },
  stars: { flexDirection: 'row', gap: 8, marginTop: 14, marginBottom: 14 },
  favBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 48, paddingHorizontal: 20, borderRadius: 14, borderWidth: 1.5, borderColor: C.line },
  favBtnText: { fontSize: 14.5, fontWeight: '700', color: C.primary },
  favBtnSaved: { borderColor: '#f5c6cb', backgroundColor: '#fff5f5' },
  favBtnSavedText: { color: '#c0392b' },
  reviewInput: { width: '100%', fontSize: 14, color: C.ink, backgroundColor: C.surface2, borderRadius: 12, padding: 12, minHeight: 72, borderWidth: 1, borderColor: C.line, marginBottom: 4 },
  footer: { padding: 16 },
  doneBtn: { height: 58, borderRadius: 16, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center' },
  doneBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
});
