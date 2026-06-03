import React, { useState } from 'react';
import {
  View, Text, Pressable, ScrollView, TextInput,
  StyleSheet, Image, Modal, Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CardView } from '../../components/CardView';
import { Avatar } from '../../components/Avatar';
import { MechSheet } from '../../components/sheets/MechSheet';
import { MapWebView } from '../../components/MapWebView';
import { C } from '../../constants/colors';
import { MECHANICS, CATEGORIES, CAT_MAP, naira } from '../../constants/data';
import { useJob } from '../../context/JobContext';
import { useVehicles } from '../../context/VehiclesContext';
import type { Mechanic } from '../../constants/data';

function FlowHeader({ step, total, title, onBack }: { step: number; total: number; title: string; onBack: () => void }) {
  return (
    <View style={styles.header}>
      <View style={styles.headerRow}>
        <Pressable style={styles.backBtn} onPress={onBack}>
          <Ionicons name="chevron-back" size={22} color={C.ink} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={styles.stepLabel}>Step {step} of {total}</Text>
          <Text style={styles.stepTitle}>{title}</Text>
        </View>
      </View>
      <View style={styles.progressRow}>
        {Array.from({ length: total }).map((_, i) => (
          <View key={i} style={[styles.progressSeg, { backgroundColor: i < step ? C.primary : C.line }]} />
        ))}
      </View>
    </View>
  );
}

export function RequestFlowScreen() {
  const router = useRouter();
  const { category: categoryParam, mechId } = useLocalSearchParams<{ category?: string; mechId?: string }>();
  const { setJob } = useJob();
  const { vehicles } = useVehicles();
  const [step, setStep] = useState(1);
  const [cat, setCat] = useState<string | undefined>(categoryParam);
  const [vehId, setVehId] = useState<string | null>(null);
  const [selectedMech, setSelectedMech] = useState<Mechanic | null>(
    mechId ? (MECHANICS.find(m => m.id === mechId) ?? null) : null
  );
  const [previewMech, setPreviewMech] = useState<Mechanic | null>(null);
  const [note, setNote] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [locationText, setLocationText] = useState('Allen Avenue, Ikeja');
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [locationDraft, setLocationDraft] = useState('');
  const [searching, setSearching] = useState(false);

  const pickPhoto = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission required', 'Allow photo access to attach an image.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.8,
    });
    if (!result.canceled) setPhoto(result.assets[0].uri);
  };

  const TITLES: Record<number, string> = {
    1: "What's the problem?",
    2: 'Confirm location',
    3: 'Choose a mechanic',
    4: 'Review & request',
  };

  const resolvedVehId = vehId ?? (vehicles.find(v => v.isDefault)?.id ?? vehicles[0]?.id);
  const veh = vehicles.find(v => v.id === resolvedVehId) ?? vehicles[0];

  const matched = [...MECHANICS].sort((a, b) => {
    const am = cat && a.cats.includes(cat) ? 0 : 1;
    const bm = cat && b.cats.includes(cat) ? 0 : 1;
    return am - bm || a.eta - b.eta;
  });

  const back = () => {
    if (step === 1) router.back();
    else setStep(s => s - 1);
  };

  const next = () => {
    if (step === 2) {
      setSearching(true);
      setTimeout(() => { setSearching(false); setStep(3); }, 1600);
      return;
    }
    setStep(s => s + 1);
  };

  const confirm = () => {
    if (!selectedMech || !cat) return;
    const job = {
      id: 'j' + Date.now(),
      mech: selectedMech.id,
      vehicle: vehId,
      issue: cat,
      status: 1 as const,
      eta: selectedMech.eta,
    };
    setJob(job);
    router.replace('/(app)/flow/tracking');
  };

  const canContinue = step === 1 ? !!cat : step === 3 ? !!selectedMech : true;

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <FlowHeader step={step} total={4} title={TITLES[step]} onBack={back} />

      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        {/* STEP 1 — issue */}
        {step === 1 && (
          <View>
            <View style={styles.catGrid}>
              {CATEGORIES.map(c => (
                <Pressable
                  key={c.id}
                  style={[styles.catItem, cat === c.id && styles.catItemSel]}
                  onPress={() => setCat(c.id)}
                >
                  <View style={[styles.catIcon, cat === c.id && styles.catIconSel]}>
                    <Ionicons name={c.icon as any} size={24} color={cat === c.id ? '#fff' : C.primary} />
                  </View>
                  <Text style={[styles.catLabel, cat === c.id && styles.catLabelSel]}>{c.label}</Text>
                </Pressable>
              ))}
            </View>
            <View style={styles.field}>
              <Text style={styles.lab}>Describe it (optional)</Text>
              <View style={[styles.inputBox, { height: 'auto' as any, paddingVertical: 14, alignItems: 'flex-start' }]}>
                <TextInput
                  value={note}
                  onChangeText={setNote}
                  multiline
                  numberOfLines={3}
                  placeholder="e.g. car made a clicking sound then wouldn't start"
                  placeholderTextColor={C.inkFaint}
                  style={[styles.inp, { height: 72 }]}
                  textAlignVertical="top"
                />
              </View>
            </View>
            {photo ? (
              <Pressable style={styles.photoPreview} onPress={pickPhoto}>
                <Image source={{ uri: photo }} style={styles.photoImage} />
                <Pressable style={styles.removePhoto} onPress={() => setPhoto(null)}>
                  <Ionicons name="close-circle" size={22} color="#fff" />
                </Pressable>
              </Pressable>
            ) : (
              <Pressable style={styles.photoBtn} onPress={pickPhoto}>
                <Ionicons name="camera-outline" size={18} color={C.inkSoft} />
                <Text style={styles.photoBtnText}>Add a photo</Text>
              </Pressable>
            )}
          </View>
        )}

        {/* STEP 2 — location */}
        {step === 2 && (
          <View style={{ gap: 12 }}>
            <View style={styles.mapContainer}>
              <MapWebView mechanics={[]} style={StyleSheet.absoluteFill} />
              <View style={styles.mapDot} />
            </View>
            <CardView style={styles.locationCard}>
              <Ionicons name="location" size={22} color={C.primary} style={{ marginTop: 2 }} />
              <View style={{ flex: 1 }}>
                <Text style={styles.locTitle}>{locationText}</Text>
                <Text style={styles.locMeta}>Lagos, Nigeria · GPS accurate to 8m</Text>
              </View>
              <Pressable onPress={() => { setLocationDraft(locationText); setLocationModalOpen(true); }}>
                <Text style={styles.changeText}>Change</Text>
              </Pressable>
            </CardView>
            <View style={styles.field}>
              <Text style={styles.lab}>Landmark / note for mechanic</Text>
              <View style={styles.inputBox}>
                <Ionicons name="flag-outline" size={18} color={C.inkFaint} />
                <TextInput
                  value={note}
                  onChangeText={setNote}
                  placeholder="Opposite GTBank, white gate"
                  placeholderTextColor={C.inkFaint}
                  style={styles.inp}
                />
              </View>
            </View>
            <View>
              <Text style={[styles.lab, { marginBottom: 8 }]}>Which vehicle?</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingHorizontal: 2 }}>
                {vehicles.map(v => (
                  <Pressable
                    key={v.id}
                    onPress={() => setVehId(v.id)}
                    style={[styles.vehCard, resolvedVehId === v.id && styles.vehCardSel]}
                  >
                    <View style={styles.vehTop}>
                      <Ionicons name="car-outline" size={18} color={C.primary} />
                      <Text style={styles.vehName}>{v.make} {v.model}</Text>
                    </View>
                    <Text style={styles.vehPlate}>{v.plate}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          </View>
        )}

        {/* STEP 3 — match */}
        {step === 3 && (
          searching ? (
            <View style={styles.searchingBox}>
              <View style={styles.searchRing}>
                <View style={styles.searchInner}>
                  <Ionicons name="search" size={26} color="#fff" />
                </View>
              </View>
              <Text style={styles.searchingTitle}>Finding mechanics near you…</Text>
              <Text style={styles.searchingSub}>
                Matching {cat ? CAT_MAP[cat]?.label : 'nearby'} specialists within 5 km
              </Text>
            </View>
          ) : (
            <View>
              <View style={styles.availPill}>
                <View style={styles.availDot} />
                <Text style={styles.availText}>{matched.length} available now</Text>
              </View>
              <View style={{ gap: 10 }}>
                {matched.map(m => {
                  const sel = selectedMech?.id === m.id;
                  return (
                    <Pressable key={m.id} style={[styles.mechCard, sel && styles.mechCardSel]} onPress={() => setSelectedMech(m)}>
                      <View style={styles.mechCardRow}>
                        <View style={[styles.radioCircle, sel && styles.radioCircleSel]} />
                        <Avatar letter={m.name[0]} color={m.color} size={46} radius={12} />
                        <View style={{ flex: 1 }}>
                          <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                            <Text style={styles.mechName}>{m.name}</Text>
                            {m.verified && <Ionicons name="shield-checkmark" size={14} color={C.primary} />}
                          </View>
                          <View style={{ flexDirection: 'row', gap: 4, alignItems: 'center', marginTop: 3 }}>
                            <Ionicons name="star" size={13} color={C.amber} />
                            <Text style={styles.mechRating}>{m.rating.toFixed(1)}</Text>
                            <Text style={styles.mechJobs}>· {m.jobs} jobs</Text>
                          </View>
                        </View>
                        <View style={{ alignItems: 'flex-end' }}>
                          <Text style={styles.mechEta}>{m.eta} min</Text>
                          <Text style={styles.mechDist}>{m.dist}</Text>
                        </View>
                      </View>
                      <View style={styles.mechCardFooter}>
                        <Text style={styles.mechPrice}>from {naira(m.price)}</Text>
                        <Pressable onPress={() => setPreviewMech(m)}>
                          <Text style={styles.viewProfile}>View profile</Text>
                        </Pressable>
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )
        )}

        {/* STEP 4 — confirm */}
        {step === 4 && selectedMech && (
          <View style={{ gap: 12 }}>
            <CardView padding={0} style={{ overflow: 'hidden' }}>
              <View style={styles.confirmMap}>
                <MapWebView mechanics={[selectedMech]} style={StyleSheet.absoluteFill} />
              </View>
              <View style={{ padding: 16 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 13 }}>
                  <Avatar letter={selectedMech.name[0]} color={selectedMech.color} size={48} radius={13} />
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                      <Text style={styles.mechName}>{selectedMech.name}</Text>
                      {selectedMech.verified && <Ionicons name="shield-checkmark" size={14} color={C.primary} />}
                    </View>
                    <Text style={styles.mechJobs}>{selectedMech.shop}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={[styles.mechEta, { fontSize: 16 }]}>{selectedMech.eta} min</Text>
                    <Text style={styles.mechDist}>ETA</Text>
                  </View>
                </View>
              </View>
            </CardView>

            <CardView style={{ gap: 12 }}>
              {([
                ['Issue', cat ? CAT_MAP[cat]?.label : '—'],
                ['Vehicle', `${veh.make} ${veh.model} · ${veh.plate}`],
                ['Location', 'Allen Avenue, Ikeja'],
                ['Payment', '•••• 4471'],
              ] as [string, string][]).map(([k, v], i) => (
                <View key={i} style={styles.summaryRow}>
                  <Text style={styles.summaryKey}>{k}</Text>
                  <Text style={styles.summaryVal}>{v}</Text>
                </View>
              ))}
              <View style={styles.dashedDivider} />
              <View style={styles.summaryRow}>
                <Text style={styles.summaryKey}>Estimated total</Text>
                <Text style={styles.totalVal}>{naira(selectedMech.price)}–{naira(selectedMech.price + 4000)}</Text>
              </View>
              <Text style={styles.totalNote}>Final price confirmed by mechanic after inspection.</Text>
            </CardView>
          </View>
        )}
      </ScrollView>

      {/* footer CTA */}
      {!(step === 3 && searching) && (
        <View style={styles.footer}>
          {step < 4 ? (
            <Pressable
              style={[styles.continueBtn, !canContinue && styles.continueBtnDisabled]}
              disabled={!canContinue}
              onPress={next}
            >
              <Text style={styles.continueBtnText}>Continue</Text>
            </Pressable>
          ) : (
            <Pressable style={styles.confirmBtn} onPress={confirm}>
              <Ionicons name="checkmark" size={20} color="#fff" />
              <Text style={styles.confirmBtnText}>Confirm request</Text>
            </Pressable>
          )}
        </View>
      )}

      <MechSheet
        mechanic={previewMech}
        onClose={() => setPreviewMech(null)}
        onRequest={m => {
          setPreviewMech(null);
          setSelectedMech(m);
        }}
      />

      {/* location picker modal */}
      <Modal transparent animationType="fade" visible={locationModalOpen} onRequestClose={() => setLocationModalOpen(false)}>
        <Pressable style={styles.locScrim} onPress={() => setLocationModalOpen(false)}>
          <Pressable style={styles.locModal} onPress={e => e.stopPropagation()}>
            <Text style={styles.locModalTitle}>Change location</Text>
            <View style={styles.locInputBox}>
              <Ionicons name="location-outline" size={20} color={C.primary} />
              <TextInput
                value={locationDraft}
                onChangeText={setLocationDraft}
                style={styles.inp}
                placeholderTextColor={C.inkFaint}
                placeholder="Enter your location"
                autoFocus
              />
            </View>
            <View style={styles.locModalBtns}>
              <Pressable style={styles.locCancelBtn} onPress={() => setLocationModalOpen(false)}>
                <Text style={styles.locCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={styles.locSaveBtn}
                onPress={() => { setLocationText(locationDraft.trim() || locationText); setLocationModalOpen(false); }}
              >
                <Text style={styles.locSaveText}>Confirm</Text>
              </Pressable>
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  header: { padding: 16, paddingBottom: 12, backgroundColor: C.surface, borderBottomWidth: 1, borderBottomColor: C.lineSoft },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  backBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
  stepLabel: { fontSize: 12, fontWeight: '700', color: C.inkFaint },
  stepTitle: { fontSize: 17, fontWeight: '700', color: C.ink, marginTop: 1 },
  progressRow: { flexDirection: 'row', gap: 5 },
  progressSeg: { flex: 1, height: 5, borderRadius: 3 },
  scroll: { padding: 16, paddingBottom: 24 },
  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 18 },
  catItem: { width: '30%', alignItems: 'center', gap: 6, padding: 12, borderRadius: 16, backgroundColor: C.surface, borderWidth: 1.5, borderColor: C.line },
  catItemSel: { backgroundColor: C.primaryTint, borderColor: C.primary },
  catIcon: { width: 48, height: 48, borderRadius: 14, backgroundColor: C.primaryTint, alignItems: 'center', justifyContent: 'center' },
  catIconSel: { backgroundColor: C.primary },
  catLabel: { fontSize: 12, fontWeight: '600', color: C.inkSoft, textAlign: 'center', lineHeight: 15 },
  catLabelSel: { color: C.primary, fontWeight: '700' },
  field: { marginBottom: 12 },
  lab: { fontSize: 13, fontWeight: '600', color: C.inkSoft, marginBottom: 7, marginLeft: 2 },
  inputBox: { flexDirection: 'row', alignItems: 'center', height: 56, backgroundColor: C.surface, borderRadius: 15, borderWidth: 1.5, borderColor: C.line, paddingHorizontal: 16, gap: 10 },
  inp: { flex: 1, fontSize: 15, color: C.ink },
  photoBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 50, borderRadius: 14, borderWidth: 1.5, borderColor: C.line, borderStyle: 'dashed' },
  photoBtnText: { fontSize: 14, fontWeight: '600', color: C.inkSoft },
  photoPreview: { height: 120, borderRadius: 14, overflow: 'hidden', position: 'relative' },
  photoImage: { width: '100%', height: '100%' },
  removePhoto: { position: 'absolute', top: 8, right: 8 },
  mapContainer: { height: 200, borderRadius: 18, overflow: 'hidden', position: 'relative' },
  mapDot: { position: 'absolute', width: 16, height: 16, borderRadius: 8, backgroundColor: C.primary, top: '50%', left: '50%', marginTop: -8, marginLeft: -8, borderWidth: 3, borderColor: '#fff' },
  locationCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  locTitle: { fontSize: 15, fontWeight: '700', color: C.ink },
  locMeta: { fontSize: 12.5, color: C.inkFaint, marginTop: 2 },
  changeText: { fontSize: 13.5, fontWeight: '700', color: C.primary },
  vehCard: { padding: 12, paddingHorizontal: 14, borderRadius: 14, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.surface },
  vehCardSel: { borderColor: C.primary, backgroundColor: C.primaryTint },
  vehTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  vehName: { fontSize: 14, fontWeight: '700', color: C.ink },
  vehPlate: { fontSize: 12, color: C.inkFaint, marginTop: 4, fontVariant: ['tabular-nums'] },
  searchingBox: { alignItems: 'center', paddingVertical: 60, paddingHorizontal: 20 },
  searchRing: { width: 90, height: 90, borderRadius: 45, borderWidth: 2, borderColor: C.primaryLight, alignItems: 'center', justifyContent: 'center', marginBottom: 24 },
  searchInner: { width: 46, height: 46, borderRadius: 23, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' },
  searchingTitle: { fontSize: 19, fontWeight: '700', color: C.ink, textAlign: 'center' },
  searchingSub: { fontSize: 14, color: C.inkSoft, textAlign: 'center', marginTop: 6, lineHeight: 20 },
  availPill: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: C.primaryTint, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 100, alignSelf: 'flex-start', marginBottom: 12 },
  availDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: C.primaryMid },
  availText: { fontSize: 13, fontWeight: '700', color: C.primary },
  mechCard: { backgroundColor: C.surface, borderRadius: 16, padding: 14, borderWidth: 1.5, borderColor: 'transparent' },
  mechCardSel: { borderColor: C.primary },
  mechCardRow: { flexDirection: 'row', alignItems: 'center', gap: 13 },
  radioCircle: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: C.line },
  radioCircleSel: { borderWidth: 7, borderColor: C.primary },
  mechName: { fontSize: 15, fontWeight: '700', color: C.ink },
  mechRating: { fontSize: 13, fontWeight: '700', color: C.ink },
  mechJobs: { fontSize: 12.5, color: C.inkFaint },
  mechEta: { fontSize: 15, fontWeight: '700', color: C.accent },
  mechDist: { fontSize: 12, color: C.inkFaint, marginTop: 1 },
  mechCardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 11, paddingTop: 11, borderTopWidth: 1.5, borderTopColor: C.lineSoft },
  mechPrice: { fontSize: 13.5, fontWeight: '700', color: C.ink, fontVariant: ['tabular-nums'] },
  viewProfile: { fontSize: 13, fontWeight: '700', color: C.primary },
  confirmMap: { height: 130 },
  summaryRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  summaryKey: { fontSize: 14, color: C.inkSoft },
  summaryVal: { fontSize: 14, fontWeight: '700', color: C.ink, textAlign: 'right', maxWidth: 200 },
  dashedDivider: { height: 1.5, borderWidth: 1, borderColor: C.line, borderStyle: 'dashed', marginVertical: 4 },
  totalVal: { fontSize: 17, fontWeight: '800', color: C.ink, fontVariant: ['tabular-nums'] },
  totalNote: { fontSize: 12.5, color: C.inkFaint },
  footer: { padding: 16, borderTopWidth: 1.5, borderTopColor: C.line, backgroundColor: C.surface },
  continueBtn: { height: 58, borderRadius: 16, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' },
  continueBtnDisabled: { backgroundColor: C.line },
  continueBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
  confirmBtn: { height: 58, borderRadius: 16, backgroundColor: C.accent, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  confirmBtnText: { fontSize: 16, fontWeight: '700', color: '#fff' },
  locScrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', paddingHorizontal: 24 },
  locModal: { backgroundColor: C.surface, borderRadius: 20, padding: 20 },
  locModalTitle: { fontSize: 18, fontWeight: '700', color: C.ink, marginBottom: 14 },
  locInputBox: { flexDirection: 'row', alignItems: 'center', height: 56, backgroundColor: C.bg, borderRadius: 15, borderWidth: 1.5, borderColor: C.line, paddingHorizontal: 16, gap: 10, marginBottom: 16 },
  locModalBtns: { flexDirection: 'row', gap: 10 },
  locCancelBtn: { flex: 1, height: 50, borderRadius: 14, borderWidth: 1.5, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  locCancelText: { fontSize: 15, fontWeight: '700', color: C.inkSoft },
  locSaveBtn: { flex: 1, height: 50, borderRadius: 14, backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center' },
  locSaveText: { fontSize: 15, fontWeight: '700', color: '#fff' },
});
