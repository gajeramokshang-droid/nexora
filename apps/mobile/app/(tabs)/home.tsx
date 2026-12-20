import React, { useCallback, useEffect, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ConnectionStatus, EIGHT_COMMUNITIES } from '@nexora/shared';
import { useAuth } from '../../src/context/AuthContext';
import { apiRequest } from '../../src/services/api';
import { COLORS, RADII, SPACING } from '../../src/theme/tokens';
import {
  AppHeader,
  BannerMessage,
  Card,
  StateView,
} from '../../src/components/UI';
import {
  BNILogo,
  BusinessPositiveLogo,
  UBNLogo,
  JBNLogo,
  VBNLogo,
  V2VBNLogo,
  PBNLogo,
  GSCLogo,
} from '../../src/components/CommunityLogos';

const HERO_IMAGE  = require('../../assets/hero-handshake.jpg');
const EVENT_IMAGE = require('../../assets/event-meet.jpg');

/* ── Types ──────────────────────────────────────────────── */
interface RecommendedMember {
  id: string; fullName: string; businessName: string;
  category: string; city: string; communityName: string;
  communitySlug: string; avatarUrl: string | null;
  trustBadges: string[]; connectionStatus: string | null;
}
interface FeaturedMember {
  id: string; fullName: string; businessName: string;
  category: string; communityName: string;
  avatarUrl: string | null; referralsCount: number; tyfcbTotal: number;
}
interface HomeDashboardResponse {
  kpis: {
    connections: number; events: number; referrals: number;
    communities: number; tyfcbTotal: number;
    totalMembers?: number; totalReferrals?: number; totalEvents?: number;
  };
  unreadNotifications: number;
  recommendedConnections?: RecommendedMember[];
  featuredMember?: FeaturedMember | null;
  communities: Array<{ id: string; slug: string; name: string; memberCount: number }>;
  upcomingEvents: Array<{
    id: string; title: string; location: string;
    startAt: string; endAt?: string;
    isJointEvent: boolean; rsvpCount: number;
    hasRsvped: boolean; participatingCommunities: string[];
  }>;
  recentActivity: Array<{
    id: string; kind: string; title: string; subtitle: string; createdAt: string;
  }>;
}

/* ── Community data augmentation ────────────────────────── */
type CommunitySlug = 'bni' | 'business-positive' | 'ubn' | 'jbn' | 'vbn' | 'v2vbn' | 'pbn' | 'gsc';

const COMMUNITY_IMAGES: Record<CommunitySlug, string> = {
  'bni':               'https://images.unsplash.com/photo-1556761175-4b46a572b786?w=800&q=80',
  'business-positive': 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=800&q=80',
  'ubn':               'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800&q=80',
  'jbn':               'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&q=80',
  'vbn':               'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=800&q=80',
  'v2vbn':             'https://images.unsplash.com/photo-1543269865-cbf427effbad?w=800&q=80',
  'pbn':               'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80',
  'gsc':               'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80',
};

const COMMUNITY_FULL_NAMES: Record<CommunitySlug, string> = {
  'bni':               'Business Network International',
  'business-positive': 'Business Positive Global',
  'ubn':               'Universal Business Network',
  'jbn':               'JITO Business Network',
  'vbn':               'Vaishnav Business Network',
  'v2vbn':             'V2V Business Network',
  'pbn':               'Patel Business Network',
  'gsc':               'Global Solutions Council',
};

const COMMUNITY_ABOUT: Record<CommunitySlug, string> = {
  'bni': 'BNI (Business Network International) is the world\'s leading business referral organization with chapters in over 70 countries. Members build long-term relationships through weekly structured meetings and the philosophy of "Givers Gain" — the more you give, the more you receive. Each seat is exclusively held by one professional per category.',
  'business-positive': 'Business Positive Global is a high-trust entrepreneur circle focused on positive ROI and meaningful connections. Members meet bi-weekly in intimate morning sessions to share warm referrals, celebrate wins, and forge deep professional bonds across industry verticals.',
  'ubn': 'Universal Business Network (UBN) is designed for India\'s growing SME ecosystem. Weekly roundtables bring together founders, traders, and service providers under one roof to exchange referrals, explore partnerships, and accelerate business growth through collective trust.',
  'jbn': 'JITO Business Network (JBN) is the official business networking arm of JITO, empowering Jain entrepreneurs and family enterprise founders through its bi-weekly forums. With a nationwide presence and deep community values, JBN creates structured referral pipelines for its members.',
  'vbn': 'Vaishnav Business Network (VBN) serves service leaders, consultants, and professionals from the Vaishnav community. Weekly meetups offer a disciplined referral exchange environment with strict single-seat exclusivity, ensuring members face no internal competition.',
  'v2vbn': 'V2VBN — Vaishnav to Vaishnav Business Network — operates on the belief that the strongest deals happen within circles of deep trust. Built "For the Vaishnavs, By the Vaishnavs, With the Vaishnavs," it accelerates B2B deal flow through community-verified warm referrals.',
  'pbn': 'Patel Business Network (PBN) is a thriving network for Patel-community business owners spanning manufacturing, trade, and technology. Weekly chapter meets maintain high accountability, and the iconic starburst identity reflects the network\'s radial reach across industries.',
  'gsc': 'Global Solutions Council (GSC) is an executive-level network connecting cross-border and local leaders seeking global opportunities. Monthly summits combined with weekly pods create a curated space for high-calibre introductions, joint ventures, and strategic alliances.',
};

const LOGO_MAP: Record<CommunitySlug, React.ComponentType<{ size?: number }>> = {
  'bni':               BNILogo,
  'business-positive': BusinessPositiveLogo,
  'ubn':               UBNLogo,
  'jbn':               JBNLogo,
  'vbn':               VBNLogo,
  'v2vbn':             V2VBNLogo,
  'pbn':               PBNLogo,
  'gsc':               GSCLogo,
};

/* ── Community Detail Modal ──────────────────────────────── */
interface CommunityModalProps {
  slug: CommunitySlug | null;
  onClose: () => void;
}

function CommunityDetailModal({ slug, onClose }: CommunityModalProps) {
  if (!slug) return null;
  const comm      = EIGHT_COMMUNITIES.find((c) => c.slug === slug)!;
  const LogoComp  = LOGO_MAP[slug];
  const imageUrl  = COMMUNITY_IMAGES[slug];
  const fullName  = COMMUNITY_FULL_NAMES[slug];
  const about     = COMMUNITY_ABOUT[slug];

  return (
    <Modal
      visible={!!slug}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={modalStyles.backdrop}>
        <View style={modalStyles.sheet}>
          {/* ── Banner image */}
          <View style={modalStyles.bannerWrap}>
            <Image
              source={{ uri: imageUrl }}
              style={modalStyles.bannerImg}
              resizeMode="cover"
            />
            {/* gradient scrim */}
            <View style={modalStyles.bannerScrim} />

            {/* Close button */}
            <Pressable style={modalStyles.closeBtn} onPress={onClose}>
              <Ionicons name="close" size={18} color={COLORS.white} />
            </Pressable>

            {/* Community badge on image */}
            <View style={modalStyles.bannerBadge}>
              <View style={[modalStyles.bannerBadgePill, { backgroundColor: comm.accentColor }]}>
                <Text style={modalStyles.bannerBadgeText}>{comm.shortName}</Text>
              </View>
            </View>
          </View>

          {/* ── Scrollable content */}
          <ScrollView
            style={modalStyles.body}
            contentContainerStyle={modalStyles.bodyContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Logo + full name */}
            <View style={modalStyles.logoRow}>
              <View style={modalStyles.logoWrap}>
                <LogoComp size={52} />
              </View>
              <View style={modalStyles.nameCol}>
                <Text style={modalStyles.fullName}>{fullName}</Text>
                <Text style={[modalStyles.shortBadge, { color: comm.accentColor }]}>
                  {comm.shortName}
                </Text>
              </View>
            </View>

            {/* Tagline */}
            <Text style={modalStyles.tagline}>"{comm.tagline}"</Text>

            {/* About */}
            <Text style={modalStyles.sectionLabel}>About</Text>
            <Text style={modalStyles.aboutText}>{about}</Text>

            {/* Stats row */}
            <View style={modalStyles.statsRow}>
              <View style={modalStyles.statBox}>
                <Ionicons name="time-outline" size={18} color={comm.accentColor} />
                <Text style={modalStyles.statLabel}>Cadence</Text>
                <Text style={modalStyles.statValue}>{comm.cadence}</Text>
              </View>
              <View style={[modalStyles.statDivider]} />
              <View style={modalStyles.statBox}>
                <Ionicons name="shield-checkmark-outline" size={18} color={comm.accentColor} />
                <Text style={modalStyles.statLabel}>Exclusivity</Text>
                <Text style={modalStyles.statValue}>{comm.exclusivity}</Text>
              </View>
              <View style={[modalStyles.statDivider]} />
              <View style={modalStyles.statBox}>
                <Ionicons name="pricetag-outline" size={18} color={comm.accentColor} />
                <Text style={modalStyles.statLabel}>Annual Fee</Text>
                <Text style={modalStyles.statValue}>
                  ₹{(comm.annualFeeInr / 1000).toFixed(0)}K
                </Text>
              </View>
            </View>

            {/* Nexora pill */}
            <View style={[modalStyles.nexoraPill, { borderColor: comm.accentColor + '44' }]}>
              <View style={[modalStyles.nexoraDot, { backgroundColor: comm.accentColor }]} />
              <Text style={[modalStyles.nexoraPillText, { color: comm.accentColor }]}>
                Part of the NEXORA 8-Community Bridge
              </Text>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

/* ── Communities horizontal strip ───────────────────────── */
function CommunitiesStrip({
  onSelect,
}: {
  onSelect: (slug: CommunitySlug) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={commStyles.strip}
    >
      {EIGHT_COMMUNITIES.map((c) => {
        const LogoComp = LOGO_MAP[c.slug as CommunitySlug];
        return (
          <Pressable
            key={c.slug}
            onPress={() => onSelect(c.slug as CommunitySlug)}
            style={({ pressed }) => [
              commStyles.card,
              pressed && { opacity: 0.82, transform: [{ scale: 0.97 }] },
            ]}
          >
            {/* Logo area */}
            <View style={commStyles.logoBox}>
              <LogoComp size={48} />
            </View>
            {/* Short name label */}
            <Text style={commStyles.label} numberOfLines={1}>
              {c.shortName}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

function fmtDate(iso: string) {
  const d = new Date(iso);
  return {
    month: d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
    day: d.getDate(),
    weekday: d.toLocaleDateString('en-US', { weekday: 'short' }),
    time: d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }),
  };
}

/* ── KPI card ────────────────────────────────────────────── */
function KpiCard({ icon, value, label, color, onPress }: {
  icon: keyof typeof Ionicons.glyphMap;
  value: string; label: string; color: string; onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.kpiCard, pressed && { opacity: 0.88 }]}
    >
      <View style={[styles.kpiIcon, { backgroundColor: color + '18' }]}>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <Text style={[styles.kpiValue, { color }]}>{value}</Text>
      <Text style={styles.kpiLabel}>{label}</Text>
    </Pressable>
  );
}

/* ── Main screen ─────────────────────────────────────────── */
export default function HomeScreen() {
  const { user } = useAuth();
  const router   = useRouter();
  const profile  = user?.profile;

  const [data,         setData]         = useState<HomeDashboardResponse | null>(null);
  const [searchQuery,  setSearchQuery]  = useState('');
  const [loading,      setLoading]      = useState(true);
  const [refreshing,   setRefreshing]   = useState(false);
  const [error,        setError]        = useState<string | null>(null);
  const [feedback,     setFeedback]     = useState<string | null>(null);
  const [connectingId, setConnectingId] = useState<string | null>(null);
  const [activeCommunity, setActiveCommunity] = useState<CommunitySlug | null>(null);

  const loadDashboard = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true); else setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<HomeDashboardResponse>('/dashboard/home');
      setData(res);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false); setRefreshing(false);
    }
  }, []);

  useEffect(() => { loadDashboard(); }, [loadDashboard]);

  const handleRsvp = async (eventId: string, title: string) => {
    try {
      await apiRequest(`/events/${eventId}/rsvp`, { method: 'POST', body: JSON.stringify({ status: 'GOING' }) });
      setFeedback(`Registered for ${title}`);
      loadDashboard(true);
    } catch (e) { setError((e as Error).message); }
  };

  const handleConnect = async (member: RecommendedMember) => {
    if (member.connectionStatus) return;
    setConnectingId(member.id); setError(null);
    try {
      await apiRequest('/connections/request', { method: 'POST', body: JSON.stringify({ targetMemberId: member.id }) });
      setFeedback(`Request sent to ${member.fullName}`);
      setData((prev) =>
        prev ? {
          ...prev,
          recommendedConnections: prev.recommendedConnections?.map((m) =>
            m.id === member.id ? { ...m, connectionStatus: ConnectionStatus.REQUESTED } : m
          ),
        } : prev
      );
    } catch (e) { setError((e as Error).message); }
    finally { setConnectingId(null); }
  };

  const firstName = profile?.fullName.split(' ')[0] ?? 'there';

  return (
    <SafeAreaView style={styles.safe}>
      <AppHeader
        unreadCount={data?.unreadNotifications || 0}
        onSearchPress={() => router.push('/(tabs)/network')}
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => loadDashboard(true)} colors={[COLORS.primary]} />
        }
      >
        {/* ── Welcome banner ─────────────────────────── */}
        <View style={styles.welcomeBanner}>
          <View style={styles.welcomeOrb1} />
          <View style={styles.welcomeOrb2} />
          <View style={styles.welcomeLeft}>
            <Text style={styles.welcomeGreeting}>Welcome Back,</Text>
            <Text style={styles.welcomeName}>{firstName}! 👋</Text>
            <Text style={styles.welcomeSub}>Let's grow your network today</Text>
          </View>
          <View style={styles.welcomeRight}>
            <Ionicons name="trending-up" size={56} color="rgba(255,255,255,0.30)" />
          </View>
        </View>

        {/* ── Search bar ─────────────────────────────── */}
        <View style={styles.searchRow}>
          <Ionicons name="search-outline" size={17} color={COLORS.textSecondary} style={styles.searchIcon} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={() => router.push({ pathname: '/(tabs)/network', params: { q: searchQuery.trim() } })}
            placeholder="Search members, businesses, communities…"
            placeholderTextColor={COLORS.textPlaceholder}
            returnKeyType="search"
            style={styles.searchInput}
          />
          <Pressable
            style={styles.filterBtn}
            onPress={() => router.push({ pathname: '/(tabs)/network', params: { openFilter: 'true' } })}
          >
            <Ionicons name="options-outline" size={18} color={COLORS.primary} />
          </Pressable>
        </View>

        <BannerMessage type="success" message={feedback} />
        <BannerMessage type="error"   message={error}    />

        <StateView loading={loading} error={error} onRetry={() => loadDashboard()}>
          {data && (
            <>
              {/* ── KPI strip ──────────────────────────── */}
              <View style={styles.kpiRow}>
                <KpiCard
                  icon="people" value={`${data.kpis.totalMembers ?? 32}+`}
                  label="Members" color={COLORS.primary}
                  onPress={() => router.push('/(tabs)/network')}
                />
                <KpiCard
                  icon="git-compare" value={`${data.kpis.totalReferrals ?? data.kpis.referrals}`}
                  label="Referrals" color="#00C853"
                  onPress={() => router.push('/(tabs)/referrals')}
                />
                <KpiCard
                  icon="calendar" value={`${data.kpis.totalEvents ?? data.kpis.events}`}
                  label="Events" color="#FF5252"
                  onPress={() => router.push('/(tabs)/events')}
                />
                <KpiCard
                  icon="star" value={`${data.kpis.communities}`}
                  label="Communities" color="#FF9800"
                  onPress={() => router.push({ pathname: '/(tabs)/network', params: { subTab: 'Communities' } })}
                />
              </View>

              {/* ── Communities strip ─────────────────── */}
              <View style={styles.sectionRow}>
                <View style={styles.sectionLeft}>
                  <View style={[styles.sectionDot, { backgroundColor: '#FF9800' }]} />
                  <Text style={styles.sectionTitle}>Communities</Text>
                </View>
                <Pressable onPress={() => router.push({ pathname: '/(tabs)/network', params: { subTab: 'Communities' } })}>
                  <Text style={styles.viewAll}>View All →</Text>
                </Pressable>
              </View>
              <CommunitiesStrip onSelect={(slug) => setActiveCommunity(slug)} />

              {/* ── Upcoming Events ────────────────────── */}
              <View style={styles.sectionRow}>
                <View style={styles.sectionLeft}>
                  <View style={styles.sectionDot} />
                  <Text style={styles.sectionTitle}>Upcoming Events</Text>
                </View>
                <Pressable onPress={() => router.push('/(tabs)/events')}>
                  <Text style={styles.viewAll}>View All →</Text>
                </Pressable>
              </View>

              {data.upcomingEvents.slice(0, 3).map((ev) => {
                const dt = fmtDate(ev.startAt);
                return (
                  <Card key={ev.id} style={styles.eventCard}>
                    {/* Date column */}
                    <View style={styles.eventDate}>
                      <Text style={styles.eventMonth}>{dt.month}</Text>
                      <Text style={styles.eventDay}>{dt.day}</Text>
                      <Text style={styles.eventWday}>{dt.weekday}</Text>
                    </View>

                    {/* Info */}
                    <View style={styles.eventInfo}>
                      <Text style={styles.eventTitle} numberOfLines={2}>{ev.title}</Text>
                      <View style={styles.eventMeta}>
                        <Ionicons name="location-outline" size={12} color={COLORS.textSecondary} />
                        <Text style={styles.eventMetaTxt} numberOfLines={1}>{ev.location}</Text>
                      </View>
                      <View style={styles.eventMeta}>
                        <Ionicons name="time-outline" size={12} color={COLORS.textSecondary} />
                        <Text style={styles.eventMetaTxt}>{dt.time}</Text>
                        {ev.isJointEvent && (
                          <View style={styles.jointPill}>
                            <Text style={styles.jointPillText}>Joint</Text>
                          </View>
                        )}
                      </View>
                    </View>

                    {/* RSVP */}
                    <View style={styles.eventRight}>
                      <Image source={EVENT_IMAGE} style={styles.eventThumb} resizeMode="cover" />
                      <View style={styles.eventThumbScrim} />
                      <Pressable
                        onPress={() => handleRsvp(ev.id, ev.title)}
                        style={[styles.rsvpBtn, ev.hasRsvped && styles.rsvpBtnDone]}
                      >
                        <Text style={[styles.rsvpText, ev.hasRsvped && styles.rsvpTextDone]}>
                          {ev.hasRsvped ? '✓ Going' : 'Register'}
                        </Text>
                      </Pressable>
                    </View>
                  </Card>
                );
              })}

              {/* ── Recommended Connections ────────────── */}
              <View style={styles.sectionRow}>
                <View style={styles.sectionLeft}>
                  <View style={[styles.sectionDot, { backgroundColor: '#00C853' }]} />
                  <Text style={styles.sectionTitle}>Recommended Connections</Text>
                </View>
                <Pressable onPress={() => router.push('/(tabs)/network')}>
                  <Text style={styles.viewAll}>View All →</Text>
                </Pressable>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.connStrip}
              >
                {(data.recommendedConnections || []).map((m) => {
                  const initials = m.fullName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
                  const isConnected = m.connectionStatus === ConnectionStatus.CONNECTED;
                  const isPending   = m.connectionStatus === ConnectionStatus.REQUESTED;

                  return (
                    <Pressable
                      key={m.id}
                      onPress={() => router.push(`/linked/member/${m.id}` as never)}
                      style={styles.connCard}
                    >
                      {/* Avatar */}
                      <View style={styles.connAvatarWrap}>
                        {m.avatarUrl ? (
                          <Image source={{ uri: m.avatarUrl }} style={styles.connAvatarImg} />
                        ) : (
                          <View style={styles.connAvatarFallback}>
                            <Text style={styles.connAvatarInitials}>{initials}</Text>
                          </View>
                        )}
                        <View style={styles.connVerified}>
                          <Ionicons name="checkmark" size={8} color={COLORS.white} />
                        </View>
                      </View>

                      <Text style={styles.connName} numberOfLines={1}>{m.fullName}</Text>
                      <Text style={styles.connRole} numberOfLines={1}>
                        {m.category.split('&')[0].trim()}
                      </Text>
                      <Text style={styles.connCommunity} numberOfLines={1}>{m.communityName}</Text>

                      <Pressable
                        disabled={Boolean(m.connectionStatus) || connectingId === m.id}
                        onPress={() => handleConnect(m)}
                        style={[
                          styles.connBtn,
                          isConnected && { backgroundColor: COLORS.accentSoft, borderColor: COLORS.accentDark },
                          isPending   && { backgroundColor: COLORS.background,  borderColor: COLORS.border },
                        ]}
                      >
                        <Ionicons
                          name={isConnected ? 'checkmark-circle' : isPending ? 'time-outline' : 'person-add-outline'}
                          size={12}
                          color={isConnected ? COLORS.accentDark : isPending ? COLORS.textSecondary : COLORS.primary}
                        />
                        <Text style={[
                          styles.connBtnText,
                          isConnected && { color: COLORS.accentDark },
                          isPending   && { color: COLORS.textSecondary },
                        ]}>
                          {isConnected ? 'Connected' : isPending ? 'Pending' : connectingId === m.id ? '…' : 'Connect'}
                        </Text>
                      </Pressable>
                    </Pressable>
                  );
                })}
              </ScrollView>

              {/* ── Member of the month ────────────────── */}
              {data.featuredMember && (
                <Pressable
                  onPress={() => router.push(`/linked/member/${data.featuredMember!.id}` as never)}
                  style={styles.spotlightCard}
                >
                  <View style={styles.spotlightOrb} />
                  <View style={styles.trophyWrap}>
                    <Ionicons name="trophy" size={28} color="#FFD700" />
                  </View>
                  <View style={styles.spotlightBody}>
                    <Text style={styles.spotlightEye}>⭐ Member of the Month</Text>
                    <Text style={styles.spotlightName}>{data.featuredMember.fullName}</Text>
                    <Text style={styles.spotlightSub} numberOfLines={1}>
                      {data.featuredMember.businessName} • {data.featuredMember.communityName}
                      {data.featuredMember.tyfcbTotal > 0
                        ? ` • ₹${Math.round(data.featuredMember.tyfcbTotal / 1000)}K TYFCB`
                        : ''}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="rgba(255,255,255,0.7)" />
                </Pressable>
              )}

              {/* ── Recent Activity ────────────────────── */}
              {data.recentActivity.length > 0 && (
                <>
                  <View style={styles.sectionRow}>
                    <View style={styles.sectionLeft}>
                      <View style={[styles.sectionDot, { backgroundColor: '#FF9800' }]} />
                      <Text style={styles.sectionTitle}>Live Activity</Text>
                    </View>
                    <Pressable onPress={() => router.push('/(drawer)/feeds')}>
                      <Text style={styles.viewAll}>Feeds →</Text>
                    </Pressable>
                  </View>

                  {data.recentActivity.slice(0, 3).map((act) => (
                    <Card key={act.id} style={styles.activityCard}>
                      <View style={[
                        styles.actKindDot,
                        { backgroundColor: act.kind === 'REFERRAL' ? COLORS.accentSoft : COLORS.primarySoft },
                      ]}>
                        <Ionicons
                          name={act.kind === 'REFERRAL' ? 'git-compare' : 'people'}
                          size={14}
                          color={act.kind === 'REFERRAL' ? COLORS.accentDark : COLORS.primary}
                        />
                      </View>
                      <View style={styles.actBody}>
                        <Text style={styles.actTitle} numberOfLines={1}>{act.title}</Text>
                        <Text style={styles.actSub}   numberOfLines={1}>{act.subtitle}</Text>
                      </View>
                      <View style={[
                        styles.actBadge,
                        { backgroundColor: act.kind === 'REFERRAL' ? COLORS.accentSoft : COLORS.primarySoft },
                      ]}>
                        <Text style={[
                          styles.actBadgeTxt,
                          { color: act.kind === 'REFERRAL' ? COLORS.accentDark : COLORS.primary },
                        ]}>
                          {act.kind}
                        </Text>
                      </View>
                    </Card>
                  ))}
                </>
              )}
            </>
          )}
        </StateView>
      </ScrollView>

      {/* ── Community detail modal */}
      <CommunityDetailModal
        slug={activeCommunity}
        onClose={() => setActiveCommunity(null)}
      />
    </SafeAreaView>
  );
}

/* ── Styles ──────────────────────────────────────────────── */
const styles = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: COLORS.background },
  scroll: { paddingHorizontal: SPACING.md, paddingBottom: 100, paddingTop: SPACING.md, gap: 14 },

  /* Welcome banner */
  welcomeBanner: {
    backgroundColor: COLORS.primary,
    borderRadius: RADII.xl,
    padding: SPACING.lg,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    minHeight: 110,
  },
  welcomeOrb1: {
    position: 'absolute', top: -40, right: -40,
    width: 160, height: 160, borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.10)',
  },
  welcomeOrb2: {
    position: 'absolute', bottom: -30, left: 60,
    width: 120, height: 120, borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  welcomeLeft:    { flex: 1, gap: 3 },
  welcomeRight:   { opacity: 0.6 },
  welcomeGreeting:{ fontSize: 13, color: 'rgba(255,255,255,0.80)', fontWeight: '500' },
  welcomeName:    { fontSize: 24, fontWeight: '900', color: COLORS.white },
  welcomeSub:     { fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 2 },

  /* Search */
  searchRow: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: RADII.pill,
    borderWidth: 1.5, borderColor: COLORS.border,
    paddingHorizontal: 14, paddingVertical: 10,
    gap: 8,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  searchIcon: {},
  searchInput: { flex: 1, fontSize: 13.5, color: COLORS.textPrimary },
  filterBtn: {
    width: 32, height: 32, borderRadius: 10,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center', justifyContent: 'center',
  },

  /* KPIs */
  kpiRow: { flexDirection: 'row', gap: 8 },
  kpiCard: {
    flex: 1, backgroundColor: COLORS.white,
    borderRadius: RADII.md, borderWidth: 1, borderColor: COLORS.border,
    paddingVertical: 12, alignItems: 'center', gap: 4,
    shadowColor: '#7C4DFF', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07, shadowRadius: 6, elevation: 2,
  },
  kpiIcon: {
    width: 34, height: 34, borderRadius: 11,
    alignItems: 'center', justifyContent: 'center', marginBottom: 2,
  },
  kpiValue: { fontSize: 17, fontWeight: '900' },
  kpiLabel: { fontSize: 10, fontWeight: '600', color: COLORS.textSecondary },

  /* Communities strip (see commStyles below) */

  /* Section header */
  sectionRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  sectionLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sectionDot: {
    width: 10, height: 10, borderRadius: 5,
    backgroundColor: COLORS.primary,
  },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary },
  viewAll: { fontSize: 12.5, fontWeight: '700', color: COLORS.primary },

  /* Event card */
  eventCard: {
    flexDirection: 'row', alignItems: 'center',
    padding: 12, gap: 10,
  },
  eventDate: {
    width: 52, paddingVertical: 8, borderRadius: 12,
    backgroundColor: COLORS.primarySoft, alignItems: 'center',
  },
  eventMonth: { fontSize: 10, fontWeight: '800', color: COLORS.primary },
  eventDay:   { fontSize: 20, fontWeight: '900', color: COLORS.navyDeep, lineHeight: 24 },
  eventWday:  { fontSize: 10, fontWeight: '600', color: COLORS.textSecondary },
  eventInfo:  { flex: 1, gap: 3 },
  eventTitle: { fontSize: 13.5, fontWeight: '800', color: COLORS.textPrimary, lineHeight: 18 },
  eventMeta:  { flexDirection: 'row', alignItems: 'center', gap: 4 },
  eventMetaTxt:{ fontSize: 11, color: COLORS.textSecondary, flex: 1 },
  jointPill:  {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 7, paddingVertical: 2,
    borderRadius: RADII.pill,
  },
  jointPillText: { fontSize: 9.5, fontWeight: '700', color: COLORS.primary },
  eventRight: {
    width: 100, height: 72, borderRadius: 12, overflow: 'hidden',
    justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 6,
  },
  eventThumb: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, width: '100%', height: '100%' },
  eventThumbScrim: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  rsvpBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADII.pill,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  rsvpBtnDone: { backgroundColor: 'rgba(0,200,83,0.90)' },
  rsvpText:     { fontSize: 10.5, fontWeight: '800', color: COLORS.white },
  rsvpTextDone: { color: COLORS.white },

  /* Connections strip */
  connStrip: { gap: 10, paddingBottom: 4, paddingRight: 4 },
  connCard: {
    width: 116, backgroundColor: COLORS.white,
    borderRadius: RADII.lg, borderWidth: 1, borderColor: COLORS.border,
    paddingVertical: 14, paddingHorizontal: 10,
    alignItems: 'center', gap: 4,
    shadowColor: '#7C4DFF', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07, shadowRadius: 8, elevation: 2,
  },
  connAvatarWrap: {
    width: 56, height: 56, borderRadius: 28,
    borderWidth: 2.5, borderColor: COLORS.primary,
    marginBottom: 4, position: 'relative',
  },
  connAvatarImg:  { width: '100%', height: '100%', borderRadius: 26 },
  connAvatarFallback: {
    width: '100%', height: '100%', borderRadius: 26,
    backgroundColor: COLORS.primarySoft, alignItems: 'center', justifyContent: 'center',
  },
  connAvatarInitials: { fontSize: 16, fontWeight: '800', color: COLORS.primary },
  connVerified: {
    position: 'absolute', bottom: 0, right: 0,
    width: 16, height: 16, borderRadius: 8,
    backgroundColor: '#00C853',
    borderWidth: 1.5, borderColor: COLORS.white,
    alignItems: 'center', justifyContent: 'center',
  },
  connName:      { fontSize: 12, fontWeight: '700', color: COLORS.textPrimary, textAlign: 'center' },
  connRole:      { fontSize: 10.5, color: COLORS.textSecondary, textAlign: 'center' },
  connCommunity: { fontSize: 10, color: COLORS.primary, fontWeight: '600', textAlign: 'center' },
  connBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    paddingHorizontal: 10, paddingVertical: 5,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1, borderColor: `${COLORS.primary}30`,
    marginTop: 4,
  },
  connBtnText: { fontSize: 10.5, fontWeight: '700', color: COLORS.primary },

  /* Spotlight card */
  spotlightCard: {
    backgroundColor: COLORS.navyDeep,
    borderRadius: RADII.xl, padding: SPACING.md,
    flexDirection: 'row', alignItems: 'center', gap: 12,
    overflow: 'hidden',
  },
  spotlightOrb: {
    position: 'absolute', top: -30, right: -30,
    width: 140, height: 140, borderRadius: 70,
    backgroundColor: 'rgba(124,77,255,0.25)',
  },
  trophyWrap: {
    width: 48, height: 48, borderRadius: 16,
    backgroundColor: 'rgba(255,215,0,0.15)',
    alignItems: 'center', justifyContent: 'center',
  },
  spotlightBody:  { flex: 1 },
  spotlightEye:   { fontSize: 10.5, color: 'rgba(255,255,255,0.65)', fontWeight: '600', marginBottom: 2 },
  spotlightName:  { fontSize: 15, fontWeight: '800', color: COLORS.white },
  spotlightSub:   { fontSize: 11, color: 'rgba(255,255,255,0.65)', marginTop: 2 },

  /* Activity */
  activityCard: {
    flexDirection: 'row', alignItems: 'center',
    padding: 12, gap: 12,
  },
  actKindDot: {
    width: 38, height: 38, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  actBody:    { flex: 1 },
  actTitle:   { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
  actSub:     { fontSize: 11.5, color: COLORS.textSecondary, marginTop: 2 },
  actBadge:   { paddingHorizontal: 9, paddingVertical: 4, borderRadius: RADII.pill },
  actBadgeTxt:{ fontSize: 10.5, fontWeight: '700' },
});

/* ── Community strip styles ──────────────────────────────── */
const commStyles = StyleSheet.create({
  strip: {
    paddingRight: SPACING.md,
    gap: 10,
    paddingBottom: 4,
  },
  card: {
    alignItems: 'center',
    gap: 7,
    width: 82,
  },
  logoBox: {
    width: 72,
    height: 56,
    borderRadius: RADII.md,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  label: {
    fontSize: 10.5,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
});

/* ── Modal styles ────────────────────────────────────────── */
const modalStyles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: RADII.xl,
    borderTopRightRadius: RADII.xl,
    maxHeight: '90%',
    overflow: 'hidden',
  },

  /* Banner */
  bannerWrap: {
    width: '100%',
    height: 200,
    position: 'relative',
  },
  bannerImg: {
    width: '100%',
    height: '100%',
  },
  bannerScrim: {
    position: 'absolute',
    left: 0, right: 0, bottom: 0,
    height: 80,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  closeBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerBadge: {
    position: 'absolute',
    bottom: 14,
    left: 16,
  },
  bannerBadgePill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADII.pill,
  },
  bannerBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
  },

  /* Body */
  body: {
    flexGrow: 0,
  },
  bodyContent: {
    padding: SPACING.lg,
    paddingBottom: 36,
    gap: 14,
  },

  /* Logo row */
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  logoWrap: {
    width: 72,
    height: 56,
    borderRadius: RADII.md,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  nameCol: {
    flex: 1,
    gap: 3,
  },
  fullName: {
    fontSize: 17,
    fontWeight: '900',
    color: COLORS.textPrimary,
    lineHeight: 22,
  },
  shortBadge: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
  },

  /* Tagline */
  tagline: {
    fontSize: 13.5,
    fontStyle: 'italic',
    color: COLORS.textSecondary,
    lineHeight: 20,
    borderLeftWidth: 3,
    borderLeftColor: COLORS.primary,
    paddingLeft: 10,
  },

  /* Section label */
  sectionLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.textPrimary,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    marginBottom: -6,
  },

  /* About text */
  aboutText: {
    fontSize: 13.5,
    color: COLORS.textSecondary,
    lineHeight: 22,
  },

  /* Stats row */
  statsRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    borderRadius: RADII.lg,
    padding: SPACING.md,
    alignItems: 'flex-start',
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  statDivider: {
    width: 1,
    alignSelf: 'stretch',
    backgroundColor: COLORS.border,
    marginHorizontal: 2,
  },
  statLabel: {
    fontSize: 10,
    color: COLORS.textSecondary,
    fontWeight: '600',
    textAlign: 'center',
  },
  statValue: {
    fontSize: 11.5,
    color: COLORS.textPrimary,
    fontWeight: '700',
    textAlign: 'center',
  },

  /* Nexora pill */
  nexoraPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignSelf: 'flex-start',
  },
  nexoraDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  nexoraPillText: {
    fontSize: 12,
    fontWeight: '700',
  },
});
