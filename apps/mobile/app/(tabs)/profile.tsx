import React, { useCallback, useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { useRouter } from 'expo-router';
import { VisibilityScope } from '@nexora/shared';
import { useAuth } from '../../src/context/AuthContext';
import { apiRequest } from '../../src/services/api';
import { COLORS, RADII, SPACING } from '../../src/theme/tokens';
import {
  AppHeader,
  Badge,
  BannerMessage,
  Card,
  ObsidianButton,
  PillInput,
  SecondaryButton,
  StateView,
} from '../../src/components/UI';

interface MembershipPayload {
  memberships: Array<{
    id: string;
    planName: string;
    status: string;
    amountInr: number;
    renewalAt: string;
  }>;
  invoices: Array<{
    id: string;
    invoiceNumber: string;
    description: string;
    amountInr: number;
    status: string;
  }>;
}

interface MentorshipPayload {
  mentors: Array<{
    id: string;
    fullName: string;
    businessName: string;
    category: string;
    communityName: string;
    trustBadges: string[];
  }>;
  requests: Array<{
    id: string;
    topic: string;
    status: string;
    mentorName: string;
    mentorCommunity: string;
  }>;
}

const SCOPES: VisibilityScope[] = [
  VisibilityScope.HOME_CHAPTER,
  VisibilityScope.HOME_COMMUNITY,
  VisibilityScope.ALL_COMMUNITIES,
];

export default function ProfileScreen() {
  const { user, refreshUser, logout } = useAuth();
  const router = useRouter();
  const profile = user?.profile;

  const [fullName, setFullName] = useState(profile?.fullName || '');
  const [businessName, setBusinessName] = useState(profile?.businessName || '');
  const [city, setCity] = useState(profile?.city || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [phoneScope, setPhoneScope] = useState<VisibilityScope>(
    profile?.phoneVisibleScope || VisibilityScope.HOME_COMMUNITY
  );
  const [emailScope, setEmailScope] = useState<VisibilityScope>(
    profile?.emailVisibleScope || VisibilityScope.ALL_COMMUNITIES
  );

  const [membershipData, setMembershipData] = useState<MembershipPayload | null>(null);
  const [mentorshipData, setMentorshipData] = useState<MentorshipPayload | null>(null);
  const [roiData, setRoiData] = useState<{
    sentCount: number;
    receivedCount: number;
    totalTyfcb: number;
    crossCommunityCount: number;
  } | null>(null);

  const [cardModalOpen, setCardModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadExtras = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [mem, ment, roi] = await Promise.all([
        apiRequest<MembershipPayload>('/profile/membership'),
        apiRequest<MentorshipPayload>('/profile/mentorship'),
        apiRequest<{
          sentCount: number;
          receivedCount: number;
          totalTyfcb: number;
          crossCommunityCount: number;
        }>('/referrals/analytics'),
      ]);
      setMembershipData(mem);
      setMentorshipData(ment);
      setRoiData(roi);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadExtras();
  }, [loadExtras]);

  const handleSaveProfile = async () => {
    if (fullName.trim().length < 2 || businessName.trim().length < 2) {
      setError('Name and business name are required.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await apiRequest('/members/me', {
        method: 'PATCH',
        body: JSON.stringify({
          fullName: fullName.trim(),
          businessName: businessName.trim(),
          city: city.trim(),
          bio: bio.trim() || null,
          phoneVisibleScope: phoneScope,
          emailVisibleScope: emailScope,
        }),
      });
      await refreshUser();
      setSuccess('Profile & Privacy Visibility settings updated!');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const handleRequestMentor = async (mentorId: string, mentorName: string) => {
    try {
      await apiRequest('/profile/mentorship', {
        method: 'POST',
        body: JSON.stringify({
          mentorId,
          topic: 'Cross-Community Growth & Referrals',
          message: `Hi ${mentorName}, requesting a mentorship session via NEXORA.`,
        }),
      });
      setSuccess(`Mentorship request sent to ${mentorName}!`);
      loadExtras();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <AppHeader title="Profile, Privacy & ROI" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <BannerMessage type="error" message={error} />
        <BannerMessage type="success" message={success} />

        {/* Digital Visiting Card Preview */}
        <Card style={styles.cardDark}>
          <View style={styles.topRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardEyebrow}>DIGITAL VISITING CARD</Text>
              <Text style={styles.cardName}>{profile?.fullName || 'Member'}</Text>
              <Text style={styles.cardBiz}>
                {profile?.businessName} • {profile?.category}
              </Text>
              <Text style={styles.cardLoc}>
                {profile?.communityName} • {profile?.chapterName}
              </Text>
            </View>
            <ObsidianButton
              label="Show QR"
              onPress={() => setCardModalOpen(true)}
              style={{ backgroundColor: COLORS.background, paddingVertical: 8 }}
            />
          </View>
          <View style={styles.badgesRow}>
            {(profile?.trustBadges || ['Verified Business']).map((b) => (
              <Badge key={b} label={b} tone="mint" />
            ))}
          </View>
        </Card>

        <StateView loading={loading} error={error} onRetry={loadExtras}>
          {/* Personal ROI Analytics */}
          {roiData && (
            <Card style={{ marginBottom: 14 }}>
              <Text style={styles.sectionTitle}>Personal ROI Analytics</Text>
              <View style={styles.roiGrid}>
                <View style={styles.roiCell}>
                  <Text style={styles.roiVal}>
                    ₹{roiData.totalTyfcb.toLocaleString('en-IN')}
                  </Text>
                  <Text style={styles.roiLbl}>Closed TYFCB</Text>
                </View>
                <View style={styles.roiCell}>
                  <Text style={styles.roiVal}>{roiData.crossCommunityCount}</Text>
                  <Text style={styles.roiLbl}>Cross-Community Refs</Text>
                </View>
              </View>
            </Card>
          )}

          {/* Profile & Privacy Visibility Editor */}
          <Card style={{ marginBottom: 14 }}>
            <Text style={styles.sectionTitle}>Edit Profile & Privacy Toggles</Text>
            <PillInput label="Full Name *" value={fullName} onChangeText={setFullName} />
            <PillInput
              label="Business Name *"
              value={businessName}
              onChangeText={setBusinessName}
            />
            <PillInput label="City *" value={city} onChangeText={setCity} />
            <PillInput
              label="Bio"
              multiline
              value={bio}
              onChangeText={setBio}
            />

            <Text style={styles.label}>Phone Number Visibility</Text>
            <View style={styles.scopeRow}>
              {SCOPES.map((s) => (
                <Pressable
                  key={s}
                  onPress={() => setPhoneScope(s)}
                  style={[styles.pill, phoneScope === s && styles.pillActive]}
                >
                  <Text
                    style={[
                      styles.pillText,
                      phoneScope === s && styles.pillTextActive,
                    ]}
                  >
                    {s.replace('_', ' ')}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.label}>Email Visibility</Text>
            <View style={styles.scopeRow}>
              {SCOPES.map((s) => (
                <Pressable
                  key={s}
                  onPress={() => setEmailScope(s)}
                  style={[styles.pill, emailScope === s && styles.pillActive]}
                >
                  <Text
                    style={[
                      styles.pillText,
                      emailScope === s && styles.pillTextActive,
                    ]}
                  >
                    {s.replace('_', ' ')}
                  </Text>
                </Pressable>
              ))}
            </View>

            <ObsidianButton
              label="Save Changes"
              onPress={handleSaveProfile}
              loading={saving}
              style={{ marginTop: 8 }}
            />
          </Card>

          {/* Membership Plans & Invoices */}
          {membershipData && (
            <Card style={{ marginBottom: 14 }}>
              <Text style={styles.sectionTitle}>Membership & Invoices</Text>
              {membershipData.memberships.map((m) => (
                <View key={m.id} style={styles.listRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemTitle}>{m.planName}</Text>
                    <Text style={styles.itemSub}>
                      Renews {new Date(m.renewalAt).toLocaleDateString('en-IN')} • ₹
                      {m.amountInr.toLocaleString('en-IN')}
                    </Text>
                  </View>
                  <Badge label={m.status} tone="mint" />
                </View>
              ))}
              {membershipData.invoices.map((inv) => (
                <View key={inv.id} style={styles.listRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemTitle}>{inv.invoiceNumber}</Text>
                    <Text style={styles.itemSub}>{inv.description}</Text>
                  </View>
                  <Badge
                    label={`₹${inv.amountInr.toLocaleString('en-IN')} ${inv.status}`}
                    tone="cream"
                  />
                </View>
              ))}
            </Card>
          )}

          {/* Mentorship Directory */}
          {mentorshipData && (
            <Card style={{ marginBottom: 14 }}>
              <Text style={styles.sectionTitle}>Mentorship Directory</Text>
              {mentorshipData.mentors.slice(0, 4).map((mentor) => (
                <View key={mentor.id} style={styles.listRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemTitle}>{mentor.fullName}</Text>
                    <Text style={styles.itemSub}>
                      {mentor.businessName} • {mentor.communityName}
                    </Text>
                  </View>
                  <SecondaryButton
                    label="Request"
                    onPress={() => handleRequestMentor(mentor.id, mentor.fullName)}
                    style={{ paddingVertical: 6, paddingHorizontal: 12 }}
                  />
                </View>
              ))}
            </Card>
          )}
        </StateView>

        <SecondaryButton label="Logout" icon="log-out-outline" onPress={handleLogout} />
      </ScrollView>

      {/* Digital Visiting Card + QR Modal */}
      <Modal visible={cardModalOpen} animationType="fade" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <Text style={styles.sectionTitle}>Digital Visiting Card</Text>
            <Text style={styles.itemSub}>
              {profile?.fullName} • {profile?.businessName}
            </Text>
            <View style={styles.qrWrap}>
              <QRCode
                value={`nexora://member/${profile?.id || user?.id || 'demo'}`}
                size={160}
              />
            </View>
            <Text style={styles.itemSub}>
              {profile?.communityName} • {profile?.chapterName}
            </Text>
            <ObsidianButton
              label="Close"
              onPress={() => setCardModalOpen(false)}
              style={{ marginTop: 16, width: '100%' }}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: SPACING.md, paddingBottom: 40 },
  cardDark: { marginBottom: 14 },
  topRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  cardEyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    color: COLORS.textSecondary,
  },
  cardName: { fontSize: 20, fontWeight: '800', color: COLORS.primary, marginTop: 2 },
  cardBiz: { fontSize: 13, fontWeight: '600', color: COLORS.primary, marginTop: 2 },
  cardLoc: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  badgesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.primary,
    marginBottom: 10,
  },
  roiGrid: { flexDirection: 'row', gap: 10 },
  roiCell: {
    flex: 1,
    backgroundColor: COLORS.secondarySurface,
    borderRadius: RADII.md,
    padding: 12,
  },
  roiVal: { fontSize: 18, fontWeight: '900', color: COLORS.primary },
  roiLbl: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: 6,
    marginBottom: 8,
  },
  scopeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
  pill: {
    backgroundColor: COLORS.secondarySurface,
    borderRadius: RADII.pill,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  pillActive: { backgroundColor: COLORS.primary },
  pillText: { fontSize: 11, fontWeight: '700', color: COLORS.primary },
  pillTextActive: { color: COLORS.white },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: 8,
  },
  itemTitle: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  itemSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: SPACING.lg,
    backgroundColor: 'rgba(17,17,17,0.5)',
  },
  modalSheet: {
    backgroundColor: COLORS.card,
    borderRadius: RADII.xl,
    padding: SPACING.lg,
    alignItems: 'center',
  },
  qrWrap: { marginVertical: 18 },
});
