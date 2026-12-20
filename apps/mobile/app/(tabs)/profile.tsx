import React, { useCallback, useEffect, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import QRCode from 'react-native-qrcode-svg';
import { useRouter } from 'expo-router';
import { EIGHT_COMMUNITIES, VisibilityScope } from '@nexora/shared';
import { useAuth } from '../../src/context/AuthContext';
import { apiRequest } from '../../src/services/api';
import { COLORS, RADII, SPACING } from '../../src/theme/tokens';
import {
  Badge,
  BannerMessage,
  Card,
  ObsidianButton,
  PillInput,
  SecondaryButton,
  SmokyBackground,
  StateView,
} from '../../src/components/UI';

const PROFILE_COVER = require('../../assets/profile-cover.jpg');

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
}

interface DashboardMini {
  kpis: {
    connections: number;
    referrals: number;
    communities: number;
  };
  unreadNotifications: number;
}

const SCOPES: VisibilityScope[] = [
  VisibilityScope.HOME_CHAPTER,
  VisibilityScope.HOME_COMMUNITY,
  VisibilityScope.ALL_COMMUNITIES,
];

function shortText(val: string | null | undefined, max = 28): string {
  if (!val) return '';
  return val.length > max ? `${val.slice(0, max - 1)}…` : val;
}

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
  const [dashStats, setDashStats] = useState<DashboardMini | null>(null);
  const [roiData, setRoiData] = useState<{
    sentCount: number;
    receivedCount: number;
    totalTyfcb: number;
    crossCommunityCount: number;
  } | null>(null);

  const [cardModalOpen, setCardModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [achievementsModalOpen, setAchievementsModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadExtras = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [mem, ment, roi, dash] = await Promise.all([
        apiRequest<MembershipPayload>('/profile/membership'),
        apiRequest<MentorshipPayload>('/profile/mentorship'),
        apiRequest<{
          sentCount: number;
          receivedCount: number;
          totalTyfcb: number;
          crossCommunityCount: number;
        }>('/referrals/analytics'),
        apiRequest<DashboardMini>('/dashboard/home'),
      ]);
      setMembershipData(mem);
      setMentorshipData(ment);
      setRoiData(roi);
      setDashStats(dash);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadExtras();
  }, [loadExtras]);

  useEffect(() => {
    if (profile) {
      setFullName(profile.fullName);
      setBusinessName(profile.businessName);
      setCity(profile.city);
      setBio(profile.bio || '');
      setPhoneScope(profile.phoneVisibleScope);
      setEmailScope(profile.emailVisibleScope);
    }
  }, [profile]);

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
      setSuccess('Business profile & privacy updated!');
      setEditModalOpen(false);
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

  const handleShareProfile = async () => {
    const shareMsg = `${profile?.fullName || 'NEXORA Member'} • ${profile?.businessName || ''} (${profile?.communityName || 'NEXORA'})\nConnect on NEXORA: nexora://connect/${profile?.id || user?.id}`;
    try {
      await Share.share({
        title: `${profile?.fullName || 'NEXORA'} — Digital Card`,
        message: shareMsg,
      });
    } catch {
      setSuccess('Profile link ready to share.');
    }
  };

  const handleLogout = async () => {
    setSettingsModalOpen(false);
    await logout();
    router.replace('/(auth)/login');
  };

  const initials = (profile?.fullName || 'NX')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const totalReferrals =
    (roiData ? roiData.sentCount + roiData.receivedCount : dashStats?.kpis.referrals) || 0;
  const communitiesCount = dashStats?.kpis.communities ?? 8;
  const connectionsCount = dashStats?.kpis.connections ?? 0;

  const menuRows: Array<{
    title: string;
    subtitle: string;
    icon: keyof typeof Ionicons.glyphMap;
    iconBg: string;
    iconColor: string;
    onPress: () => void;
  }> = [
    {
      title: 'My Business Profile',
      subtitle: 'View & Edit Your Business Details',
      icon: 'person',
      iconBg: COLORS.navySoft,
      iconColor: COLORS.primary,
      onPress: () => setEditModalOpen(true),
    },
    {
      title: 'My Achievements',
      subtitle: 'Your Contributions, TYFCB & Badges',
      icon: 'trophy',
      iconBg: COLORS.accentSoft,
      iconColor: COLORS.accentDark,
      onPress: () => setAchievementsModalOpen(true),
    },
    {
      title: 'My Events',
      subtitle: 'Upcoming & Past Events',
      icon: 'calendar',
      iconBg: '#EBF3FF',
      iconColor: '#1D4ED8',
      onPress: () => router.push('/(tabs)/events'),
    },
    {
      title: 'My Referrals',
      subtitle: 'Track Your Referral Activity',
      icon: 'git-compare',
      iconBg: COLORS.mintBg,
      iconColor: COLORS.mintText,
      onPress: () => router.push('/(tabs)/referrals'),
    },
    {
      title: 'Networking Tips',
      subtitle: 'Learn. Grow. Succeed.',
      icon: 'bulb',
      iconBg: '#EEF2FF',
      iconColor: '#3730A3',
      onPress: () => router.push('/(drawer)/networking-tips'),
    },
  ];

  const featuredCommunities = EIGHT_COMMUNITIES.slice(0, 4);

  return (
    <SafeAreaView style={styles.safe}>
      <SmokyBackground />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Executive Cover Header behind Profile Portrait */}
        <View style={styles.coverWrap}>
          <Image source={PROFILE_COVER} style={styles.coverImg} resizeMode="cover" />
          <View style={styles.coverScrim} />

          {/* Top Floating Controls */}
          <View style={styles.coverTopBar}>
            <Pressable
              accessibilityLabel="Back"
              onPress={() => router.back()}
              style={styles.coverCircleBtn}
            >
              <Ionicons name="chevron-back" size={20} color={COLORS.white} />
            </Pressable>

            <View style={styles.coverRightBtns}>
              <Pressable
                accessibilityLabel="Account settings"
                onPress={() => setSettingsModalOpen(true)}
                style={styles.coverCircleBtn}
              >
                <Ionicons name="settings-outline" size={18} color={COLORS.white} />
              </Pressable>
              <Pressable
                accessibilityLabel="Notifications"
                onPress={() => router.push('/linked/messaging')}
                style={styles.coverCircleBtn}
              >
                <Ionicons name="notifications-outline" size={18} color={COLORS.white} />
                {(dashStats?.unreadNotifications || 0) > 0 && (
                  <View style={styles.coverBellBadge}>
                    <Text style={styles.coverBellText}>
                      {dashStats!.unreadNotifications > 9
                        ? '9+'
                        : dashStats!.unreadNotifications}
                    </Text>
                  </View>
                )}
              </Pressable>
            </View>
          </View>

          {/* Subtle Gold & Navy Wave Trim */}
          <View style={styles.goldWaveAccent} />
          <View style={styles.navyWaveAccent} />
        </View>

        {/* Overlapping Profile Avatar */}
        <View style={styles.avatarAnchor}>
          <View style={styles.avatarOuterRing}>
            {profile?.avatarUrl ? (
              <Image source={{ uri: profile.avatarUrl }} style={styles.avatarImg} />
            ) : (
              <View style={styles.avatarFallback}>
                <Text style={styles.avatarInitials}>{initials}</Text>
              </View>
            )}
            <View style={styles.verifiedBadge}>
              <Ionicons name="checkmark" size={12} color={COLORS.white} />
            </View>
          </View>
        </View>

        {/* Identity Header */}
        <View style={styles.identitySection}>
          <View style={styles.nameRow}>
            <Text style={styles.profileName}>{profile?.fullName || 'NEXORA Member'}</Text>
            <View style={styles.premiumTag}>
              <Ionicons name="shield-checkmark" size={11} color={COLORS.navyDeep} />
              <Text style={styles.premiumTagText}>
                {profile?.communityName || 'Verified'}
              </Text>
            </View>
          </View>

          <View style={styles.roleLocRow}>
            <Text style={styles.roleText}>
              {profile?.businessName || 'Business Member'}
            </Text>
            <Text style={styles.roleDivider}>|</Text>
            <Ionicons name="location" size={13} color={COLORS.primary} />
            <Text style={styles.locText}>{profile?.city || 'India'}</Text>
          </View>

          <View style={styles.taglineRow}>
            <View style={styles.goldHairline} />
            <Text style={styles.taglineText} numberOfLines={1}>
              {shortText(
                profile?.bio || 'Building Connections, Creating Opportunities',
                48
              )}
            </Text>
            <View style={styles.goldHairline} />
          </View>
        </View>

        <View style={styles.bodyPad}>
          <BannerMessage type="error" message={error} />
          <BannerMessage type="success" message={success} />

          {/* 3-Column Stats Strip */}
          <Card style={styles.statsCard}>
            <Pressable
              onPress={() =>
                router.push({
                  pathname: '/(tabs)/network',
                  params: { subTab: 'Communities' },
                })
              }
              style={styles.statCell}
            >
              <Ionicons name="people" size={19} color={COLORS.primary} />
              <View>
                <Text style={styles.statNum}>{communitiesCount}</Text>
                <Text style={styles.statLbl}>Communities</Text>
              </View>
            </Pressable>

            <View style={styles.statVerticalSep} />

            <Pressable
              onPress={() =>
                router.push({
                  pathname: '/(tabs)/network',
                  params: { subTab: 'Connections' },
                })
              }
              style={styles.statCell}
            >
              <Ionicons name="hand-left" size={18} color={COLORS.primary} />
              <View>
                <Text style={styles.statNum}>{connectionsCount}</Text>
                <Text style={styles.statLbl}>Connections</Text>
              </View>
            </Pressable>

            <View style={styles.statVerticalSep} />

            <Pressable
              onPress={() => router.push('/(tabs)/referrals')}
              style={styles.statCell}
            >
              <Ionicons name="star" size={18} color={COLORS.primary} />
              <View>
                <Text style={styles.statNum}>{totalReferrals}</Text>
                <Text style={styles.statLbl}>Referrals</Text>
              </View>
            </Pressable>
          </Card>

          {/* 2 Action Buttons: My Digital Card & Share Profile */}
          <View style={styles.ctaRow}>
            <Pressable
              onPress={() => setCardModalOpen(true)}
              style={({ pressed }) => [
                styles.digitalCardBtn,
                pressed && { opacity: 0.9 },
              ]}
            >
              <Ionicons name="qr-code-outline" size={18} color={COLORS.white} />
              <Text style={styles.digitalCardBtnText}>My Digital Card</Text>
            </Pressable>

            <Pressable
              onPress={handleShareProfile}
              style={({ pressed }) => [
                styles.shareProfileBtn,
                pressed && { opacity: 0.85 },
              ]}
            >
              <Ionicons name="share-social-outline" size={18} color={COLORS.primary} />
              <Text style={styles.shareProfileBtnText}>Share Profile</Text>
            </Pressable>
          </View>

          {/* Menu List Rows */}
          <View style={styles.menuList}>
            {menuRows.map((item) => (
              <Card key={item.title} onPress={item.onPress} style={styles.menuCard}>
                <View style={[styles.menuIconWrap, { backgroundColor: item.iconBg }]}>
                  <Ionicons name={item.icon} size={19} color={item.iconColor} />
                </View>
                <View style={styles.menuTextWrap}>
                  <Text style={styles.menuTitle}>{item.title}</Text>
                  <Text style={styles.menuSub} numberOfLines={1}>
                    {item.subtitle}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={COLORS.textSecondary} />
              </Card>
            ))}
          </View>

          {/* ── Logout Button ──────────────────────── */}
          <Pressable
            onPress={handleLogout}
            style={({ pressed }) => [styles.logoutBtn, pressed && { opacity: 0.82 }]}
          >
            <View style={styles.logoutIconWrap}>
              <Ionicons name="log-out-outline" size={20} color="#E11D48" />
            </View>
            <Text style={styles.logoutText}>Log Out</Text>
            <Ionicons name="chevron-forward" size={16} color="#E11D48" style={{ opacity: 0.6 }} />
          </Pressable>

          {/* My Communities Strip */}
          <View style={styles.commHeader}>
            <View style={styles.commTitleRow}>
              <Ionicons name="people-outline" size={18} color={COLORS.primary} />
              <Text style={styles.commHeaderTitle}>My Communities</Text>
            </View>
            <Pressable
              onPress={() =>
                router.push({
                  pathname: '/(tabs)/network',
                  params: { subTab: 'Communities' },
                })
              }
            >
              <Text style={styles.commViewAll}>View All →</Text>
            </Pressable>
          </View>

          <View style={styles.commGridRow}>
            {featuredCommunities.map((comm) => (
              <Pressable
                key={comm.slug}
                onPress={() => router.push(`/linked/community/${comm.slug}` as never)}
                style={({ pressed }) => [styles.commTile, pressed && { opacity: 0.88 }]}
              >
                <View style={[styles.commCircle, { backgroundColor: comm.accentColor }]}>
                  <Text style={styles.commCircleText}>
                    {comm.shortName.slice(0, 3).toUpperCase()}
                  </Text>
                </View>
                <Text style={styles.commTileLabel} numberOfLines={2}>
                  {comm.shortName}
                </Text>
              </Pressable>
            ))}

            <Pressable
              onPress={() =>
                router.push({
                  pathname: '/(tabs)/network',
                  params: { subTab: 'Communities' },
                })
              }
              style={({ pressed }) => [styles.commTile, pressed && { opacity: 0.88 }]}
            >
              <View style={[styles.commCircle, { backgroundColor: COLORS.navySoft }]}>
                <Ionicons name="add" size={20} color={COLORS.primary} />
              </View>
              <Text style={styles.commTileLabel}>More</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      {/* Theme-Based Digital Visiting Card Modal with QR */}
      <Modal
        visible={cardModalOpen}
        animationType="fade"
        transparent
        onRequestClose={() => setCardModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.visitingCard}>
            {/* Top Navy & Gold Card Banner */}
            <View style={styles.vcHeader}>
              <View style={styles.vcBrandRow}>
                <View style={styles.vcLogoBadge}>
                  <Ionicons name="people" size={13} color={COLORS.navyDeep} />
                </View>
                <Text style={styles.vcBrandText}>NEXORA</Text>
              </View>
              <View style={styles.vcHeaderRight}>
                <View style={styles.vcCommunityPill}>
                  <Text style={styles.vcCommunityText}>
                    {profile?.communityName || 'MEMBER'}
                  </Text>
                </View>
                <Pressable
                  accessibilityLabel="Close card"
                  onPress={() => setCardModalOpen(false)}
                  style={styles.vcCloseBtn}
                >
                  <Ionicons name="close" size={18} color={COLORS.white} />
                </Pressable>
              </View>
            </View>
            <View style={styles.vcGoldStripe} />

            {/* Compact Identity Row */}
            <View style={styles.vcIdentityRow}>
              {profile?.avatarUrl ? (
                <Image source={{ uri: profile.avatarUrl }} style={styles.vcAvatar} />
              ) : (
                <View style={styles.vcAvatarFallback}>
                  <Text style={styles.vcAvatarInitials}>{initials}</Text>
                </View>
              )}
              <View style={{ flex: 1 }}>
                <View style={styles.vcNameRow}>
                  <Text style={styles.vcName} numberOfLines={1}>
                    {profile?.fullName || 'NEXORA Member'}
                  </Text>
                  <Ionicons name="checkmark-circle" size={15} color="#2563EB" />
                </View>
                <Text style={styles.vcBiz} numberOfLines={1}>
                  {profile?.businessName} • {profile?.category}
                </Text>
                <Text style={styles.vcCity} numberOfLines={1}>
                  {profile?.city} • {shortText(profile?.chapterName, 24)}
                </Text>
              </View>
            </View>

            {/* Centered QR Code Box */}
            <View style={styles.vcQrBox}>
              <QRCode
                value={`nexora://connect/${profile?.id || user?.id || 'member'}?c=${profile?.communitySlug || 'bni'}`}
                size={146}
                color={COLORS.navyDeep}
                backgroundColor={COLORS.white}
              />
              <Text style={styles.vcQrCaption}>Scan QR to Connect & Refer</Text>
            </View>

            {/* Short-Form Key Contact & Service Pills */}
            <View style={styles.vcInfoGrid}>
              <View style={styles.vcInfoChip}>
                <Ionicons name="call-outline" size={13} color={COLORS.primary} />
                <Text style={styles.vcInfoText} numberOfLines={1}>
                  {user?.phone || profile?.phone || 'Verified'}
                </Text>
              </View>
              <View style={styles.vcInfoChip}>
                <Ionicons name="mail-outline" size={13} color={COLORS.primary} />
                <Text style={styles.vcInfoText} numberOfLines={1}>
                  {shortText(user?.email || profile?.email || 'NEXORA Network', 22)}
                </Text>
              </View>
            </View>

            {!!profile?.services?.length && (
              <View style={styles.vcServicesRow}>
                {profile.services.slice(0, 3).map((srv) => (
                  <View key={srv} style={styles.vcServicePill}>
                    <Text style={styles.vcServiceText} numberOfLines={1}>
                      {shortText(srv, 18)}
                    </Text>
                  </View>
                ))}
              </View>
            )}

            {/* Compact 3-Stat Impact Strip */}
            <View style={styles.vcMetricsStrip}>
              <View style={styles.vcMetricCell}>
                <Text style={styles.vcMetricVal}>{totalReferrals}</Text>
                <Text style={styles.vcMetricLbl}>Referrals</Text>
              </View>
              <View style={styles.vcMetricDiv} />
              <View style={styles.vcMetricCell}>
                <Text style={styles.vcMetricVal}>
                  ₹{Math.round((roiData?.totalTyfcb || 0) / 1000)}K
                </Text>
                <Text style={styles.vcMetricLbl}>TYFCB</Text>
              </View>
              <View style={styles.vcMetricDiv} />
              <View style={styles.vcMetricCell}>
                <Text style={styles.vcMetricVal}>{communitiesCount}</Text>
                <Text style={styles.vcMetricLbl}>Networks</Text>
              </View>
            </View>

            {/* Card Actions */}
            <View style={styles.vcActions}>
              <Pressable
                onPress={handleShareProfile}
                style={({ pressed }) => [styles.vcShareBtn, pressed && { opacity: 0.9 }]}
              >
                <Ionicons name="share-social-outline" size={16} color={COLORS.navyDeep} />
                <Text style={styles.vcShareText}>Share Card</Text>
              </Pressable>
              <Pressable
                onPress={() => setCardModalOpen(false)}
                style={({ pressed }) => [styles.vcDoneBtn, pressed && { opacity: 0.85 }]}
              >
                <Text style={styles.vcDoneText}>Done</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Edit Business Profile & Privacy Modal */}
      <Modal
        visible={editModalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setEditModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.sheetModal}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>My Business Profile</Text>
              <Pressable onPress={() => setEditModalOpen(false)}>
                <Ionicons name="close" size={22} color={COLORS.primary} />
              </Pressable>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <PillInput label="Full Name *" value={fullName} onChangeText={setFullName} />
              <PillInput
                label="Business Name *"
                value={businessName}
                onChangeText={setBusinessName}
              />
              <PillInput label="City *" value={city} onChangeText={setCity} />
              <PillInput label="Tagline / Bio" multiline value={bio} onChangeText={setBio} />

              <Text style={styles.scopeLabel}>Phone Visibility</Text>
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

              <Text style={styles.scopeLabel}>Email Visibility</Text>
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
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* My Achievements, ROI & Mentorship Modal */}
      <Modal
        visible={achievementsModalOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setAchievementsModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.sheetModal}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>My Achievements & ROI</Text>
              <Pressable onPress={() => setAchievementsModalOpen(false)}>
                <Ionicons name="close" size={22} color={COLORS.primary} />
              </Pressable>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <StateView loading={loading} error={error} onRetry={loadExtras}>
                <View style={styles.badgesRow}>
                  {(profile?.trustBadges || ['Verified Business']).map((b) => (
                    <Badge key={b} label={b} tone="mint" />
                  ))}
                </View>

                {roiData && (
                  <View style={styles.roiGrid}>
                    <View style={styles.roiCell}>
                      <Text style={styles.roiVal}>
                        ₹{roiData.totalTyfcb.toLocaleString('en-IN')}
                      </Text>
                      <Text style={styles.roiLbl}>Closed TYFCB</Text>
                    </View>
                    <View style={styles.roiCell}>
                      <Text style={styles.roiVal}>{roiData.crossCommunityCount}</Text>
                      <Text style={styles.roiLbl}>Cross-Community</Text>
                    </View>
                  </View>
                )}

                {membershipData && (
                  <View style={{ marginTop: 14 }}>
                    <Text style={styles.subHeading}>Membership & Invoices</Text>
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
                    {membershipData.invoices.slice(0, 2).map((inv) => (
                      <View key={inv.id} style={styles.listRow}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.itemTitle}>{inv.invoiceNumber}</Text>
                          <Text style={styles.itemSub}>{inv.description}</Text>
                        </View>
                        <Badge
                          label={`₹${inv.amountInr.toLocaleString('en-IN')}`}
                          tone="cream"
                        />
                      </View>
                    ))}
                  </View>
                )}

                {mentorshipData && (
                  <View style={{ marginTop: 14 }}>
                    <Text style={styles.subHeading}>Mentors Across 8 Communities</Text>
                    {mentorshipData.mentors.slice(0, 3).map((mentor) => (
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
                  </View>
                )}
              </StateView>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Account Settings & Logout Modal */}
      <Modal
        visible={settingsModalOpen}
        animationType="fade"
        transparent
        onRequestClose={() => setSettingsModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.settingsCard}>
            <Text style={styles.sheetTitle}>Account & Privacy</Text>
            <Text style={[styles.itemSub, { marginBottom: 14 }]}>
              {user?.phone} {user?.email ? `• ${user.email}` : ''}
            </Text>
            <ObsidianButton
              label="Edit Business & Privacy"
              icon="create-outline"
              onPress={() => {
                setSettingsModalOpen(false);
                setEditModalOpen(true);
              }}
              style={{ width: '100%', marginBottom: 10 }}
            />
            <SecondaryButton
              label="Logout"
              icon="log-out-outline"
              onPress={handleLogout}
              style={{ width: '100%', marginBottom: 8 }}
            />
            <Pressable
              onPress={() => setSettingsModalOpen(false)}
              style={{ paddingVertical: 8 }}
            >
              <Text style={styles.itemSub}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#E9EEF6',
  },
  scroll: {
    paddingBottom: 92,
  },

  /* Cover Banner Behind Profile Picture */
  coverWrap: {
    height: 158,
    backgroundColor: COLORS.navyDeep,
    position: 'relative',
    overflow: 'hidden',
  },
  coverImg: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  coverScrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(9, 27, 54, 0.38)',
  },
  coverTopBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingTop: 14,
    zIndex: 3,
  },
  coverRightBtns: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  coverCircleBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(9, 27, 54, 0.55)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverBellBadge: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: '#E11D48',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
    borderWidth: 1.5,
    borderColor: COLORS.white,
  },
  coverBellText: {
    color: COLORS.white,
    fontSize: 9,
    fontWeight: '800',
  },
  goldWaveAccent: {
    position: 'absolute',
    left: -30,
    right: -30,
    bottom: -14,
    height: 34,
    borderTopLeftRadius: 180,
    borderTopRightRadius: 140,
    backgroundColor: COLORS.accent,
    opacity: 0.92,
  },
  navyWaveAccent: {
    position: 'absolute',
    left: -20,
    right: -20,
    bottom: -22,
    height: 30,
    borderTopLeftRadius: 160,
    borderTopRightRadius: 200,
    backgroundColor: '#E9EEF6',
  },

  /* Overlapping Portrait */
  avatarAnchor: {
    alignItems: 'center',
    marginTop: -62,
    zIndex: 5,
  },
  avatarOuterRing: {
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 3,
    borderColor: COLORS.accent,
    backgroundColor: COLORS.white,
    padding: 3,
    position: 'relative',
    shadowColor: '#091B36',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 6,
  },
  avatarImg: {
    width: '100%',
    height: '100%',
    borderRadius: 52,
  },
  avatarFallback: {
    width: '100%',
    height: '100%',
    borderRadius: 52,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: {
    fontSize: 32,
    fontWeight: '900',
    color: COLORS.white,
  },
  verifiedBadge: {
    position: 'absolute',
    right: 3,
    bottom: 4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#2563EB',
    borderWidth: 2,
    borderColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* Identity Header */
  identitySection: {
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    marginTop: 8,
    marginBottom: 14,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  profileName: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.primary,
  },
  premiumTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.accent,
    borderRadius: RADII.pill,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  premiumTagText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: COLORS.navyDeep,
  },
  roleLocRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 4,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  roleText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  roleDivider: {
    color: COLORS.textPlaceholder,
    marginHorizontal: 2,
  },
  locText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  taglineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 8,
    paddingHorizontal: 8,
  },
  goldHairline: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.accent,
    opacity: 0.6,
  },
  taglineText: {
    fontSize: 12,
    fontStyle: 'italic',
    color: COLORS.primary,
    fontWeight: '500',
  },

  bodyPad: {
    paddingHorizontal: SPACING.md,
  },

  /* 3-Column Stats Bar */
  statsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    marginBottom: 14,
  },
  statCell: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  statNum: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.primary,
    lineHeight: 19,
  },
  statLbl: {
    fontSize: 10.5,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  statVerticalSep: {
    width: 1,
    height: 28,
    backgroundColor: COLORS.border,
  },

  /* Action Buttons */
  ctaRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  digitalCardBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    borderRadius: RADII.pill,
    paddingVertical: 12,
    shadowColor: '#091B36',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.16,
    shadowRadius: 6,
    elevation: 3,
  },
  digitalCardBtnText: {
    color: COLORS.white,
    fontSize: 13.5,
    fontWeight: '800',
  },
  shareProfileBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderRadius: RADII.pill,
    borderWidth: 1.5,
    borderColor: COLORS.accentDark,
    paddingVertical: 12,
  },
  shareProfileBtnText: {
    color: COLORS.primary,
    fontSize: 13.5,
    fontWeight: '800',
  },

  /* Menu Cards */
  menuList: {
    gap: 9,
    marginBottom: 18,
  },
  menuCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    paddingHorizontal: 13,
    gap: 12,
  },
  menuIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuTextWrap: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: COLORS.primary,
  },
  menuSub: {
    fontSize: 11.5,
    color: COLORS.textSecondary,
    marginTop: 1,
  },

  /* Logout Button */
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFF1F2',
    borderRadius: RADII.md,
    borderWidth: 1.5,
    borderColor: '#FECDD3',
    paddingVertical: 13,
    paddingHorizontal: 14,
    marginBottom: 18,
  },
  logoutIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#FFE4E6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '800',
    color: '#E11D48',
  },

  /* My Communities Strip */
  commHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  commTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  commHeaderTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.primary,
  },
  commViewAll: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.navyMid,
  },
  commGridRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  commTile: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 10,
    paddingHorizontal: 4,
    alignItems: 'center',
  },
  commCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 5,
  },
  commCircleText: {
    color: COLORS.white,
    fontSize: 11,
    fontWeight: '900',
  },
  commTileLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.primary,
    textAlign: 'center',
    lineHeight: 13,
  },

  /* Digital Visiting Card Modal */
  modalBackdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: SPACING.md,
    backgroundColor: 'rgba(9, 27, 54, 0.65)',
  },
  visitingCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.xl,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: COLORS.accent,
    shadowColor: '#091B36',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 18,
    elevation: 10,
  },
  vcHeader: {
    backgroundColor: COLORS.navyDeep,
    paddingHorizontal: 16,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  vcBrandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  vcLogoBadge: {
    width: 24,
    height: 24,
    borderRadius: 7,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vcBrandText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 1.8,
  },
  vcHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  vcCommunityPill: {
    backgroundColor: 'rgba(242, 184, 75, 0.2)',
    borderWidth: 1,
    borderColor: COLORS.accent,
    borderRadius: RADII.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  vcCommunityText: {
    color: COLORS.accent,
    fontSize: 10.5,
    fontWeight: '800',
  },
  vcCloseBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vcGoldStripe: {
    height: 3,
    backgroundColor: COLORS.accent,
  },
  vcIdentityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
  },
  vcAvatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 2,
    borderColor: COLORS.accent,
  },
  vcAvatarFallback: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: COLORS.primary,
    borderWidth: 2,
    borderColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vcAvatarInitials: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '900',
  },
  vcNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  vcName: {
    fontSize: 17,
    fontWeight: '900',
    color: COLORS.primary,
  },
  vcBiz: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.navyMid,
    marginTop: 1,
  },
  vcCity: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  vcQrBox: {
    alignSelf: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: 12,
    borderRadius: RADII.lg,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    marginVertical: 6,
  },
  vcQrCaption: {
    marginTop: 7,
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: 0.3,
  },
  vcInfoGrid: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    marginTop: 8,
  },
  vcInfoChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.navySoft,
    borderRadius: RADII.pill,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  vcInfoText: {
    flex: 1,
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  vcServicesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 16,
    marginTop: 9,
  },
  vcServicePill: {
    backgroundColor: COLORS.accentSoft,
    borderRadius: RADII.pill,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: 'rgba(200, 141, 30, 0.25)',
  },
  vcServiceText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: COLORS.accentDark,
  },
  vcMetricsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: RADII.md,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  vcMetricCell: {
    flex: 1,
    alignItems: 'center',
  },
  vcMetricVal: {
    fontSize: 14,
    fontWeight: '900',
    color: COLORS.primary,
  },
  vcMetricLbl: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  vcMetricDiv: {
    width: 1,
    height: 22,
    backgroundColor: COLORS.border,
  },
  vcActions: {
    flexDirection: 'row',
    gap: 10,
    padding: 16,
  },
  vcShareBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.accent,
    borderRadius: RADII.pill,
    paddingVertical: 11,
  },
  vcShareText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.navyDeep,
  },
  vcDoneBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: RADII.pill,
    paddingVertical: 11,
  },
  vcDoneText: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.white,
  },

  /* Sheet Modals */
  sheetModal: {
    backgroundColor: COLORS.card,
    borderRadius: RADII.xl,
    padding: SPACING.lg,
    maxHeight: '85%',
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primary,
  },
  settingsCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADII.xl,
    padding: SPACING.lg,
    alignItems: 'center',
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 12,
  },
  roiGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  roiCell: {
    flex: 1,
    backgroundColor: COLORS.navySoft,
    borderRadius: RADII.md,
    padding: 12,
  },
  roiVal: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.primary,
  },
  roiLbl: {
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  subHeading: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.primary,
    marginBottom: 8,
  },
  scopeLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: 6,
    marginBottom: 8,
  },
  scopeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 12,
  },
  pill: {
    backgroundColor: COLORS.secondarySurface,
    borderRadius: RADII.pill,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  pillActive: {
    backgroundColor: COLORS.primary,
  },
  pillText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  pillTextActive: {
    color: COLORS.white,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: 8,
  },
  itemTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  itemSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
});
