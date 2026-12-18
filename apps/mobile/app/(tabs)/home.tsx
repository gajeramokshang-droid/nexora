import React, { useCallback, useEffect, useState } from 'react';
import {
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
import { EIGHT_COMMUNITIES } from '@nexora/shared';
import { useAuth } from '../../src/context/AuthContext';
import { apiRequest } from '../../src/services/api';
import { COLORS, RADII, SPACING } from '../../src/theme/tokens';
import {
  AppHeader,
  Badge,
  BannerMessage,
  Card,
  ObsidianButton,
  StateView,
} from '../../src/components/UI';

interface HomeDashboardResponse {
  kpis: {
    connections: number;
    events: number;
    referrals: number;
    communities: number;
    tyfcbTotal: number;
  };
  unreadNotifications: number;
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

export default function HomeScreen() {
  const { user } = useAuth();
  const router = useRouter();

  const [data, setData] = useState<HomeDashboardResponse | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rsvpMessage, setRsvpMessage] = useState<string | null>(null);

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
      setRsvpMessage(`RSVP confirmed for ${title}`);
      loadDashboard(true);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const handleSearchSubmit = () => {
    router.push({
      pathname: '/(tabs)/network',
      params: { q: searchQuery.trim() },
    });
  };

  const profile = user?.profile;

  return (
    <SafeAreaView style={styles.safe}>
      <AppHeader unreadCount={data?.unreadNotifications || 0} />
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadDashboard(true)}
          />
        }
      >
        {/* Greeting + Avatar */}
        <View style={styles.greetingRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.greetingLabel}>Good morning,</Text>
            <Text style={styles.greetingName}>
              {profile?.fullName || 'NEXORA Member'}
            </Text>
          </View>
          <Pressable
            onPress={() => router.push('/(tabs)/profile')}
            style={styles.avatarCircle}
          >
            <Text style={styles.avatarInitials}>
              {(profile?.fullName || 'NX')
                .split(' ')
                .map((p) => p[0])
                .join('')
                .slice(0, 2)}
            </Text>
          </Pressable>
        </View>

        {/* Pill Search Bar */}
        <View style={styles.searchPill}>
          <Ionicons name="search-outline" size={18} color={COLORS.textSecondary} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearchSubmit}
            placeholder="Search members, services, RFQs across 8 communities..."
            placeholderTextColor={COLORS.textPlaceholder}
            style={styles.searchInput}
            returnKeyType="search"
          />
        </View>

        <BannerMessage type="success" message={rsvpMessage} />

        {/* Network Passport Card */}
        <Card style={styles.passportCard}>
          <View style={styles.passportTop}>
            <View>
              <Text style={styles.passportEyebrow}>NETWORK PASSPORT</Text>
              <Text style={styles.passportTitle}>
                {profile?.businessName || 'Verified Business Member'}
              </Text>
              <Text style={styles.passportMeta}>
                {profile?.communityName || 'BNI'} • {profile?.chapterName || 'Home Chapter'}
              </Text>
            </View>
            <Badge label="VERIFIED" tone="mint" />
          </View>
          <View style={styles.passportFooter}>
            <Text style={styles.passportBridgeText}>
              Cross-Community Access: All 8 Networks Active
            </Text>
            <Pressable onPress={() => router.push('/linked/idea-wall')}>
              <Text style={styles.passportLink}>Idea Wall →</Text>
            </Pressable>
          </View>
        </Card>

        {/* Featured Joint Summit Banner */}
        <View style={styles.summitBanner}>
          <Badge label="JOINT 8-COMMUNITY SUMMIT" tone="mint" />
          <Text style={styles.summitTitle}>
            Annual Synergy Summit 2026
          </Text>
          <Text style={styles.summitDesc}>
            BNI, Business Positive, UBN, JBN, VBN, V2VBN, PBN & GSC uniting in one deal room.
          </Text>
          <Pressable
            onPress={() => router.push('/(tabs)/network')}
            style={styles.summitCta}
          >
            <Text style={styles.summitCtaText}>Explore Communities →</Text>
          </Pressable>
        </View>

        <StateView
          loading={loading}
          error={error}
          onRetry={() => loadDashboard()}
        >
          {data && (
            <>
              {/* KPI Stat Cards */}
              <View style={styles.kpiGrid}>
                {[
                  { label: 'Connections', value: data.kpis.connections, growth: '+18%' },
                  { label: 'Events', value: data.kpis.events, growth: 'Joint & Local' },
                  { label: 'Referrals', value: data.kpis.referrals, growth: '+24%' },
                  { label: 'Communities', value: data.kpis.communities, growth: 'All 8 Active' },
                ].map((kpi) => (
                  <Card key={kpi.label} style={styles.kpiCard}>
                    <View style={styles.kpiTop}>
                      <Text style={styles.kpiValue}>{kpi.value}</Text>
                      <Badge label={kpi.growth} tone="mint" />
                    </View>
                    <Text style={styles.kpiLabel}>{kpi.label}</Text>
                  </Card>
                ))}
              </View>

              {/* Quick Ecosystem Links */}
              <View style={styles.quickLinksRow}>
                <Pressable
                  onPress={() => router.push('/linked/marketplace')}
                  style={styles.quickPill}
                >
                  <Ionicons name="storefront-outline" size={16} color={COLORS.primary} />
                  <Text style={styles.quickPillText}>Marketplace & RFQs</Text>
                </Pressable>
                <Pressable
                  onPress={() => router.push('/linked/messaging')}
                  style={styles.quickPill}
                >
                  <Ionicons name="chatbubbles-outline" size={16} color={COLORS.primary} />
                  <Text style={styles.quickPillText}>Chat & Idea Rooms</Text>
                </Pressable>
              </View>

              {/* Our Networking Communities (All 8) */}
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Our Networking Communities</Text>
                <Pressable onPress={() => router.push('/(tabs)/network')}>
                  <Text style={styles.viewAll}>View All</Text>
                </Pressable>
              </View>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.commStrip}
              >
                {(data.communities.length > 0
                  ? data.communities
                  : EIGHT_COMMUNITIES.map((c) => ({
                      id: c.slug,
                      slug: c.slug,
                      name: c.shortName,
                      memberCount: 4,
                    }))
                ).map((comm) => (
                  <Card
                    key={comm.slug}
                    onPress={() => router.push(`/linked/community/${comm.slug}` as never)}
                    style={styles.commCard}
                  >
                    <View style={styles.commAvatar}>
                      <Text style={styles.commAvatarText}>
                        {comm.name.slice(0, 3).toUpperCase()}
                      </Text>
                    </View>
                    <Text style={styles.commName} numberOfLines={1}>
                      {comm.name}
                    </Text>
                    <Text style={styles.commCount}>
                      {comm.memberCount} members
                    </Text>
                  </Card>
                ))}
              </ScrollView>

              {/* Upcoming Joint Events */}
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Upcoming Joint Events</Text>
                <Pressable onPress={() => router.push('/(tabs)/events')}>
                  <Text style={styles.viewAll}>Calendar</Text>
                </Pressable>
              </View>
              <View style={{ gap: 10 }}>
                {data.upcomingEvents.map((ev) => (
                  <Card key={ev.id} style={styles.eventCard}>
                    <View style={styles.eventTopRow}>
                      <Badge
                        label={ev.isJointEvent ? 'JOINT MULTI-COMMUNITY' : 'CHAPTER MEET'}
                        tone={ev.isJointEvent ? 'obsidian' : 'slate'}
                      />
                      <Text style={styles.eventDate}>
                        {new Date(ev.startAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                        })}
                      </Text>
                    </View>
                    <Text style={styles.eventTitle}>{ev.title}</Text>
                    <Text style={styles.eventLoc}>{ev.location}</Text>
                    <View style={styles.eventBottomRow}>
                      <Text style={styles.eventRsvpCount}>
                        {ev.rsvpCount} attending
                      </Text>
                      <ObsidianButton
                        label={ev.hasRsvped ? 'RSVP Confirmed ✓' : 'Join Event'}
                        onPress={() => handleJoinEvent(ev.id, ev.title)}
                        style={{ paddingVertical: 8, paddingHorizontal: 14 }}
                      />
                    </View>
                  </Card>
                ))}
              </View>

              {/* Recent Cross-Community Activity */}
              <View style={[styles.sectionHeader, { marginTop: 18 }]}>
                <Text style={styles.sectionTitle}>Recent Cross-Community Activity</Text>
              </View>
              <View style={{ gap: 10 }}>
                {data.recentActivity.map((act) => (
                  <Card key={act.id} style={styles.activityCard}>
                    <Badge
                      label={act.kind}
                      tone={act.kind === 'REFERRAL' ? 'mint' : 'cream'}
                    />
                    <Text style={styles.actTitle}>{act.title}</Text>
                    <Text style={styles.actSub} numberOfLines={2}>
                      {act.subtitle}
                    </Text>
                  </Card>
                ))}
              </View>
            </>
          )}
        </StateView>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: SPACING.md, paddingBottom: 36 },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  greetingLabel: { fontSize: 13, color: COLORS.textSecondary },
  greetingName: { fontSize: 22, fontWeight: '800', color: COLORS.primary },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitials: { color: COLORS.white, fontWeight: '800', fontSize: 15 },
  searchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.secondarySurface,
    borderRadius: RADII.pill,
    paddingHorizontal: 16,
    paddingVertical: 11,
    gap: 8,
    marginBottom: 14,
  },
  searchInput: { flex: 1, fontSize: 13, color: COLORS.primary },
  passportCard: {
    marginBottom: 14,
    backgroundColor: COLORS.card,
  },
  passportTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  passportEyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.2,
    color: COLORS.textSecondary,
  },
  passportTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.primary,
    marginTop: 2,
  },
  passportMeta: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  passportFooter: {
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  passportBridgeText: { fontSize: 11, color: COLORS.textSecondary, fontWeight: '600' },
  passportLink: { fontSize: 12, fontWeight: '800', color: COLORS.primary },
  summitBanner: {
    backgroundColor: COLORS.primary,
    borderRadius: RADII.xl,
    padding: 18,
    marginBottom: 16,
  },
  summitTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.white,
    marginTop: 10,
  },
  summitDesc: {
    fontSize: 12,
    color: '#D7D5CE',
    marginTop: 6,
    lineHeight: 18,
  },
  summitCta: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.background,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginTop: 12,
  },
  summitCtaText: { fontSize: 12, fontWeight: '800', color: COLORS.primary },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 14,
  },
  kpiCard: { width: '48.3%', padding: 14 },
  kpiTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  kpiValue: { fontSize: 22, fontWeight: '800', color: COLORS.primary },
  kpiLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '600',
    marginTop: 6,
  },
  quickLinksRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },
  quickPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.secondarySurface,
    borderRadius: RADII.pill,
    paddingVertical: 10,
  },
  quickPillText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.primary },
  viewAll: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary },
  commStrip: { gap: 10, paddingBottom: 16 },
  commCard: { width: 128, alignItems: 'center', padding: 14 },
  commAvatar: {
    width: 42,
    height: 42,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  commAvatarText: { color: COLORS.white, fontSize: 12, fontWeight: '800' },
  commName: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  commCount: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  eventCard: { gap: 6 },
  eventTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  eventDate: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary },
  eventTitle: { fontSize: 15, fontWeight: '800', color: COLORS.primary },
  eventLoc: { fontSize: 12, color: COLORS.textSecondary },
  eventBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  eventRsvpCount: { fontSize: 12, color: COLORS.textSecondary, fontWeight: '600' },
  activityCard: { gap: 5 },
  actTitle: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  actSub: { fontSize: 12, color: COLORS.textSecondary },
});
