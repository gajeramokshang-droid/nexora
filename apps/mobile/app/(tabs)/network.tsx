import React, { useCallback, useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  BUSINESS_CATEGORIES,
  CommunityDTO,
  MemberPublicDTO,
} from '@nexora/shared';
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
  SmokyBackground,
  StateView,
  VisibilityGatedContact,
} from '../../src/components/UI';

type NetworkSubTab = 'Members' | 'Communities' | 'Connections' | 'Power Teams' | 'Chat';

interface PowerTeamDTO {
  id: string;
  name: string;
  description: string | null;
  industry: string;
  members: Array<{
    id: string;
    fullName: string;
    businessName: string;
    category: string;
    communityName: string;
  }>;
}

interface ConnectionItemDTO {
  id: string;
  status: string;
  direction: string;
  peer: MemberPublicDTO;
}

export default function NetworkScreen() {
  const params = useLocalSearchParams<{ q?: string; subTab?: NetworkSubTab; openFilter?: string }>();
  const router = useRouter();

  const [subTab, setSubTab] = useState<NetworkSubTab>(params.subTab || 'Members');
  const [communities, setCommunities] = useState<CommunityDTO[]>([]);
  const [selectedCommunity, setSelectedCommunity] = useState<string>('ALL');
  const [searchText, setSearchText] = useState(params.q || '');
  const [filterCategory, setFilterCategory] = useState('ALL');
  const [filterCity, setFilterCity] = useState('');
  const [nonCompeteOnly, setNonCompeteOnly] = useState(false);
  const [filterModalOpen, setFilterModalOpen] = useState(params.openFilter === 'true');

  useEffect(() => {
    if (params.subTab) setSubTab(params.subTab);
  }, [params.subTab]);

  useEffect(() => {
    if (typeof params.q === 'string') setSearchText(params.q);
  }, [params.q]);

  useEffect(() => {
    if (params.openFilter === 'true') setFilterModalOpen(true);
  }, [params.openFilter]);

  const [members, setMembers] = useState<MemberPublicDTO[]>([]);
  const [connections, setConnections] = useState<ConnectionItemDTO[]>([]);
  const [powerTeams, setPowerTeams] = useState<PowerTeamDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // 1-to-1 Meeting Modal
  const [meetingTarget, setMeetingTarget] = useState<MemberPublicDTO | null>(null);
  const [meetingLocation, setMeetingLocation] = useState('Blue Tokai Coffee / Zoom');
  const [meetingAgenda, setMeetingAgenda] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams();
      if (selectedCommunity !== 'ALL') qs.set('communityId', selectedCommunity);
      if (filterCategory !== 'ALL') qs.set('category', filterCategory);
      if (filterCity.trim()) qs.set('city', filterCity.trim());
      if (searchText.trim()) qs.set('q', searchText.trim());
      if (nonCompeteOnly) qs.set('nonCompete', 'true');

      const [comms, mems, conns, teams] = await Promise.all([
        apiRequest<CommunityDTO[]>('/communities'),
        apiRequest<MemberPublicDTO[]>(`/members?${qs.toString()}`),
        apiRequest<ConnectionItemDTO[]>('/connections'),
        apiRequest<PowerTeamDTO[]>('/power-teams'),
      ]);

      setCommunities(comms);
      setMembers(mems);
      setConnections(conns);
      setPowerTeams(teams);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [selectedCommunity, filterCategory, filterCity, searchText, nonCompeteOnly]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleConnect = async (memberId: string) => {
    try {
      await apiRequest('/connections/request', {
        method: 'POST',
        body: JSON.stringify({ targetMemberId: memberId }),
      });
      setFeedback('Connection request sent!');
      loadData();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const handleRespondConnection = async (connId: string, status: 'CONNECTED' | 'DECLINED') => {
    try {
      await apiRequest(`/connections/${connId}/respond`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      setFeedback(`Connection ${status.toLowerCase()}.`);
      loadData();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const handleScheduleMeeting = async () => {
    if (!meetingTarget || meetingLocation.trim().length < 2) {
      setError('Location is required for 1-to-1 meeting.');
      return;
    }
    try {
      await apiRequest('/meetings/one-to-one', {
        method: 'POST',
        body: JSON.stringify({
          inviteeId: meetingTarget.id,
          scheduledAt: new Date(Date.now() + 48 * 3600 * 1000).toISOString(),
          mode: 'COFFEE',
          location: meetingLocation.trim(),
          agenda: meetingAgenda.trim() || undefined,
        }),
      });
      setFeedback(`1-to-1 meeting request sent to ${meetingTarget.fullName}!`);
      setMeetingTarget(null);
      setMeetingAgenda('');
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const handleJoinPowerTeam = async (teamId: string) => {
    try {
      await apiRequest(`/power-teams/${teamId}/join`, { method: 'POST' });
      setFeedback('Joined Cross-Community Power Team!');
      loadData();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <SmokyBackground />
      <AppHeader title="Cross-Community Network" />

      <View style={styles.controlsWrap}>
        {/* Community Switcher */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.switcherRow}
        >
          <Pressable
            onPress={() => setSelectedCommunity('ALL')}
            style={[
              styles.switchPill,
              selectedCommunity === 'ALL' && styles.switchPillActive,
            ]}
          >
            <Text
              style={[
                styles.switchText,
                selectedCommunity === 'ALL' && styles.switchTextActive,
              ]}
            >
              All 8 Communities
            </Text>
          </Pressable>
          {communities.map((c) => {
            const active = selectedCommunity === c.id;
            return (
              <Pressable
                key={c.id}
                onPress={() => setSelectedCommunity(c.id)}
                style={[styles.switchPill, active && styles.switchPillActive]}
              >
                <Text
                  style={[styles.switchText, active && styles.switchTextActive]}
                >
                  {c.name}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Search + Filter */}
        <View style={styles.searchRow}>
          <View style={styles.searchPill}>
            <Ionicons name="search-outline" size={16} color={COLORS.textSecondary} />
            <TextInput
              value={searchText}
              onChangeText={setSearchText}
              placeholder="Search name, business, service..."
              placeholderTextColor={COLORS.textPlaceholder}
              style={styles.searchInput}
            />
          </View>
          <Pressable
            onPress={() => setFilterModalOpen(true)}
            style={styles.filterBtn}
          >
            <Ionicons name="options-outline" size={18} color={COLORS.primary} />
          </Pressable>
        </View>

        {/* Sub-tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.subTabRow}
        >
          {(
            ['Members', 'Communities', 'Connections', 'Power Teams', 'Chat'] as NetworkSubTab[]
          ).map((tab) => (
            <Pressable
              key={tab}
              onPress={() => {
                if (tab === 'Chat') {
                  router.push('/linked/messaging');
                } else {
                  setSubTab(tab);
                }
              }}
              style={[styles.subTab, subTab === tab && styles.subTabActive]}
            >
              <Text
                style={[
                  styles.subTabText,
                  subTab === tab && styles.subTabTextActive,
                ]}
              >
                {tab === 'Communities' ? 'Communities & Chapters' : tab}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <BannerMessage type="success" message={feedback} />

        <StateView
          loading={loading}
          error={error}
          onRetry={loadData}
          empty={subTab === 'Members' && members.length === 0}
          emptyTitle="No matching members"
          emptySubtitle="Adjust community, category, or city filters."
        >
          {subTab === 'Members' && (
            <View style={{ gap: 12 }}>
              {members.map((m) => (
                <Card
                  key={m.id}
                  onPress={() => router.push(`/linked/member/${m.id}` as never)}
                >
                  <View style={styles.memberTop}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.memberName}>{m.fullName}</Text>
                      <Text style={styles.memberBiz}>
                        {m.businessName} • {m.category}
                      </Text>
                      <Text style={styles.memberLoc}>
                        {m.communityName} • {m.chapterName} ({m.city})
                      </Text>
                    </View>
                    <Badge label={m.communityName} tone="obsidian" />
                  </View>

                  <View style={styles.badgesRow}>
                    {m.trustBadges.slice(0, 2).map((b) => (
                      <Badge key={b} label={b} tone="mint" />
                    ))}
                  </View>

                  <VisibilityGatedContact
                    phone={m.phone}
                    email={m.email}
                    isPhoneVisible={m.isContactPhoneVisible}
                    isEmailVisible={m.isContactEmailVisible}
                  />

                  <View style={styles.memberActions}>
                    <SecondaryButton
                      label={
                        m.connectionStatus === 'CONNECTED'
                          ? 'Connected ✓'
                          : m.connectionStatus === 'REQUESTED'
                            ? 'Requested'
                            : 'Connect'
                      }
                      onPress={() => handleConnect(m.id)}
                      style={{ flex: 1 }}
                    />
                    <ObsidianButton
                      label="1-to-1"
                      onPress={() => setMeetingTarget(m)}
                      style={{ flex: 1, paddingVertical: 11 }}
                    />
                  </View>
                </Card>
              ))}
            </View>
          )}

          {subTab === 'Communities' && (
            <View style={{ gap: 12 }}>
              {communities.map((c) => (
                <Card
                  key={c.id}
                  onPress={() => router.push(`/linked/community/${c.slug}` as never)}
                >
                  <View style={styles.memberTop}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.memberName}>{c.name}</Text>
                      <Text style={styles.memberBiz}>
                        {c.rulesJson?.cadence} • {c.rulesJson?.exclusivity}
                      </Text>
                    </View>
                    <Badge label={`${c.chapterCount || 2} Chapters`} tone="mint" />
                  </View>
                  <Text style={[styles.memberLoc, { marginTop: 6 }]}>
                    {c.description}
                  </Text>
                </Card>
              ))}
            </View>
          )}

          {subTab === 'Connections' && (
            <View style={{ gap: 12 }}>
              {connections.length === 0 ? (
                <Card>
                  <Text style={styles.memberBiz}>
                    No connections yet. Send requests from the Members directory!
                  </Text>
                </Card>
              ) : (
                connections.map((c) => (
                  <Card key={c.id}>
                    <View style={styles.memberTop}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.memberName}>{c.peer.fullName}</Text>
                        <Text style={styles.memberBiz}>
                          {c.peer.businessName} • {c.peer.communityName}
                        </Text>
                      </View>
                      <Badge
                        label={c.status}
                        tone={c.status === 'CONNECTED' ? 'mint' : 'slate'}
                      />
                    </View>
                    {c.status === 'REQUESTED' && c.direction === 'INCOMING' && (
                      <View style={styles.memberActions}>
                        <ObsidianButton
                          label="Accept"
                          onPress={() => handleRespondConnection(c.id, 'CONNECTED')}
                          style={{ flex: 1, paddingVertical: 10 }}
                        />
                        <SecondaryButton
                          label="Decline"
                          onPress={() => handleRespondConnection(c.id, 'DECLINED')}
                          style={{ flex: 1 }}
                        />
                      </View>
                    )}
                  </Card>
                ))
              )}
            </View>
          )}

          {subTab === 'Power Teams' && (
            <View style={{ gap: 12 }}>
              {powerTeams.map((pt) => (
                <Card key={pt.id}>
                  <Badge label={pt.industry} tone="mint" />
                  <Text style={[styles.memberName, { marginTop: 8 }]}>
                    {pt.name}
                  </Text>
                  <Text style={styles.memberLoc}>{pt.description}</Text>
                  <View style={styles.badgesRow}>
                    {pt.members.map((pm) => (
                      <Badge
                        key={pm.id}
                        label={`${pm.fullName} (${pm.communityName})`}
                        tone="cream"
                      />
                    ))}
                  </View>
                  <ObsidianButton
                    label="Join Cross-Community Power Team"
                    onPress={() => handleJoinPowerTeam(pt.id)}
                    style={{ marginTop: 12 }}
                  />
                </Card>
              ))}
            </View>
          )}
        </StateView>
      </ScrollView>

      {/* Advanced Filter Modal */}
      <Modal visible={filterModalOpen} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Filter Members</Text>
            <Text style={styles.filterLabel}>Category</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.filterRow}>
                {['ALL', ...BUSINESS_CATEGORIES].map((cat) => (
                  <Pressable
                    key={cat}
                    onPress={() => setFilterCategory(cat)}
                    style={[
                      styles.switchPill,
                      filterCategory === cat && styles.switchPillActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.switchText,
                        filterCategory === cat && styles.switchTextActive,
                      ]}
                    >
                      {cat}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>

            <PillInput
              label="City"
              placeholder="e.g., Mumbai, Bengaluru"
              value={filterCity}
              onChangeText={setFilterCity}
            />

            <Pressable
              onPress={() => setNonCompeteOnly(!nonCompeteOnly)}
              style={styles.toggleRow}
            >
              <Ionicons
                name={nonCompeteOnly ? 'checkbox' : 'square-outline'}
                size={20}
                color={COLORS.primary}
              />
              <Text style={styles.toggleLabel}>
                Smart Category Match (Exclude my own category)
              </Text>
            </Pressable>

            <View style={styles.memberActions}>
              <SecondaryButton
                label="Reset"
                onPress={() => {
                  setFilterCategory('ALL');
                  setFilterCity('');
                  setNonCompeteOnly(false);
                  setFilterModalOpen(false);
                }}
                style={{ flex: 1 }}
              />
              <ObsidianButton
                label="Apply Filters"
                onPress={() => setFilterModalOpen(false)}
                style={{ flex: 2 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* 1-to-1 Meeting Modal */}
      <Modal visible={Boolean(meetingTarget)} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>
              Request 1-to-1 with {meetingTarget?.fullName}
            </Text>
            <PillInput
              label="Meeting Location / Link *"
              value={meetingLocation}
              onChangeText={setMeetingLocation}
            />
            <PillInput
              label="Agenda"
              placeholder="Explore referral triggers & Power Team synergies"
              multiline
              value={meetingAgenda}
              onChangeText={setMeetingAgenda}
            />
            <View style={styles.memberActions}>
              <SecondaryButton
                label="Cancel"
                onPress={() => setMeetingTarget(null)}
                style={{ flex: 1 }}
              />
              <ObsidianButton
                label="Send Invite"
                onPress={handleScheduleMeeting}
                style={{ flex: 2 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  controlsWrap: {
    backgroundColor: COLORS.background,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: 10,
  },
  switcherRow: { paddingHorizontal: SPACING.md, paddingTop: 10, gap: 8 },
  switchPill: {
    backgroundColor: COLORS.secondarySurface,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  switchPillActive: { backgroundColor: COLORS.primary },
  switchText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  switchTextActive: { color: COLORS.white },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    marginTop: 10,
    gap: 8,
  },
  searchPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.secondarySurface,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    paddingVertical: 9,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 13, color: COLORS.primary },
  filterBtn: {
    width: 40,
    height: 40,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subTabRow: { paddingHorizontal: SPACING.md, marginTop: 10, gap: 8 },
  subTab: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  subTabActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  subTabText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  subTabTextActive: { color: COLORS.white },
  scroll: { padding: SPACING.md, paddingBottom: 40 },
  memberTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  memberName: { fontSize: 16, fontWeight: '800', color: COLORS.primary },
  memberBiz: { fontSize: 13, fontWeight: '600', color: COLORS.primary, marginTop: 2 },
  memberLoc: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  badgesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  memberActions: { flexDirection: 'row', gap: 10, marginTop: 12 },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(17,17,17,0.45)',
  },
  modalSheet: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: RADII.xl,
    borderTopRightRadius: RADII.xl,
    padding: SPACING.lg,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.primary,
    marginBottom: 14,
  },
  filterLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 8,
  },
  filterRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginVertical: 10,
  },
  toggleLabel: { fontSize: 13, color: COLORS.primary, fontWeight: '600' },
});
