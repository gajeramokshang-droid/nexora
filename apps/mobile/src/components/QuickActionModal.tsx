import React, { useState } from 'react';
import {
  Modal,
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

type QuickMode = 'MENU' | 'FEED' | 'RFQ' | 'VISITOR';

export function QuickActionModal() {
  const { quickActionOpen, setQuickActionOpen } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<QuickMode>('MENU');

  // Feed post state
  const [caption, setCaption] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [hashtagsText, setHashtagsText] = useState('#NEXORA #CrossCommunity');

  // RFQ state
  const [rfqTitle, setRfqTitle] = useState('');
  const [rfqCategory, setRfqCategory] = useState('IT & Software');
  const [rfqBudget, setRfqBudget] = useState('');
  const [rfqDesc, setRfqDesc] = useState('');

  // Visitor pass state
  const [visitorName, setVisitorName] = useState('');
  const [visitorPhone, setVisitorPhone] = useState('');
  const [visitorBusiness, setVisitorBusiness] = useState('');
  const [issuedPassToken, setIssuedPassToken] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const resetAndClose = () => {
    setMode('MENU');
    setError(null);
    setSuccess(null);
    setIssuedPassToken(null);
    setQuickActionOpen(false);
  };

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
      await apiRequest('/feeds', {
        method: 'POST',
        body: JSON.stringify({
          caption: caption.trim(),
          imageUrl: imageUrl.trim() || undefined,
          hashtags,
        }),
      });
      setSuccess('Feed post published across NEXORA!');
      setCaption('');
      setImageUrl('');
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

  const handleCreateRfq = async () => {
    if (rfqTitle.trim().length < 3 || rfqDesc.trim().length < 10) {
      setError('Enter a requirement title and at least 10 characters of description.');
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
      if (!targetEventId) {
        throw new Error('No upcoming event found to bind this visitor pass.');
      }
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

  return (
    <Modal
      visible={quickActionOpen}
      animationType="slide"
      transparent
      onRequestClose={resetAndClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.topRow}>
            <Text style={styles.title}>
              {mode === 'MENU'
                ? 'Quick Actions'
                : mode === 'FEED'
                  ? 'Create Feed Post'
                  : mode === 'RFQ'
                    ? 'Post Requirement (RFQ)'
                    : 'Invite Visitor (QR Pass)'}
            </Text>
            <Pressable onPress={resetAndClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={COLORS.primary} />
            </Pressable>
          </View>

          <BannerMessage type="error" message={error} />
          <BannerMessage type="success" message={success} />

          {mode === 'MENU' && (
            <View style={styles.grid}>
              <Pressable
                onPress={() => {
                  resetAndClose();
                  router.push('/(tabs)/referrals');
                }}
                style={styles.actionCard}
              >
                <View style={styles.actionIcon}>
                  <Ionicons name="swap-horizontal" size={22} color={COLORS.white} />
                </View>
                <Text style={styles.actionTitle}>Give Referral</Text>
                <Text style={styles.actionSub}>Same or cross-community</Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  setError(null);
                  setMode('FEED');
                }}
                style={styles.actionCard}
              >
                <View style={styles.actionIcon}>
                  <Ionicons name="camera-outline" size={22} color={COLORS.white} />
                </View>
                <Text style={styles.actionTitle}>Create Feed Post</Text>
                <Text style={styles.actionSub}>Photo, win & hashtags</Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  setError(null);
                  setMode('RFQ');
                }}
                style={styles.actionCard}
              >
                <View style={styles.actionIcon}>
                  <Ionicons name="briefcase-outline" size={22} color={COLORS.white} />
                </View>
                <Text style={styles.actionTitle}>Post Requirement (RFQ)</Text>
                <Text style={styles.actionSub}>Source from 8 communities</Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  setError(null);
                  setMode('VISITOR');
                }}
                style={styles.actionCard}
              >
                <View style={styles.actionIcon}>
                  <Ionicons name="qr-code-outline" size={22} color={COLORS.white} />
                </View>
                <Text style={styles.actionTitle}>Invite Visitor</Text>
                <Text style={styles.actionSub}>Generate QR Guest Pass</Text>
              </Pressable>
            </View>
          )}

          {mode === 'FEED' && (
            <ScrollView showsVerticalScrollIndicator={false}>
              <PillInput
                label="Caption *"
                placeholder="Share a closed deal, milestone, or showcase..."
                multiline
                value={caption}
                onChangeText={setCaption}
              />
              <PillInput
                label="Image URL (optional)"
                placeholder="https://images.unsplash.com/..."
                value={imageUrl}
                onChangeText={setImageUrl}
                autoCapitalize="none"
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

          {mode === 'RFQ' && (
            <ScrollView showsVerticalScrollIndicator={false}>
              <PillInput
                label="Requirement Title *"
                placeholder="e.g., Need Commercial Packaging Vendor"
                value={rfqTitle}
                onChangeText={setRfqTitle}
              />
              <PillInput
                label="Category *"
                placeholder="e.g., Printing & Packaging"
                value={rfqCategory}
                onChangeText={setRfqCategory}
              />
              <PillInput
                label="Estimated Budget"
                placeholder="e.g., ₹2.5L - ₹5L"
                value={rfqBudget}
                onChangeText={setRfqBudget}
              />
              <PillInput
                label="Requirement Details *"
                placeholder="Describe scope, timeline, and delivery city..."
                multiline
                value={rfqDesc}
                onChangeText={setRfqDesc}
              />
              <View style={styles.btnRow}>
                <SecondaryButton label="Back" onPress={() => setMode('MENU')} style={{ flex: 1 }} />
                <ObsidianButton
                  label="Publish RFQ"
                  onPress={handleCreateRfq}
                  loading={submitting}
                  style={{ flex: 2 }}
                />
              </View>
            </ScrollView>
          )}

          {mode === 'VISITOR' && (
            <ScrollView showsVerticalScrollIndicator={false}>
              <PillInput
                label="Visitor Full Name *"
                placeholder="e.g., Rakesh Malhotra"
                value={visitorName}
                onChangeText={setVisitorName}
              />
              <PillInput
                label="Visitor Phone *"
                placeholder="+91 98200 12345"
                keyboardType="phone-pad"
                value={visitorPhone}
                onChangeText={setVisitorPhone}
              />
              <PillInput
                label="Business Name"
                placeholder="Malhotra Precision Tools"
                value={visitorBusiness}
                onChangeText={setVisitorBusiness}
              />
              {issuedPassToken && (
                <View style={styles.qrPreview}>
                  <Text style={styles.qrTokenLabel}>QR Guest Pass Token</Text>
                  <Text style={styles.qrTokenVal}>{issuedPassToken}</Text>
                </View>
              )}
              <View style={styles.btnRow}>
                <SecondaryButton label="Back" onPress={() => setMode('MENU')} style={{ flex: 1 }} />
                <ObsidianButton
                  label="Generate QR Pass"
                  onPress={handleIssueVisitor}
                  loading={submitting}
                  style={{ flex: 2 }}
                />
              </View>
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(17,17,17,0.45)',
  },
  sheet: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: RADII.xl,
    borderTopRightRadius: RADII.xl,
    padding: SPACING.lg,
    maxHeight: '85%',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primary,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingBottom: 12,
  },
  actionCard: {
    width: '48%',
    backgroundColor: COLORS.card,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
  },
  actionIcon: {
    width: 42,
    height: 42,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
  },
  actionSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
    marginBottom: 16,
  },
  qrPreview: {
    backgroundColor: COLORS.mintBg,
    borderRadius: RADII.md,
    padding: 14,
    alignItems: 'center',
    marginBottom: 12,
  },
  qrTokenLabel: {
    fontSize: 12,
    color: COLORS.mintText,
    fontWeight: '600',
  },
  qrTokenVal: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primary,
    marginTop: 4,
    letterSpacing: 1,
  },
});
