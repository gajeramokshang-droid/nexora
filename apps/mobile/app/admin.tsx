import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '../src/context/AuthContext';
import { apiRequest } from '../src/services/api';
import { COLORS, RADII, SPACING } from '../src/theme/tokens';

interface EventItem {
  id: string;
  title: string;
  description?: string | null;
  location: string;
  startAt: string;
  endAt: string;
  isJointEvent?: boolean;
}

export default function AdminScreen() {
  const router = useRouter();
  const { user, refreshUser } = useAuth();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [startAt, setStartAt] = useState('2026-12-25T10:00:00Z');
  const [endAt, setEndAt] = useState('2026-12-25T12:00:00Z');
  const [isJointEvent, setIsJointEvent] = useState(false);

  const isAdmin =
    user?.role === 'ADMIN' ||
    user?.role === 'SUPER_ADMIN' ||
    user?.role === 'COMMUNITY_ADMIN';

  const loadEvents = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest<{ events?: EventItem[] } | EventItem[]>('/events');
      const list = Array.isArray(data) ? data : data.events ?? [];
      setEvents(list);
    } catch {
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
    loadEvents();
  }, [loadEvents, refreshUser]);

  const handleCreateEvent = async () => {
    if (!title.trim() || !location.trim()) {
      Alert.alert('Missing fields', 'Please enter an event title and location.');
      return;
    }
    setSubmitting(true);
    try {
      await apiRequest('/events', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || undefined,
          location: location.trim(),
          startAt: startAt.trim(),
          endAt: endAt.trim(),
          isJointEvent,
          participatingCommunityIds: [],
        }),
      });
      setTitle('');
      setLocation('');
      setDescription('');
      Alert.alert('Success', 'Event created.');
      loadEvents();
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Could not create event.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)/home'))}
          style={styles.backBtn}
        >
          <Ionicons name="arrow-back" size={20} color={COLORS.text} />
        </Pressable>
        <Text style={styles.headerTitle}>Admin Console</Text>
        <View style={styles.roleBadge}>
          <Text style={styles.roleBadgeText}>{user?.role ?? 'MEMBER'}</Text>
        </View>
      </View>

      {!isAdmin ? (
        <View style={styles.lockedWrap}>
          <Ionicons name="shield-outline" size={44} color={COLORS.primary} />
          <Text style={styles.lockedTitle}>Admin Access Required</Text>
          <Text style={styles.lockedSub}>
            Only admin accounts can create or edit events and community settings.
          </Text>
          <Pressable style={styles.primaryBtn} onPress={() => router.replace('/(tabs)/home')}>
            <Text style={styles.primaryBtnText}>Back to Home</Text>
          </Pressable>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Create Event</Text>

            <Text style={styles.label}>Title</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Cross-Community Mixer"
              value={title}
              onChangeText={setTitle}
            />

            <Text style={styles.label}>Location</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Grand Ballroom / Zoom"
              value={location}
              onChangeText={setLocation}
            />

            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Event details..."
              value={description}
              onChangeText={setDescription}
              multiline
            />

            <Text style={styles.label}>Start (ISO)</Text>
            <TextInput style={styles.input} value={startAt} onChangeText={setStartAt} />

            <Text style={styles.label}>End (ISO)</Text>
            <TextInput style={styles.input} value={endAt} onChangeText={setEndAt} />

            <View style={styles.switchRow}>
              <Text style={styles.label}>Joint Community Event</Text>
              <Switch value={isJointEvent} onValueChange={setIsJointEvent} />
            </View>

            <Pressable
              style={[styles.primaryBtn, submitting && { opacity: 0.6 }]}
              onPress={handleCreateEvent}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.primaryBtnText}>Publish Event</Text>
              )}
            </Pressable>
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Existing Events ({events.length})</Text>
            {loading ? (
              <ActivityIndicator color={COLORS.primary} />
            ) : events.length === 0 ? (
              <Text style={styles.emptyText}>No events found.</Text>
            ) : (
              events.map((ev) => (
                <View key={ev.id} style={styles.eventRow}>
                  <Text style={styles.eventTitle}>{ev.title}</Text>
                  <Text style={styles.eventMeta}>
                    {ev.location} • {new Date(ev.startAt).toLocaleDateString()}
                  </Text>
                </View>
              ))
            )}
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) + 10 : 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.white,
    gap: 10,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
  },
  headerTitle: { flex: 1, fontSize: 18, fontWeight: '700', color: COLORS.text },
  roleBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: COLORS.primary + '18',
  },
  roleBadgeText: { fontSize: 11, fontWeight: '700', color: COLORS.primary },
  content: { padding: SPACING.md, gap: 16 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text, marginBottom: 4 },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADII.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.text,
    backgroundColor: COLORS.background,
  },
  textArea: { minHeight: 72, textAlignVertical: 'top' },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 4,
  },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADII.md,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  primaryBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  eventRow: {
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  eventTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  eventMeta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  emptyText: { fontSize: 13, color: COLORS.textSecondary },
  lockedWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  lockedTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  lockedSub: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center' },
});
