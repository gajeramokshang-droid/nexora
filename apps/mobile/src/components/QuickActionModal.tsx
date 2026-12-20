import React, { useEffect, useRef, useState } from 'react';
import {
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { COLORS, RADII, SPACING } from '../theme/tokens';
import { BannerMessage, ObsidianButton, PillInput, SecondaryButton } from './UI';
import { apiRequest } from '../services/api';

/* ── Types ──────────────────────────────────────────── */
type QuickMode = 'MENU' | 'FEED' | 'RFQ' | 'VISITOR';
type ImageTab  = 'UPLOAD' | 'URL';

/* ── Helpers ────────────────────────────────────────── */
async function pickImageNative(): Promise<string | null> {
  try {
    // Dynamic import so the bundle still works if expo-image-picker is absent
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const IP = require('expo-image-picker');
    const perm = await IP.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return null;
    const result = await IP.launchImageLibraryAsync({
      mediaTypes: IP.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.85,
    });
    if (result.canceled) return null;
    return result.assets?.[0]?.uri ?? null;
  } catch {
    return null;
  }
}

/* ── Web file-input helper ──────────────────────────── */
function pickImageWeb(): Promise<string | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) { resolve(null); return; }
      const reader = new FileReader();
      reader.onload = (e) => resolve((e.target?.result as string) ?? null);
      reader.readAsDataURL(file);
    };
    input.click();
  });
}

/* ── Image Picker Sub-component ─────────────────────── */
function ImagePicker({
  localUri,
  urlValue,
  onLocalPick,
  onUrlChange,
  onRemove,
}: {
  localUri: string | null;
  urlValue: string;
  onLocalPick: (uri: string) => void;
  onUrlChange: (val: string) => void;
  onRemove: () => void;
}) {
  const [tab, setTab] = useState<ImageTab>('UPLOAD');

  const handlePick = async () => {
    const uri =
      Platform.OS === 'web'
        ? await pickImageWeb()
        : await pickImageNative();
    if (uri) onLocalPick(uri);
  };

  /* Preview URI — prefer local pick, fallback to URL input */
  const previewUri = localUri || (tab === 'URL' && urlValue.trim() ? urlValue.trim() : null);

  return (
    <View style={pickerStyles.wrap}>
      <Text style={pickerStyles.label}>Image (optional)</Text>

      {/* Tab switcher */}
      <View style={pickerStyles.tabs}>
        {(['UPLOAD', 'URL'] as ImageTab[]).map((t) => (
          <Pressable
            key={t}
            onPress={() => setTab(t)}
            style={[pickerStyles.tab, tab === t && pickerStyles.tabActive]}
          >
            <Ionicons
              name={t === 'UPLOAD' ? 'image-outline' : 'link-outline'}
              size={14}
              color={tab === t ? COLORS.primary : COLORS.textSecondary}
            />
            <Text style={[pickerStyles.tabText, tab === t && pickerStyles.tabTextActive]}>
              {t === 'UPLOAD' ? 'Upload / Gallery' : 'Image URL'}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Upload tab */}
      {tab === 'UPLOAD' && !localUri && (
        <Pressable onPress={handlePick} style={pickerStyles.dropZone}>
          <Ionicons name="cloud-upload-outline" size={28} color={COLORS.primary} />
          <Text style={pickerStyles.dropTitle}>Tap to browse gallery</Text>
          <Text style={pickerStyles.dropSub}>
            {Platform.OS === 'web' ? 'or drag & drop an image here' : 'JPG, PNG or WEBP'}
          </Text>
        </Pressable>
      )}

      {/* URL tab */}
      {tab === 'URL' && !localUri && (
        <PillInput
          placeholder="https://images.unsplash.com/…"
          value={urlValue}
          onChangeText={onUrlChange}
          autoCapitalize="none"
          autoCorrect={false}
        />
      )}

      {/* Live preview */}
      {previewUri ? (
        <View style={pickerStyles.previewWrap}>
          <Image
            source={{ uri: previewUri }}
            style={pickerStyles.preview}
            resizeMode="cover"
          />
          <Pressable onPress={onRemove} style={pickerStyles.removeBtn}>
            <Ionicons name="close-circle" size={22} color={COLORS.roseText} />
          </Pressable>
          <Pressable onPress={handlePick} style={pickerStyles.changeBtn}>
            <Ionicons name="swap-horizontal-outline" size={13} color={COLORS.primary} />
            <Text style={pickerStyles.changeBtnText}>Change</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

/* ── Main Modal ─────────────────────────────────────── */
export function QuickActionModal() {
  const { quickActionOpen, setQuickActionOpen, quickActionInitialMode } = useAuth();
  const router = useRouter();

  const [mode, setMode] = useState<QuickMode>('MENU');

  /* Sync mode whenever the modal opens with a specific initial mode */
  useEffect(() => {
    if (quickActionOpen) {
      setMode((quickActionInitialMode as QuickMode) ?? 'MENU');
    }
  }, [quickActionOpen, quickActionInitialMode]);

  /* Feed post state */
  const [caption,      setCaption]      = useState('');
  const [localImageUri, setLocalImageUri] = useState<string | null>(null);
  const [imageUrl,     setImageUrl]     = useState('');
  const [hashtagsText, setHashtagsText] = useState('#NEXORA #CrossCommunity');

  /* RFQ state */
  const [rfqTitle,    setRfqTitle]    = useState('');
  const [rfqCategory, setRfqCategory] = useState('IT & Software');
  const [rfqBudget,   setRfqBudget]   = useState('');
  const [rfqDesc,     setRfqDesc]     = useState('');

  /* Visitor pass state */
  const [visitorName,     setVisitorName]     = useState('');
  const [visitorPhone,    setVisitorPhone]    = useState('');
  const [visitorBusiness, setVisitorBusiness] = useState('');
  const [issuedPassToken, setIssuedPassToken] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error,      setError]      = useState<string | null>(null);
  const [success,    setSuccess]    = useState<string | null>(null);

  const resetAndClose = () => {
    setMode('MENU');
    setError(null);
    setSuccess(null);
    setIssuedPassToken(null);
    setCaption('');
    setLocalImageUri(null);
    setImageUrl('');
    setQuickActionOpen(false);
  };

  /* ── Feed publish ───────────────────────────────── */
  const handleCreateFeed = async () => {
    if (caption.trim().length < 3) {
      setError('Please enter a caption (at least 3 characters).');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const hashtags = hashtagsText
        .split(/\s+/)
        .filter(Boolean)
        .map((t) => (t.startsWith('#') ? t : `#${t}`));

      /* Prefer local pick URI, fall back to URL input */
      const resolvedImageUrl = localImageUri || imageUrl.trim() || undefined;

      await apiRequest('/feeds', {
        method: 'POST',
        body: JSON.stringify({
          caption: caption.trim(),
          imageUrl: resolvedImageUrl,
          hashtags,
        }),
      });
      setSuccess('Feed post published across NEXORA!');
      setTimeout(() => {
        resetAndClose();
        router.push('/(drawer)/feeds');
      }, 700);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  /* ── RFQ publish ────────────────────────────────── */
  const handleCreateRfq = async () => {
    if (rfqTitle.trim().length < 3 || rfqDesc.trim().length < 10) {
      setError('Enter a title and at least 10 characters of description.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await apiRequest('/marketplace', {
        method: 'POST',
        body: JSON.stringify({
          type: 'REQUIREMENT',
          title: rfqTitle.trim(),
          category: rfqCategory.trim(),
          budget: rfqBudget.trim() || undefined,
          description: rfqDesc.trim(),
        }),
      });
      setSuccess('Business Requirement (RFQ) posted to all 8 communities!');
      setRfqTitle('');
      setRfqDesc('');
      setRfqBudget('');
      setTimeout(() => {
        resetAndClose();
        router.push('/linked/marketplace');
      }, 700);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  /* ── Visitor pass ───────────────────────────────── */
  const handleIssueVisitor = async () => {
    if (visitorName.trim().length < 2 || visitorPhone.trim().length < 8) {
      setError('Visitor name and valid phone number are required.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const events = await apiRequest<Array<{ id: string }>>('/events');
      const targetEventId = events[0]?.id;
      if (!targetEventId) throw new Error('No upcoming event found.');
      const pass = await apiRequest<{ qrToken: string }>(
        `/events/${targetEventId}/visitor-pass`,
        {
          method: 'POST',
          body: JSON.stringify({
            visitorName: visitorName.trim(),
            visitorPhone: visitorPhone.trim(),
            visitorBusiness: visitorBusiness.trim() || undefined,
          }),
        }
      );
      setIssuedPassToken(pass.qrToken);
      setSuccess(`QR Guest Pass generated: ${pass.qrToken}`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  /* ── Title helper ───────────────────────────────── */
  const sheetTitle =
    mode === 'MENU'    ? 'Quick Actions' :
    mode === 'FEED'    ? 'Share Business Win' :
    mode === 'RFQ'     ? 'Post Requirement (RFQ)' :
                         'Invite Visitor (QR Pass)';

  return (
    <Modal
      visible={quickActionOpen}
      animationType="slide"
      transparent
      onRequestClose={resetAndClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          {/* Handle bar */}
          <View style={styles.handle} />

          {/* Header */}
          <View style={styles.topRow}>
            {mode !== 'MENU' && (
              <Pressable onPress={() => setMode('MENU')} style={styles.backBtn}>
                <Ionicons name="arrow-back" size={18} color={COLORS.primary} />
              </Pressable>
            )}
            <Text style={styles.title}>{sheetTitle}</Text>
            <Pressable onPress={resetAndClose} style={styles.closeBtn}>
              <Ionicons name="close" size={19} color={COLORS.textPrimary} />
            </Pressable>
          </View>

          <BannerMessage type="error"   message={error}   />
          <BannerMessage type="success" message={success} />

          {/* ── MENU grid ───────────────────────────── */}
          {mode === 'MENU' && (() => {
            const items = [
              {
                mode: 'REFERRAL' as const,
                icon: 'swap-horizontal' as const,
                title: 'Give Referral',
                sub: 'Same or cross-community',
                color: COLORS.primary,
                action: () => { resetAndClose(); router.push('/(tabs)/referrals'); },
              },
              {
                mode: 'FEED' as const,
                icon: 'camera-outline' as const,
                title: 'Share Business Win',
                sub: 'Photo, win & hashtags',
                color: '#00C853',
                action: () => { setError(null); setMode('FEED'); },
              },
              {
                mode: 'RFQ' as const,
                icon: 'briefcase-outline' as const,
                title: 'Post Requirement',
                sub: 'Source from 8 communities',
                color: '#FF9800',
                action: () => { setError(null); setMode('RFQ'); },
              },
              {
                mode: 'VISITOR' as const,
                icon: 'qr-code-outline' as const,
                title: 'Invite Visitor',
                sub: 'Generate QR Guest Pass',
                color: '#FF5252',
                action: () => { setError(null); setMode('VISITOR'); },
              },
            ];
            return (
              <View style={styles.grid}>
                {[items.slice(0, 2), items.slice(2, 4)].map((row, rowIdx) => (
                  <View key={rowIdx} style={styles.gridRow}>
                    {row.map((item) => (
                      <Pressable
                        key={item.mode}
                        onPress={item.action}
                        style={({ pressed }) => [styles.actionCard, pressed && { opacity: 0.88 }]}
                      >
                        <View style={[styles.actionIcon, { backgroundColor: item.color + '18' }]}>
                          <Ionicons name={item.icon} size={22} color={item.color} />
                        </View>
                        <Text style={[styles.actionTitle, { color: item.color }]}>{item.title}</Text>
                        <Text style={styles.actionSub}>{item.sub}</Text>
                      </Pressable>
                    ))}
                  </View>
                ))}
              </View>
            );
          })()}

          {/* ── FEED form ───────────────────────────── */}
          {mode === 'FEED' && (
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <PillInput
                label="Caption *"
                placeholder="Share a closed deal, milestone, or showcase…"
                multiline
                value={caption}
                onChangeText={setCaption}
              />

              <ImagePicker
                localUri={localImageUri}
                urlValue={imageUrl}
                onLocalPick={(uri) => { setLocalImageUri(uri); setImageUrl(''); }}
                onUrlChange={(val) => { setImageUrl(val); setLocalImageUri(null); }}
                onRemove={() => { setLocalImageUri(null); setImageUrl(''); }}
              />

              <PillInput
                label="Hashtags"
                placeholder="#NEXORA #CrossCommunity"
                value={hashtagsText}
                onChangeText={setHashtagsText}
              />
              <View style={styles.btnRow}>
                <SecondaryButton label="Back" onPress={() => setMode('MENU')} style={{ flex: 1 }} />
                <ObsidianButton
                  label="Publish Post"
                  onPress={handleCreateFeed}
                  loading={submitting}
                  style={{ flex: 2 }}
                />
              </View>
            </ScrollView>
          )}

          {/* ── RFQ form ────────────────────────────── */}
          {mode === 'RFQ' && (
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <PillInput label="Requirement Title *" placeholder="e.g., Need Commercial Packaging Vendor" value={rfqTitle} onChangeText={setRfqTitle} />
              <PillInput label="Category *"          placeholder="e.g., Printing & Packaging"            value={rfqCategory} onChangeText={setRfqCategory} />
              <PillInput label="Estimated Budget"    placeholder="e.g., ₹2.5L – ₹5L"                   value={rfqBudget} onChangeText={setRfqBudget} />
              <PillInput label="Requirement Details *" placeholder="Describe scope, timeline, delivery city…" multiline value={rfqDesc} onChangeText={setRfqDesc} />
              <View style={styles.btnRow}>
                <SecondaryButton label="Back" onPress={() => setMode('MENU')} style={{ flex: 1 }} />
                <ObsidianButton label="Publish RFQ" onPress={handleCreateRfq} loading={submitting} style={{ flex: 2 }} />
              </View>
            </ScrollView>
          )}

          {/* ── VISITOR form ─────────────────────────── */}
          {mode === 'VISITOR' && (
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <PillInput label="Visitor Full Name *" placeholder="e.g., Rakesh Malhotra"      value={visitorName}     onChangeText={setVisitorName} />
              <PillInput label="Visitor Phone *"     placeholder="+91 98200 12345"             value={visitorPhone}    onChangeText={setVisitorPhone} keyboardType="phone-pad" />
              <PillInput label="Business Name"       placeholder="Malhotra Precision Tools"    value={visitorBusiness} onChangeText={setVisitorBusiness} />
              {issuedPassToken && (
                <View style={styles.qrPreview}>
                  <Ionicons name="qr-code" size={36} color={COLORS.primary} />
                  <Text style={styles.qrLabel}>QR Guest Pass Token</Text>
                  <Text style={styles.qrToken}>{issuedPassToken}</Text>
                </View>
              )}
              <View style={styles.btnRow}>
                <SecondaryButton label="Back" onPress={() => setMode('MENU')} style={{ flex: 1 }} />
                <ObsidianButton label="Generate QR Pass" onPress={handleIssueVisitor} loading={submitting} style={{ flex: 2 }} />
              </View>
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}

/* ── Sheet styles ───────────────────────────────────── */
const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(26,26,46,0.45)',
  },
  sheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: RADII.xl,
    borderTopRightRadius: RADII.xl,
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xl,
    paddingTop: 10,
    maxHeight: '90%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.14,
    shadowRadius: 20,
    elevation: 20,
  },
  handle: {
    width: 40, height: 4, borderRadius: 2,
    backgroundColor: COLORS.border,
    alignSelf: 'center', marginBottom: 14,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 10,
  },
  backBtn: {
    width: 32, height: 32, borderRadius: RADII.pill,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center', justifyContent: 'center',
  },
  title: {
    flex: 1,
    fontSize: 18, fontWeight: '800',
    color: COLORS.textPrimary,
  },
  closeBtn: {
    width: 34, height: 34, borderRadius: RADII.pill,
    backgroundColor: COLORS.background,
    borderWidth: 1, borderColor: COLORS.border,
    alignItems: 'center', justifyContent: 'center',
  },
  grid: {
    gap: 12, paddingBottom: 24,
  },
  gridRow: {
    flexDirection: 'row',
    gap: 12,
  },
  actionCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADII.lg,
    borderWidth: 1, borderColor: COLORS.border,
    padding: 14,
    shadowColor: '#7C4DFF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07, shadowRadius: 6, elevation: 2,
  },
  actionIcon: {
    width: 44, height: 44, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 10,
  },
  actionTitle: { fontSize: 14, fontWeight: '700' },
  actionSub:   { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  btnRow: {
    flexDirection: 'row', gap: 10,
    marginTop: 8, marginBottom: 16,
  },
  qrPreview: {
    backgroundColor: COLORS.primarySoft,
    borderRadius: RADII.lg,
    padding: 16, alignItems: 'center',
    marginBottom: 12, gap: 6,
    borderWidth: 1, borderColor: `${COLORS.primary}25`,
  },
  qrLabel: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  qrToken: {
    fontSize: 17, fontWeight: '800',
    color: COLORS.primary, letterSpacing: 1,
  },
});

/* ── Image Picker styles ────────────────────────────── */
const pickerStyles = StyleSheet.create({
  wrap: { marginBottom: 14 },
  label: {
    fontSize: 13, fontWeight: '600',
    color: COLORS.textPrimary, marginBottom: 8,
  },
  tabs: {
    flexDirection: 'row', gap: 8, marginBottom: 10,
  },
  tab: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 6,
    paddingVertical: 9, borderRadius: RADII.pill,
    backgroundColor: COLORS.background,
    borderWidth: 1.5, borderColor: COLORS.border,
  },
  tabActive: {
    backgroundColor: COLORS.primarySoft,
    borderColor: `${COLORS.primary}50`,
  },
  tabText: {
    fontSize: 12.5, fontWeight: '600',
    color: COLORS.textSecondary,
  },
  tabTextActive: { color: COLORS.primary },

  /* Dashed drop zone */
  dropZone: {
    borderWidth: 2,
    borderColor: `${COLORS.primary}50`,
    borderStyle: 'dashed',
    borderRadius: RADII.lg,
    paddingVertical: 28,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primarySoft,
  },
  dropTitle: {
    fontSize: 14, fontWeight: '700', color: COLORS.primary,
  },
  dropSub: {
    fontSize: 12, color: COLORS.textSecondary,
  },

  /* Preview */
  previewWrap: {
    borderRadius: RADII.lg,
    overflow: 'hidden',
    height: 180,
    position: 'relative',
  },
  preview: {
    width: '100%', height: '100%',
  },
  removeBtn: {
    position: 'absolute', top: 8, right: 8,
    backgroundColor: COLORS.white,
    borderRadius: RADII.pill,
    padding: 2,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.15, shadowRadius: 3, elevation: 3,
  },
  changeBtn: {
    position: 'absolute', bottom: 10, right: 10,
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: COLORS.white,
    borderRadius: RADII.pill,
    paddingHorizontal: 10, paddingVertical: 5,
    borderWidth: 1, borderColor: `${COLORS.primary}30`,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12, shadowRadius: 3, elevation: 2,
  },
  changeBtnText: {
    fontSize: 11.5, fontWeight: '700', color: COLORS.primary,
  },
});
