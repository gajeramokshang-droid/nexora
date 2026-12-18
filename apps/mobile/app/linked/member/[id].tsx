import React, { useCallback, useEffect, useState } from 'react';
import { Modal, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MemberPublicDTO } from '@nexora/shared';
import { apiRequest } from '../../../src/services/api';
import { COLORS, RADII, SPACING } from '../../../src/theme/tokens';
import {
  AppHeader,
  Badge,
  BannerMessage,
  Card,
  ObsidianButton,
  PillInput,
  SecondaryButton,
  StateView,
  VisibilityGatedContact,
} from '../../../src/components/UI';

export default function MemberDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [member, setMember] = useState<MemberPublicDTO | null>(null);
  const [qrOpen, setQrOpen] = useState(false);
  const [meetingOpen, setMeetingOpen] = useState(false);
  const [location, setLocation] = useState('Coffee / Video Call');
  const [agenda, setAgenda] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadMember = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest<MemberPublicDTO>(`/members/${id}`);
      setMember(data);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadMember();
  }, [loadMember]);

  const handleToggleFav = async () => {
    if (!member) return;
    const res = await apiRequest<{ isFavourite: boolean }>(
      `/members/${member.id}/favourite`,
      { method: 'POST' }
    );
    setMember({ ...member, isFavourite: res.isFavourite });
  };

  const handleStartChat = async () => {
    if (!member) return;
    await apiRequest('/conversations/direct', {
      method: 'POST',
      body: JSON.stringify({ targetMemberId: member.id }),
    });
    router.push('/linked/messaging');
  };

  const handleRequestMeeting = async () => {
    if (!member || location.trim().length < 2) {
      setError('Meeting location is required.');
      return;
    }
    await apiRequest('/meetings/one-to-one', {
      method: 'POST',
      body: JSON.stringify({
        inviteeId: member.id,
        scheduledAt: new Date(Date.now() + 48 * 3600 * 1000).toISOString(),
        mode: 'COFFEE',
        location: location.trim(),
        agenda: agenda.trim() || undefined,
      }),
    });
    setMeetingOpen(false);
    setSuccess(`1-to-1 Meeting invite sent to ${member.fullName}!`);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <AppHeader title="Member & Business Profile" showBack />
      <ScrollView contentContainerStyle={styles.scroll}>
        <BannerMessage type="success" message={success} />
        <StateView loading={loading} error={error} onRetry={loadMember}>
          {member && (
            <>
              <Card>
                <View style={styles.topRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.name}>{member.fullName}</Text>
                    <Text style={styles.biz}>
                      {member.businessName} • {member.category}
                    </Text>
                    <Text style={styles.meta}>
                      {member.communityName} • {member.chapterName} ({member.city})
                    </Text>
                  </View>
                  <Badge label={member.communityName} tone="obsidian" />
                </View>

                <View style={styles.badges}>
                  {member.trustBadges.map((b) => (
                    <Badge key={b} label={b} tone="mint" />
                  ))}
                </View>

                {member.bio && <Text style={styles.bio}>{member.bio}</Text>}

                <Text style={styles.sectionTitle}>Services Offered</Text>
                <View style={styles.badges}>
                  {member.services.map((s) => (
                    <Badge key={s} label={s} tone="cream" />
                  ))}
                </View>

                <Text style={styles.sectionTitle}>Contact Details (Privacy-Gated)</Text>
                <VisibilityGatedContact
                  phone={member.phone}
                  email={member.email}
                  isPhoneVisible={member.isContactPhoneVisible}
                  isEmailVisible={member.isContactEmailVisible}
                />

                <View style={styles.actions}>
                  <ObsidianButton
                    label="1-to-1 Meeting"
                    onPress={() => setMeetingOpen(true)}
                    style={{ flex: 1 }}
                  />
                  <SecondaryButton
                    label="Message"
                    onPress={handleStartChat}
                    style={{ flex: 1 }}
                  />
                </View>
                <View style={styles.actions}>
                  <SecondaryButton
                    label="Digital Visiting Card QR"
                    onPress={() => setQrOpen(true)}
                    style={{ flex: 1 }}
                  />
                  <SecondaryButton
                    label={member.isFavourite ? 'Favourited ★' : 'Favourite ☆'}
                    onPress={handleToggleFav}
                    style={{ flex: 1 }}
                  />
                </View>
              </Card>
            </>
          )}
        </StateView>
      </ScrollView>

      <Modal visible={qrOpen} animationType="fade" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <Text style={styles.name}>{member?.fullName}</Text>
            <Text style={styles.meta}>{member?.businessName}</Text>
            <View style={{ marginVertical: 16 }}>
              <QRCode value={`nexora://member/${member?.id}`} size={160} />
            </View>
            <ObsidianButton
              label="Close"
              onPress={() => setQrOpen(false)}
              style={{ width: '100%' }}
            />
          </View>
        </View>
      </Modal>

      <Modal visible={meetingOpen} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalSheet, { alignItems: 'stretch' }]}>
            <Text style={styles.name}>Request 1-to-1 Meeting</Text>
            <PillInput
              label="Location / Link *"
              value={location}
              onChangeText={setLocation}
            />
            <PillInput
              label="Agenda"
              multiline
              value={agenda}
              onChangeText={setAgenda}
            />
            <View style={styles.actions}>
              <SecondaryButton
                label="Cancel"
                onPress={() => setMeetingOpen(false)}
                style={{ flex: 1 }}
              />
              <ObsidianButton
                label="Send Invite"
                onPress={handleRequestMeeting}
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
  topRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  name: { fontSize: 20, fontWeight: '800', color: COLORS.primary },
  biz: { fontSize: 14, fontWeight: '600', color: COLORS.primary, marginTop: 2 },
  meta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  bio: { fontSize: 13, color: COLORS.textSecondary, marginTop: 12, lineHeight: 20 },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.primary,
    marginTop: 14,
    marginBottom: 4,
  },
  actions: { flexDirection: 'row', gap: 10, marginTop: 12 },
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
});
