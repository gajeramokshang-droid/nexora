import React, { useCallback, useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  MemberPublicDTO,
  ReferralDTO,
  ReferralStatus,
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
} from '../../src/components/UI';

type RefTab = 'Sent' | 'Received' | 'History' | 'Analytics';
type ScopeFilter = 'all' | 'cross' | 'intra';

const STATUS_ACTIONS: ReferralStatus[] = [
  ReferralStatus.PENDING,
  ReferralStatus.ACCEPTED,
  ReferralStatus.CONTACTED,
  ReferralStatus.IN_PROGRESS,
  ReferralStatus.CONVERTED,
  ReferralStatus.NOT_CONVERTED,
  ReferralStatus.REJECTED,
];

interface AnalyticsResponse {
  sentCount: number;
  receivedCount: number;
  crossCommunityCount: number;
  intraCommunityCount: number;
  convertedCount: number;
  totalTyfcb: number;
  conversionRate: number;
  leaderboard: Array<{
    memberId: string;
    fullName: string;
    communityName: string;
    referralsGiven: number;
    tyfcbGenerated: number;
  }>;
}

export default function ReferralsScreen() {
  const [subTab, setSubTab] = useState<RefTab>('Received');
  const [scope, setScope] = useState<ScopeFilter>('all');
  const [referrals, setReferrals] = useState<ReferralDTO[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);
  const [members, setMembers] = useState<MemberPublicDTO[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Give Referral Modal
  const [giveModalOpen, setGiveModalOpen] = useState(false);
  const [recipientId, setRecipientId] = useState('');
  const [prospectName, setProspectName] = useState('');
  const [prospectContact, setProspectContact] = useState('');
  const [notes, setNotes] = useState('');
  const [urgency, setUrgency] = useState<'LOW' | 'NORMAL' | 'HIGH' | 'URGENT'>('NORMAL');
  const [submitting, setSubmitting] = useState(false);

  // TYFCB Modal when marking CONVERTED
  const [tyfcbReferral, setTyfcbReferral] = useState<ReferralDTO | null>(null);
  const [tyfcbAmountText, setTyfcbAmountText] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const typeParam =
        subTab === 'Sent' ? 'sent' : subTab === 'Received' ? 'received' : 'all';
      const [list, stats, memberList] = await Promise.all([
        apiRequest<ReferralDTO[]>(`/referrals?type=${typeParam}&scope=${scope}`),
        apiRequest<AnalyticsResponse>('/referrals/analytics'),
        apiRequest<MemberPublicDTO[]>('/members'),
      ]);
      setReferrals(list);
      setAnalytics(stats);
      setMembers(memberList);
      if (!recipientId && memberList[0]) {
        setRecipientId(memberList[0].id);
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [subTab, scope, recipientId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateReferral = async () => {
    if (!recipientId || prospectName.trim().length < 2 || prospectContact.trim().length < 4) {
      setError('Recipient, prospect name, and prospect contact are required.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await apiRequest('/referrals', {
        method: 'POST',
        body: JSON.stringify({
          toMemberId: recipientId,
          prospectName: prospectName.trim(),
          prospectContact: prospectContact.trim(),
          notes: notes.trim() || undefined,
          urgency,
        }),
      });
      setSuccess('Referral submitted and recipient notified!');
      setGiveModalOpen(false);
      setProspectName('');
      setProspectContact('');
      setNotes('');
      loadData();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (
    item: ReferralDTO,
    nextStatus: ReferralStatus
  ) => {
    if (nextStatus === ReferralStatus.CONVERTED) {
      setTyfcbReferral(item);
      setTyfcbAmountText(item.tyfcbAmount ? String(item.tyfcbAmount) : '');
      return;
    }

    try {
      await apiRequest(`/referrals/${item.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      setSuccess(`Updated ${item.prospectName} → ${nextStatus}`);
      loadData();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const handleSubmitTyfcb = async () => {
    if (!tyfcbReferral) return;
    const amount = Number(tyfcbAmountText);
    if (!amount || amount <= 0) {
      setError('Enter a valid closed-business TYFCB amount (> 0).');
      return;
    }
    try {
      await apiRequest(`/referrals/${tyfcbReferral.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: ReferralStatus.CONVERTED,
          tyfcbAmount: amount,
        }),
      });
      setSuccess(`TYFCB ₹${amount.toLocaleString('en-IN')} logged!`);
      setTyfcbReferral(null);
      loadData();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <SmokyBackground />
      <AppHeader title="Referrals & TYFCB" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <BannerMessage type="success" message={success} />

        {/* Summary Dashboard */}
        {analytics && (
          <Card style={styles.summaryCard}>
            <View style={styles.summaryTop}>
              <View style={{ flex: 1, paddingRight: 10 }}>
                <Text style={styles.summaryEyebrow}>CLOSED BUSINESS (TYFCB)</Text>
                <Text style={styles.summaryValue}>
                  ₹{analytics.totalTyfcb.toLocaleString('en-IN')}
                </Text>
              </View>
              <ObsidianButton
                label="+ Give Referral"
                onPress={() => setGiveModalOpen(true)}
                style={{ paddingVertical: 10, paddingHorizontal: 14 }}
              />
            </View>
            <View style={styles.metricsRow}>
              <Badge label={`Sent: ${analytics.sentCount}`} tone="cream" />
              <Badge label={`Received: ${analytics.receivedCount}`} tone="cream" />
              <Badge
                label={`Cross-Community: ${analytics.crossCommunityCount}`}
                tone="mint"
              />
            </View>
          </Card>
        )}

        {/* Intra vs Cross-Community Filter */}
        <View style={styles.filterRow}>
          {[
            { key: 'all', label: 'All Referrals' },
            { key: 'cross', label: 'Cross-Community' },
            { key: 'intra', label: 'Intra-Community' },
          ].map((f) => (
            <Pressable
              key={f.key}
              onPress={() => setScope(f.key as ScopeFilter)}
              style={[styles.pill, scope === f.key && styles.pillActive]}
            >
              <Text
                style={[styles.pillText, scope === f.key && styles.pillTextActive]}
              >
                {f.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Sub-tabs */}
        <View style={styles.filterRow}>
          {(['Received', 'Sent', 'History', 'Analytics'] as RefTab[]).map((t) => (
            <Pressable
              key={t}
              onPress={() => setSubTab(t)}
              style={[styles.subTab, subTab === t && styles.subTabActive]}
            >
              <Text
                style={[
                  styles.subTabText,
                  subTab === t && styles.subTabTextActive,
                ]}
              >
                {t === 'Analytics' ? 'Analytics (TYFCB)' : t}
              </Text>
            </Pressable>
          ))}
        </View>

        <StateView
          loading={loading}
          error={error}
          onRetry={loadData}
          empty={subTab !== 'Analytics' && referrals.length === 0}
          emptyTitle="No referrals in this view"
          emptySubtitle="Tap '+ Give Referral' to pass a warm business lead across any of the 8 communities."
        >
          {subTab === 'Analytics' && analytics ? (
            <View style={{ gap: 12 }}>
              <Card>
                <Text style={styles.cardHeading}>Conversion Performance</Text>
                <Text style={styles.metaText}>
                  Conversion Rate: {analytics.conversionRate}% • Converted Deals:{' '}
                  {analytics.convertedCount}
                </Text>
              </Card>
              <Text style={styles.sectionTitle}>8-Community Referral Leaderboard</Text>
              {analytics.leaderboard.map((row, idx) => (
                <Card key={row.memberId} style={styles.leaderRow}>
                  <View style={styles.rankCircle}>
                    <Text style={styles.rankText}>{idx + 1}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.refTitle}>{row.fullName}</Text>
                    <Text style={styles.metaText}>
                      {row.communityName} • {row.referralsGiven} referrals passed
                    </Text>
                  </View>
                  <Badge
                    label={`₹${row.tyfcbGenerated.toLocaleString('en-IN')}`}
                    tone="mint"
                  />
                </Card>
              ))}
            </View>
          ) : (
            <View style={{ gap: 12 }}>
              {referrals.map((r) => (
                <Card key={r.id}>
                  <View style={styles.refTop}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.refTitle}>{r.prospectName}</Text>
                      <Text style={styles.metaText}>
                        {r.fromMemberName} ({r.sourceCommunityName}) →{' '}
                        {r.toMemberName} ({r.targetCommunityName})
                      </Text>
                    </View>
                    <Badge
                      label={r.status}
                      tone={
                        r.status === ReferralStatus.CONVERTED
                          ? 'mint'
                          : r.status === ReferralStatus.REJECTED
                            ? 'rose'
                            : 'slate'
                      }
                    />
                  </View>

                  <View style={[styles.metricsRow, { marginTop: 8 }]}>
                    <Badge
                      label={
                        r.isCrossCommunity ? 'CROSS-COMMUNITY' : 'INTRA-COMMUNITY'
                      }
                      tone={r.isCrossCommunity ? 'obsidian' : 'cream'}
                    />
                    <Badge label={`Urgency: ${r.urgency}`} tone="cream" />
                    {r.tyfcbAmount ? (
                      <Badge
                        label={`TYFCB ₹${r.tyfcbAmount.toLocaleString('en-IN')}`}
                        tone="mint"
                      />
                    ) : null}
                  </View>

                  <Text style={[styles.metaText, { marginTop: 8 }]}>
                    Contact: {r.prospectContact}
                  </Text>
                  {r.notes && <Text style={styles.notes}>{r.notes}</Text>}

                  {subTab !== 'History' && (
                    <ScrollView
                      horizontal
                      showsHorizontalScrollIndicator={false}
                      contentContainerStyle={styles.statusScroll}
                    >
                      {STATUS_ACTIONS.map((st) => (
                        <Pressable
                          key={st}
                          onPress={() => handleStatusChange(r, st)}
                          style={[
                            styles.statusChip,
                            r.status === st && styles.statusChipActive,
                          ]}
                        >
                          <Text
                            style={[
                              styles.statusChipText,
                              r.status === st && { color: COLORS.white },
                            ]}
                          >
                            {st}
                          </Text>
                        </Pressable>
                      ))}
                    </ScrollView>
                  )}
                </Card>
              ))}
            </View>
          )}
        </StateView>
      </ScrollView>

      {/* Give Referral Modal */}
      <Modal visible={giveModalOpen} animationType="slide" transparent onRequestClose={() => setGiveModalOpen(false)}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 24}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalSheet}>
              {/* Header */}
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Give Referral</Text>
                <Text style={styles.modalSubtitle}>Any of 8 Communities</Text>
              </View>

              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={styles.modalScrollContent}
              >
                {/* Recipient picker */}
                <Text style={styles.label}>Select Recipient Member *</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  keyboardShouldPersistTaps="handled"
                  contentContainerStyle={{ gap: 8, marginBottom: 14 }}
                >
                  {members.map((m) => (
                    <Pressable
                      key={m.id}
                      onPress={() => setRecipientId(m.id)}
                      style={[
                        styles.pill,
                        recipientId === m.id && styles.pillActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.pillText,
                          recipientId === m.id && styles.pillTextActive,
                        ]}
                      >
                        {m.fullName} ({m.communityName})
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>

                {/* Prospect Name */}
                <Text style={styles.label}>Prospect Name / Company *</Text>
                <PillInput
                  placeholder="e.g., Horizon Logistics Pvt Ltd"
                  value={prospectName}
                  onChangeText={setProspectName}
                  returnKeyType="next"
                  autoCorrect={false}
                  style={styles.visibleInput}
                />

                {/* Prospect Contact */}
                <Text style={styles.label}>Prospect Phone or Email *</Text>
                <PillInput
                  placeholder="+91 98200 55443"
                  value={prospectContact}
                  onChangeText={setProspectContact}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  returnKeyType="next"
                  style={styles.visibleInput}
                />

                {/* Notes */}
                <Text style={styles.label}>Context & Notes</Text>
                <PillInput
                  placeholder="Warm intro details, requirement size..."
                  multiline
                  value={notes}
                  onChangeText={setNotes}
                  style={styles.visibleInput}
                />

                {/* Urgency */}
                <Text style={styles.label}>Urgency</Text>
                <View style={[styles.filterRow, { marginBottom: 8 }]}>
                  {(['LOW', 'NORMAL', 'HIGH', 'URGENT'] as const).map((u) => (
                    <Pressable
                      key={u}
                      onPress={() => setUrgency(u)}
                      style={[styles.pill, urgency === u && styles.pillActive]}
                    >
                      <Text
                        style={[
                          styles.pillText,
                          urgency === u && styles.pillTextActive,
                        ]}
                      >
                        {u}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </ScrollView>

              {/* Buttons — always visible above keyboard */}
              <View style={styles.modalBtns}>
                <SecondaryButton
                  label="Cancel"
                  onPress={() => setGiveModalOpen(false)}
                  style={{ flex: 1 }}
                />
                <ObsidianButton
                  label="Send Referral"
                  onPress={handleCreateReferral}
                  loading={submitting}
                  style={{ flex: 2 }}
                />
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* TYFCB Closed Value Modal */}
      <Modal visible={Boolean(tyfcbReferral)} animationType="fade" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Log TYFCB Closed Value</Text>
            <Text style={styles.metaText}>
              Marking "{tyfcbReferral?.prospectName}" as CONVERTED requires the closed business value (INR).
            </Text>
            <View style={{ marginTop: 12 }}>
              <PillInput
                label="Closed Business Value (₹) *"
                placeholder="e.g., 450000"
                keyboardType="numeric"
                value={tyfcbAmountText}
                onChangeText={setTyfcbAmountText}
              />
            </View>
            <View style={styles.modalBtns}>
              <SecondaryButton
                label="Cancel"
                onPress={() => setTyfcbReferral(null)}
                style={{ flex: 1 }}
              />
              <ObsidianButton
                label="Confirm & Log TYFCB"
                onPress={handleSubmitTyfcb}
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
  scroll: { padding: SPACING.md, paddingBottom: 40 },
  summaryCard: { marginBottom: 12 },
  summaryTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryEyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    color: COLORS.textSecondary,
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: '900',
    color: COLORS.primary,
    marginTop: 2,
  },
  metricsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  pill: {
    backgroundColor: COLORS.secondarySurface,
    borderRadius: RADII.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  pillActive: { backgroundColor: COLORS.primary },
  pillText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  pillTextActive: { color: COLORS.white },
  subTab: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  subTabActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  subTabText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  subTabTextActive: { color: COLORS.white },
  refTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  refTitle: { fontSize: 15, fontWeight: '800', color: COLORS.primary },
  metaText: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  notes: { fontSize: 13, color: COLORS.primary, marginTop: 6 },
  statusScroll: { gap: 6, marginTop: 12 },
  statusChip: {
    backgroundColor: COLORS.secondarySurface,
    borderRadius: RADII.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  statusChipActive: { backgroundColor: COLORS.primary },
  statusChipText: { fontSize: 10, fontWeight: '700', color: COLORS.primary },
  cardHeading: { fontSize: 16, fontWeight: '800', color: COLORS.primary },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.primary },
  leaderRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rankCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankText: { color: COLORS.white, fontWeight: '800', fontSize: 12 },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(17,17,17,0.45)',
  },
  modalSheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: RADII.xl,
    borderTopRightRadius: RADII.xl,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: COLORS.primary,
  },
  modalSubtitle: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADII.pill,
  },
  modalScrollContent: {
    paddingBottom: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  /* Visible input — white bg, dark text, strong border */
  visibleInput: {
    backgroundColor: COLORS.white,
    color: COLORS.textPrimary,
    borderWidth: 1.5,
    borderColor: COLORS.primary + '55',
  },
  modalBtns: { flexDirection: 'row', gap: 10, marginTop: 10, paddingBottom: 4 },
});
