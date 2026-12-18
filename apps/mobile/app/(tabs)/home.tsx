import React, { useCallback, useEffect, useState } from 'react';
import {
  Image,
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
import { ConnectionStatus } from '@nexora/shared';
import { useAuth } from '../../src/context/AuthContext';
import { apiRequest } from '../../src/services/api';
import { COLORS, RADII, SPACING } from '../../src/theme/tokens';
import {
  AppHeader,
  BannerMessage,
  Card,
  SmokyBackground,
  StateView,
} from '../../src/components/UI';

const HERO_IMAGE = require('../../assets/hero-handshake.jpg');
const EVENT_IMAGE = require('../../assets/event-meet.jpg');

interface RecommendedMember {
  id: string;
  fullName: string;
  businessName: string;
  category: string;
  city: string;
  communityName: string;
  communitySlug: string;
  avatarUrl: string | null;
  trustBadges: string[];
  connectionStatus: string | null;
}

interface FeaturedMember {
  id: string;
  fullName: string;
  businessName: string;
  category: string;
  communityName: string;
  avatarUrl: string | null;
  referralsCount: number;
  tyfcbTotal: number;
}

interface HomeDashboardResponse {
  kpis: {
    connections: number;
    events: number;
    referrals: number;
    communities: number;
    tyfcbTotal: number;
    totalMembers?: number;
    totalReferrals?: number;
    totalEvents?: number;
  };
  unreadNotifications: number;
  recommendedConnections?: RecommendedMember[];
  featuredMember?: FeaturedMember | null;
  communities: Array<{
    id: string;
    slug: string;
    name: string;
    memberCount: number;
  }>;
  upcomingEvents: Array<{
    id: string;
    title: string;
    location: string;
    startAt: string;
    endAt?: string;
    isJointEvent: boolean;
    rsvpCount: number;
    hasRsvped: boolean;
    participatingCommunities: string[];
  }>;
  recentActivity: Array<{
    id: string;
    kind: string;
    title: string;
    subtitle: string;
    createdAt: string;
  }>;
}

function formatTimeRange(startIso: string, endIso?: string) {
  const start = new Date(startIso);
  const startStr = start.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  });
  if (!endIso) return startStr;
  const end = new Date(endIso);
  const endStr = end.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  });
  return `${startStr} – ${endStr}`;
}

export default function HomeScreen() {
  const { user } = useAuth();
  const router = useRouter();

  const [data, setData] = useState<HomeDashboardResponse | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [connectingId, setConnectingId] = useState<string | null>(null);

  const loadDashboard = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<HomeDashboardResponse>('/dashboard/home');
      setData(res);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleJoinEvent = async (eventId: string, title: string) => {
    try {
      await apiRequest(`/events/${eventId}/rsvp`, {
        method: 'POST',
        body: JSON.stringify({ status: 'GOING' }),
      });
      setFeedback(`Registration confirmed for ${title}`);
      loadDashboard(true);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const handleConnect = async (member: RecommendedMember) => {
    if (member.connectionStatus) return;
    setConnectingId(member.id);
    setError(null);
    try {
      await apiRequest('/connections/request', {
        method: 'POST',
        body: JSON.stringify({ targetMemberId: member.id }),
      });
      setFeedback(`Connection request sent to ${member.fullName}`);
      setData((prev) =>
        prev
          ? {
              ...prev,
              recommendedConnections: prev.recommendedConnections?.map((m) =>
                m.id === member.id
                  ? { ...m, connectionStatus: ConnectionStatus.REQUESTED }
                  : m
              ),
            }
          : prev
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setConnectingId(null);
    }
  };

  const handleSearchSubmit = () => {
    router.push({
      pathname: '/(tabs)/network',
      params: { q: searchQuery.trim() },
    });
  };

  const profile = user?.profile;
  const featured = data?.featuredMember;

  return (
    <SafeAreaView style={styles.safe}>
      <SmokyBackground />
      <AppHeader
        unreadCount={data?.unreadNotifications || 0}
        onSearchPress={() => router.push('/(tabs)/network')}
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadDashboard(true)}
          />
        }
      >
        {/* Hero Banner Card */}
        <View style={styles.heroCard}>
          <Image source={HERO_IMAGE} style={styles.heroBgImage} resizeMode="cover" />
          <View style={styles.heroScrim} />
          <View style={styles.heroGoldStripe} />
          <View style={styles.heroContent}>
            {profile && (
              <View style={styles.heroMemberPill}>
                <View style={styles.heroMemberDot} />
                <Text style={styles.heroMemberText} numberOfLines={1}>
                  {profile.communityName} • {profile.chapterName}
                </Text>
              </View>
            )}
            <Text style={styles.heroTitle}>One Platform.{'\n'}8 Communities.</Text>
            <Text style={styles.heroSubtitle}>
              Build strong B2B connections across BNI, JBN, UBN, VBN & more.
            </Text>
            <Pressable
              onPress={() =>
                router.push({
                  pathname: '/(tabs)/network',
                  params: { subTab: 'Communities' },
                })
              }
              style={({ pressed }) => [styles.heroCta, pressed && { opacity: 0.9 }]}
            >
              <Text style={styles.heroCtaText}>Explore Communities →</Text>
            </Pressable>
          </View>
        </View>

        {/* Search + Filter Row */}
        <View style={styles.searchRow}>
          <View style={styles.searchPill}>
            <Ionicons name="search-outline" size={18} color={COLORS.textSecondary} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={handleSearchSubmit}
              placeholder="Search Members, Businesses or Communities..."
              placeholderTextColor={COLORS.textPlaceholder}
              style={styles.searchInput}
              returnKeyType="search"
            />
          </View>
          <Pressable
            accessibilityLabel="Filter members"
            onPress={() =>
              router.push({
                pathname: '/(tabs)/network',
                params: { q: searchQuery.trim(), openFilter: 'true' },
              })
            }
            style={({ pressed }) => [styles.filterBtn, pressed && { opacity: 0.85 }]}
          >
            <Ionicons name="options-outline" size={20} color={COLORS.primary} />
          </Pressable>
        </View>

        <BannerMessage type="success" message={feedback} />

        <StateView loading={loading} error={error} onRetry={() => loadDashboard()}>
          {data && (
            <>
              {/* 4-Column Meaningful KPI Strip */}
              <View style={styles.kpiRow}>
                {[
                  {
                    label: 'Members',
                    value: `${data.kpis.totalMembers ?? 32}+`,
                    icon: 'people' as const,
                    onPress: () => router.push('/(tabs)/network'),
                  },
                  {
                    label: 'Referrals',
                    value: `${data.kpis.totalReferrals ?? data.kpis.referrals}+`,
                    icon: 'git-compare' as const,
                    onPress: () => router.push('/(tabs)/referrals'),
                  },
                  {
                    label: 'Events',
                    value: `${data.kpis.totalEvents ?? data.kpis.events}`,
                    icon: 'calendar' as const,
                    onPress: () => router.push('/(tabs)/events'),
                  },
                  {
                    label: 'Communities',
                    value: `${data.kpis.communities}`,
                    icon: 'star' as const,
                    onPress: () =>
                      router.push({
                        pathname: '/(tabs)/network',
                        params: { subTab: 'Communities' },
                      }),
                  },
                ].map((kpi) => (
                  <Pressable
                    key={kpi.label}
                    onPress={kpi.onPress}
                    style={({ pressed }) => [
                      styles.kpiCard,
                      pressed && { opacity: 0.9 },
                    ]}
                  >
                    <View style={styles.kpiIconWrap}>
                      <Ionicons name={kpi.icon} size={17} color={COLORS.primary} />
                    </View>
                    <Text style={styles.kpiValue}>{kpi.value}</Text>
                    <Text style={styles.kpiLabel} numberOfLines={1}>
                      {kpi.label}
                    </Text>
                  </Pressable>
                ))}
              </View>

              {/* Upcoming Events */}
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleRow}>
                  <Ionicons name="calendar-outline" size={18} color={COLORS.primary} />
                  <Text style={styles.sectionTitle}>Upcoming Events</Text>
                </View>
                <Pressable onPress={() => router.push('/(tabs)/events')}>
                  <Text style={styles.viewAll}>View All →</Text>
                </Pressable>
              </View>

              <View style={{ gap: 10, marginBottom: 18 }}>
                {data.upcomingEvents.slice(0, 2).map((ev) => {
                  const dt = new Date(ev.startAt);
                  const monthStr = dt
                    .toLocaleDateString('en-US', { month: 'short' })
                    .toUpperCase();
                  const dayNum = dt.getDate();
                  const weekdayStr = dt.toLocaleDateString('en-US', { weekday: 'short' });

                  return (
                    <Card key={ev.id} style={styles.eventCard}>
                      <View style={styles.eventLeftDate}>
                        <Text style={styles.eventMonth}>{monthStr}</Text>
                        <Text style={styles.eventDay}>{dayNum}</Text>
                        <Text style={styles.eventWeekday}>{weekdayStr}</Text>
                      </View>

                      <View style={styles.eventCenter}>
                        <Text style={styles.eventTitle} numberOfLines={1}>
                          {ev.title}
                        </Text>
                        <View style={styles.eventMetaRow}>
                          <Ionicons
                            name="location-outline"
                            size={12}
                            color={COLORS.textSecondary}
                          />
                          <Text style={styles.eventMetaText} numberOfLines={1}>
                            {ev.location}
                          </Text>
                        </View>
                        <View style={styles.eventMetaRow}>
                          <Ionicons
                            name="time-outline"
                            size={12}
                            color={COLORS.textSecondary}
                          />
                          <Text style={styles.eventMetaText} numberOfLines={1}>
                            {formatTimeRange(ev.startAt, ev.endAt)}
                          </Text>
                        </View>
                      </View>

                      <View style={styles.eventRightMedia}>
                        <Image
                          source={EVENT_IMAGE}
                          style={styles.eventThumb}
                          resizeMode="cover"
                        />
                        <View style={styles.eventThumbOverlay} />
                        <Pressable
                          onPress={() => handleJoinEvent(ev.id, ev.title)}
                          style={[
                            styles.registerPill,
                            ev.hasRsvped && styles.registeredPill,
                          ]}
                        >
                          <Text
                            style={[
                              styles.registerPillText,
                              ev.hasRsvped && styles.registeredPillText,
                            ]}
                          >
                            {ev.hasRsvped ? 'Going ✓' : 'Register →'}
                          </Text>
                        </Pressable>
                      </View>
                    </Card>
                  );
                })}
              </View>

              {/* Recommended Connections */}
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleRow}>
                  <Ionicons name="people-outline" size={18} color={COLORS.primary} />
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
                {(data.recommendedConnections || []).map((member) => {
                  const initials = member.fullName
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase();
                  const isPending = member.connectionStatus === ConnectionStatus.REQUESTED;
                  const isConnected = member.connectionStatus === ConnectionStatus.CONNECTED;

                  return (
                    <View key={member.id} style={styles.connCard}>
                      <Pressable
                        onPress={() =>
                          router.push(`/linked/member/${member.id}` as never)
                        }
                        style={styles.connProfileTap}
                      >
                        <View style={styles.avatarGoldRing}>
                          {member.avatarUrl ? (
                            <Image
                              source={{ uri: member.avatarUrl }}
                              style={styles.connAvatarImg}
                            />
                          ) : (
                            <View style={styles.connAvatarFallback}>
                              <Text style={styles.connAvatarInitials}>{initials}</Text>
                            </View>
                          )}
                          <View style={styles.verifiedDot}>
                            <Ionicons name="checkmark" size={9} color={COLORS.white} />
                          </View>
                        </View>
                        <Text style={styles.connName} numberOfLines={1}>
                          {member.fullName}
                        </Text>
                        <Text style={styles.connRole} numberOfLines={1}>
                          {member.category.split('&')[0].trim()}
                        </Text>
                        <Text style={styles.connCommunity} numberOfLines={1}>
                          {member.communityName}
                        </Text>
                      </Pressable>

                      <Pressable
                        disabled={Boolean(member.connectionStatus) || connectingId === member.id}
                        onPress={() => handleConnect(member)}
                        style={({ pressed }) => [
                          styles.connectBtn,
                          isConnected && styles.connectedBtn,
                          isPending && styles.pendingBtn,
                          pressed && { opacity: 0.85 },
                        ]}
                      >
                        <Ionicons
                          name={
                            isConnected
                              ? 'checkmark-circle-outline'
                              : isPending
                                ? 'time-outline'
                                : 'person-add-outline'
                          }
                          size={12}
                          color={
                            isConnected
                              ? COLORS.mintText
                              : isPending
                                ? COLORS.textSecondary
                                : COLORS.primary
                          }
                        />
                        <Text
                          style={[
                            styles.connectBtnText,
                            isConnected && { color: COLORS.mintText },
                            isPending && { color: COLORS.textSecondary },
                          ]}
                        >
                          {isConnected
                            ? 'Connected'
                            : isPending
                              ? 'Pending'
                              : connectingId === member.id
                                ? 'Sending...'
                                : 'Connect'}
                        </Text>
                      </Pressable>
                    </View>
                  );
                })}
              </ScrollView>

              {/* Member of the Month Spotlight Banner */}
              {featured && (
                <View style={styles.spotlightCard}>
                  <View style={styles.trophyBox}>
                    <Ionicons name="trophy" size={28} color={COLORS.accent} />
                  </View>
                  <View style={styles.spotlightBody}>
                    <Text style={styles.spotlightEyebrow}>Member of the Month</Text>
                    <Text style={styles.spotlightName} numberOfLines={1}>
                      {featured.fullName}
                    </Text>
                    <Text style={styles.spotlightSub} numberOfLines={1}>
                      {featured.businessName} • {featured.communityName}
                      {featured.tyfcbTotal > 0
                        ? ` • ₹${Math.round(featured.tyfcbTotal / 1000)}K TYFCB`
                        : ''}
                    </Text>
                  </View>
                  <Pressable
                    onPress={() =>
                      router.push(`/linked/member/${featured.id}` as never)
                    }
                    style={({ pressed }) => [
                      styles.spotlightBtn,
                      pressed && { opacity: 0.88 },
                    ]}
                  >
                    <Text style={styles.spotlightBtnText}>Know More →</Text>
                  </Pressable>
                </View>
              )}

              {/* Recent Cross-Community Activity */}
              {data.recentActivity.length > 0 && (
                <View style={styles.activitySection}>
                  <View style={styles.sectionHeader}>
                    <View style={styles.sectionTitleRow}>
                      <Ionicons name="pulse-outline" size={18} color={COLORS.primary} />
                      <Text style={styles.sectionTitle}>Live Network Activity</Text>
                    </View>
                    <Pressable onPress={() => router.push('/(drawer)/feeds')}>
                      <Text style={styles.viewAll}>Feeds →</Text>
                    </Pressable>
                  </View>
                  <View style={{ gap: 8 }}>
                    {data.recentActivity.slice(0, 3).map((act) => (
                      <Card key={act.id} style={styles.activityCard}>
                        <View style={styles.actRow}>
                          <View
                            style={[
                              styles.actTag,
                              act.kind === 'REFERRAL'
                                ? { backgroundColor: COLORS.mintBg }
                                : { backgroundColor: COLORS.accentSoft },
                            ]}
                          >
                            <Text
                              style={[
                                styles.actTagText,
                                act.kind === 'REFERRAL'
                                  ? { color: COLORS.mintText }
                                  : { color: COLORS.accentDark },
                              ]}
                            >
                              {act.kind}
                            </Text>
                          </View>
                          <Text style={styles.actTitle} numberOfLines={1}>
                            {act.title}
                          </Text>
                        </View>
                        <Text style={styles.actSub} numberOfLines={1}>
                          {act.subtitle}
                        </Text>
                      </Card>
                    ))}
                  </View>
                </View>
              )}
            </>
          )}
        </StateView>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#E9EEF6',
  },
  scroll: {
    padding: SPACING.md,
    paddingBottom: 92,
  },

  /* Hero Banner */
  heroCard: {
    height: 172,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.navyDeep,
    overflow: 'hidden',
    marginBottom: 14,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#1E3A63',
    shadowColor: '#091B36',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 12,
    elevation: 4,
  },
  heroBgImage: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  heroScrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(9, 27, 54, 0.72)',
  },
  heroGoldStripe: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: COLORS.accent,
  },
  heroContent: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    maxWidth: '78%',
  },
  heroMemberPill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: RADII.pill,
    marginBottom: 8,
  },
  heroMemberDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.accent,
  },
  heroMemberText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '700',
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.white,
    lineHeight: 24,
  },
  heroSubtitle: {
    fontSize: 11.5,
    color: '#D5E0F0',
    marginTop: 5,
    lineHeight: 16,
  },
  heroCta: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.accent,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
    marginTop: 11,
  },
  heroCtaText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: COLORS.navyDeep,
  },

  /* Search + Filter */
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  searchPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 9,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 12.5,
    color: COLORS.textPrimary,
  },
  filterBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* 4-Column KPI Row */
  kpiRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 18,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: COLORS.card,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 11,
    paddingHorizontal: 6,
    alignItems: 'center',
    shadowColor: '#0F2A52',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  kpiIconWrap: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: COLORS.navySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 5,
  },
  kpiValue: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.primary,
  },
  kpiLabel: {
    fontSize: 10.5,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginTop: 1,
  },

  /* Section Header */
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.primary,
  },
  viewAll: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.navyMid,
  },

  /* Upcoming Events Card */
  eventCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    gap: 10,
  },
  eventLeftDate: {
    width: 54,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: COLORS.navySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eventMonth: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.navyMid,
  },
  eventDay: {
    fontSize: 19,
    fontWeight: '900',
    color: COLORS.primary,
    lineHeight: 22,
  },
  eventWeekday: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  eventCenter: {
    flex: 1,
    gap: 3,
  },
  eventTitle: {
    fontSize: 13.5,
    fontWeight: '800',
    color: COLORS.primary,
  },
  eventMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  eventMetaText: {
    fontSize: 11,
    color: COLORS.textSecondary,
    flex: 1,
  },
  eventRightMedia: {
    width: 106,
    height: 74,
    borderRadius: 12,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 6,
  },
  eventThumb: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  eventThumbOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(9, 27, 54, 0.28)',
  },
  registerPill: {
    backgroundColor: COLORS.accent,
    borderRadius: RADII.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  registeredPill: {
    backgroundColor: COLORS.mintBg,
  },
  registerPillText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: COLORS.navyDeep,
  },
  registeredPillText: {
    color: COLORS.mintText,
  },

  /* Recommended Connections */
  connStrip: {
    gap: 10,
    paddingBottom: 18,
  },
  connCard: {
    width: 112,
    backgroundColor: COLORS.card,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  connProfileTap: {
    alignItems: 'center',
    width: '100%',
  },
  avatarGoldRing: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 2,
    borderColor: COLORS.accent,
    padding: 2,
    marginBottom: 7,
    position: 'relative',
  },
  connAvatarImg: {
    width: '100%',
    height: '100%',
    borderRadius: 26,
  },
  connAvatarFallback: {
    width: '100%',
    height: '100%',
    borderRadius: 26,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  connAvatarInitials: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '800',
  },
  verifiedDot: {
    position: 'absolute',
    right: -1,
    bottom: -1,
    width: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: '#2563EB',
    borderWidth: 1.5,
    borderColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  connName: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primary,
    textAlign: 'center',
  },
  connRole: {
    fontSize: 10,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 1,
  },
  connCommunity: {
    fontSize: 9.5,
    fontWeight: '700',
    color: COLORS.navyMid,
    textAlign: 'center',
    marginTop: 1,
  },
  connectBtn: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    backgroundColor: COLORS.navySoft,
    borderRadius: RADII.pill,
    paddingVertical: 5,
    paddingHorizontal: 10,
    width: '100%',
  },
  connectedBtn: {
    backgroundColor: COLORS.mintBg,
  },
  pendingBtn: {
    backgroundColor: COLORS.slateBg,
  },
  connectBtnText: {
    fontSize: 10.5,
    fontWeight: '700',
    color: COLORS.primary,
  },

  /* Member of the Month Spotlight */
  spotlightCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.navyDeep,
    borderRadius: RADII.lg,
    padding: 14,
    gap: 12,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#1E3A63',
  },
  trophyBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(242, 184, 75, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(242, 184, 75, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  spotlightBody: {
    flex: 1,
  },
  spotlightEyebrow: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.accent,
    letterSpacing: 0.4,
  },
  spotlightName: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.accent,
    marginTop: 1,
  },
  spotlightSub: {
    fontSize: 10.5,
    color: '#D5E0F0',
    marginTop: 2,
  },
  spotlightBtn: {
    borderWidth: 1,
    borderColor: COLORS.accent,
    borderRadius: RADII.pill,
    paddingHorizontal: 11,
    paddingVertical: 7,
    backgroundColor: 'rgba(242, 184, 75, 0.12)',
  },
  spotlightBtnText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: COLORS.accent,
  },

  /* Activity */
  activitySection: {
    marginBottom: 8,
  },
  activityCard: {
    padding: 12,
    gap: 4,
  },
  actRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADII.pill,
  },
  actTagText: {
    fontSize: 9.5,
    fontWeight: '800',
  },
  actTitle: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.primary,
  },
  actSub: {
    fontSize: 11.5,
    color: COLORS.textSecondary,
  },
});
