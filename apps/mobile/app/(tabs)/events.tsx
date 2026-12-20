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
import { Ionicons } from '@expo/vector-icons';
import QRCode from 'react-native-qrcode-svg';
import { EventDTO } from '@nexora/shared';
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

type EventFilter = 'ALL' | 'JOINT' | 'CHAPTER';

export default function EventsScreen() {
  const [filter, setFilter] = useState<EventFilter>('ALL');
  const [events, setEvents] = useState<
    Array<EventDTO & { userTicketCode?: string | null; checkedIn?: boolean }>
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [selectedEvent, setSelectedEvent] = useState<
    (EventDTO & { userTicketCode?: string | null; checkedIn?: boolean }) | null
  >(null);

  // Visitor invite form
  const [visitorModalOpen, setVisitorModalOpen] = useState(false);
  const [visitorName, setVisitorName] = useState('');
  const [visitorPhone, setVisitorPhone] = useState('');
  const [visitorBusiness, setVisitorBusiness] = useState('');
  const [generatedPass, setGeneratedPass] = useState<{
    qrToken: string;
    inviteUrl: string;
  } | null>(null);

  // QR Check-In Modal
  const [checkInModalOpen, setCheckInModalOpen] = useState(false);
  const [qrInput, setQrInput] = useState('');

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await apiRequest<
        Array<EventDTO & { userTicketCode?: string | null; checkedIn?: boolean }>
      >('/events');
      setEvents(list);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEvents();
  }, [loadEvents]);

  const filteredEvents = events.filter((e) => {
    if (filter === 'JOINT') return e.isJointEvent;
    if (filter === 'CHAPTER') return !e.isJointEvent;
    return true;
  });

  const handleRsvp = async (evId: string, title: string) => {
    try {
      const rsvp = await apiRequest<{ ticketCode: string }>(`/events/${evId}/rsvp`, {
        method: 'POST',
        body: JSON.stringify({ status: 'GOING' }),
      });
      setSuccess(`RSVP confirmed for ${title} • Ticket ${rsvp.ticketCode}`);
      loadEvents();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const handleGenerateVisitorPass = async () => {
    if (!selectedEvent) return;
    if (visitorName.trim().length < 2 || visitorPhone.trim().length < 8) {
      setError('Visitor name and phone are required.');
      return;
    }
    try {
      const pass = await apiRequest<{ qrToken: string; inviteUrl: string }>(
        `/events/${selectedEvent.id}/visitor-pass`,
        {
          method: 'POST',
          body: JSON.stringify({
            visitorName: visitorName.trim(),
            visitorPhone: visitorPhone.trim(),
            visitorBusiness: visitorBusiness.trim() || undefined,
          }),
        }
      );
      setGeneratedPass(pass);
      setSuccess(`Visitor Pass ready: ${pass.qrToken}`);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const handleCheckIn = async (eventId: string, token?: string) => {
    try {
      const res = await apiRequest<{ kind: string; checkedIn: boolean }>(
        `/events/${eventId}/check-in`,
        {
          method: 'POST',
          body: JSON.stringify({ qrToken: token?.trim() || undefined }),
        }
      );
      setSuccess(`${res.kind} Attendance Checked In!`);
      setCheckInModalOpen(false);
      setQrInput('');
      loadEvents();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <AppHeader title="Events" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <BannerMessage type="success" message={success} />

        {/* Calendar Strip + Filter */}
        <View style={styles.filterRow}>
          {[
            { key: 'ALL', label: 'All Events' },
            { key: 'JOINT', label: 'Joint Multi-Community' },
            { key: 'CHAPTER', label: 'Chapter Meetings' },
          ].map((item) => (
            <Pressable
              key={item.key}
              onPress={() => setFilter(item.key as EventFilter)}
              style={[styles.pill, filter === item.key && styles.pillActive]}
            >
              <Text
                style={[
                  styles.pillText,
                  filter === item.key && styles.pillTextActive,
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <StateView
          loading={loading}
          error={error}
          onRetry={loadEvents}
          empty={filteredEvents.length === 0}
          emptyTitle="No upcoming events"
          emptySubtitle="Switch event filters or check back for new joint summits."
        >
          <View style={{ gap: 12 }}>
            {filteredEvents.map((ev) => (
              <Card key={ev.id} onPress={() => setSelectedEvent(ev)}>
                <View style={styles.topRow}>
                  <Badge
                    label={
                      ev.isJointEvent ? 'JOINT CO-HOSTED' : 'CHAPTER MEETING'
                    }
                    tone={ev.isJointEvent ? 'obsidian' : 'slate'}
                  />
                  <Text style={styles.dateText}>
                    {new Date(ev.startAt).toLocaleString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </Text>
                </View>

                <Text style={styles.title}>{ev.title}</Text>
                <Text style={styles.loc}>{ev.location}</Text>

                {ev.participatingCommunities &&
                  ev.participatingCommunities.length > 0 && (
                    <View style={styles.commTags}>
                      {ev.participatingCommunities.map((c) => (
                        <Badge key={c.id} label={c.name} tone="cream" />
                      ))}
                    </View>
                  )}

                <View style={styles.actionsRow}>
                  <Pressable
                    onPress={() => handleRsvp(ev.id, ev.title)}
                    style={[styles.actionPill, styles.actionPillPrimary]}
                  >
                    <Ionicons
                      name={ev.hasRsvped ? 'checkmark-circle' : 'calendar-outline'}
                      size={14}
                      color={COLORS.white}
                    />
                    <Text style={styles.actionPillTextPrimary} numberOfLines={1}>
                      {ev.hasRsvped ? 'Going ✓' : 'RSVP'}
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() => {
                      setSelectedEvent(ev);
                      setGeneratedPass(null);
                      setVisitorModalOpen(true);
                    }}
                    style={[styles.actionPill, styles.actionPillSecondary]}
                  >
                    <Ionicons name="qr-code-outline" size={14} color={COLORS.primary} />
                    <Text style={styles.actionPillTextSecondary} numberOfLines={1}>
                      Visitor QR
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() => {
                      setSelectedEvent(ev);
                      setCheckInModalOpen(true);
                    }}
                    style={[
                      styles.actionPill,
                      styles.actionPillSecondary,
                      ev.checkedIn && styles.actionPillDone,
                    ]}
                  >
                    <Ionicons
                      name={ev.checkedIn ? 'checkmark-done' : 'scan-outline'}
                      size={14}
                      color={ev.checkedIn ? COLORS.accentDark : COLORS.primary}
                    />
                    <Text
                      style={[
                        styles.actionPillTextSecondary,
                        ev.checkedIn && { color: COLORS.accentDark },
                      ]}
                      numberOfLines={1}
                    >
                      {ev.checkedIn ? 'Checked In' : 'Check-In'}
                    </Text>
                  </Pressable>
                </View>
              </Card>
            ))}
          </View>
        </StateView>
      </ScrollView>

      {/* Event Details Modal */}
      <Modal
        visible={Boolean(selectedEvent && !visitorModalOpen && !checkInModalOpen)}
        animationType="slide"
        transparent
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>{selectedEvent?.title}</Text>
            <Text style={styles.loc}>{selectedEvent?.location}</Text>
            <Text style={[styles.desc, { marginTop: 10 }]}>
              {selectedEvent?.description}
            </Text>
            {selectedEvent?.userTicketCode && (
              <View style={styles.qrBox}>
                <QRCode value={selectedEvent.userTicketCode} size={120} />
                <Text style={styles.ticketText}>
                  Ticket: {selectedEvent.userTicketCode}
                </Text>
              </View>
            )}
            <ObsidianButton
              label="Close"
              onPress={() => setSelectedEvent(null)}
              style={{ marginTop: 14 }}
            />
          </View>
        </View>
      </Modal>

      {/* Visitor Invite + QR Pass Generator Modal */}
      <Modal visible={visitorModalOpen} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Invite Visitor (QR Guest Pass)</Text>
            <PillInput
              label="Visitor Name *"
              value={visitorName}
              onChangeText={setVisitorName}
              placeholder="e.g., Rakesh Malhotra"
            />
            <PillInput
              label="Visitor Phone *"
              value={visitorPhone}
              onChangeText={setVisitorPhone}
              keyboardType="phone-pad"
              placeholder="+91 98200 12345"
            />
            <PillInput
              label="Visitor Business"
              value={visitorBusiness}
              onChangeText={setVisitorBusiness}
              placeholder="Malhotra Precision Tools"
            />

            {generatedPass && (
              <View style={styles.qrBox}>
                <QRCode value={generatedPass.qrToken} size={120} />
                <Text style={styles.ticketText}>{generatedPass.qrToken}</Text>
                <Text style={styles.loc}>{generatedPass.inviteUrl}</Text>
              </View>
            )}

            <View style={styles.actionsRow}>
              <SecondaryButton
                label="Close"
                onPress={() => {
                  setVisitorModalOpen(false);
                  setSelectedEvent(null);
                }}
                style={{ flex: 1 }}
              />
              <ObsidianButton
                label="Generate QR Pass"
                onPress={handleGenerateVisitorPass}
                style={{ flex: 2 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Attendance & QR Check-In Scanner Modal */}
      <Modal visible={checkInModalOpen} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Venue QR Check-In Desk</Text>
            <Text style={styles.desc}>
              Scan or enter a Visitor QR Token (e.g. NX-VIS-...) or check yourself in directly.
            </Text>
            <View style={{ marginTop: 12 }}>
              <PillInput
                label="QR Token (optional for self check-in)"
                placeholder="NX-VIS-XXXX"
                value={qrInput}
                onChangeText={setQrInput}
                autoCapitalize="characters"
              />
            </View>
            <View style={styles.actionsRow}>
              <SecondaryButton
                label="Cancel"
                onPress={() => {
                  setCheckInModalOpen(false);
                  setSelectedEvent(null);
                }}
                style={{ flex: 1 }}
              />
              <ObsidianButton
                label={qrInput.trim() ? 'Check-In Visitor QR' : 'Self Check-In'}
                onPress={() =>
                  selectedEvent && handleCheckIn(selectedEvent.id, qrInput)
                }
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
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  pill: {
    backgroundColor: COLORS.secondarySurface,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  pillActive: { backgroundColor: COLORS.primary },
  pillText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  pillTextActive: { color: COLORS.white },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateText: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary },
  title: { fontSize: 16, fontWeight: '800', color: COLORS.primary, marginTop: 8 },
  loc: { fontSize: 12, color: COLORS.textSecondary, marginTop: 3 },
  desc: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 19 },
  commTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  actionsRow: { flexDirection: 'row', gap: 7, marginTop: 12 },
  actionPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 9,
    paddingHorizontal: 6,
    borderRadius: RADII.pill,
    minWidth: 0,
  },
  actionPillPrimary: {
    backgroundColor: COLORS.primary,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.28,
    shadowRadius: 6,
    elevation: 4,
  },
  actionPillSecondary: {
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: `${COLORS.primary}30`,
  },
  actionPillDone: {
    backgroundColor: COLORS.accentSoft,
    borderColor: `${COLORS.accentDark}30`,
  },
  actionPillTextPrimary: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.white,
    flexShrink: 1,
  },
  actionPillTextSecondary: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
    flexShrink: 1,
  },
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
    marginBottom: 6,
  },
  qrBox: {
    backgroundColor: COLORS.card,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    alignItems: 'center',
    marginVertical: 12,
    gap: 8,
  },
  ticketText: { fontSize: 14, fontWeight: '800', color: COLORS.primary },
});
