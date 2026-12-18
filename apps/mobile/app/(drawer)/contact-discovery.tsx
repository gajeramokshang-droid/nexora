import React, { useCallback, useEffect, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { CommunityDTO, MemberPublicDTO } from '@nexora/shared';
import { apiRequest } from '../../src/services/api';
import { COLORS, RADII, SPACING } from '../../src/theme/tokens';
import {
  AppHeader,
  Badge,
  Card,
  StateView,
  VisibilityGatedContact,
} from '../../src/components/UI';

export default function ContactDiscoveryScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [communityId, setCommunityId] = useState('ALL');
  const [communities, setCommunities] = useState<CommunityDTO[]>([]);
  const [members, setMembers] = useState<MemberPublicDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadContacts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams();
      if (query.trim()) qs.set('q', query.trim());
      if (communityId !== 'ALL') qs.set('communityId', communityId);

      const [comms, list] = await Promise.all([
        apiRequest<CommunityDTO[]>('/communities'),
        apiRequest<MemberPublicDTO[]>(`/members/contacts/discover?${qs.toString()}`),
      ]);
      setCommunities(comms);
      setMembers(list);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [query, communityId]);

  useEffect(() => {
    loadContacts();
  }, [loadContacts]);

  return (
    <SafeAreaView style={styles.safe}>
      <AppHeader title="Contact Discovery" showBack />
      <View style={styles.topControls}>
        <View style={styles.searchPill}>
          <Ionicons name="search-outline" size={16} color={COLORS.textSecondary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search verified contacts across all 8 communities..."
            placeholderTextColor={COLORS.textPlaceholder}
            style={styles.searchInput}
          />
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.commRow}
        >
          <Pressable
            onPress={() => setCommunityId('ALL')}
            style={[styles.pill, communityId === 'ALL' && styles.pillActive]}
          >
            <Text
              style={[
                styles.pillText,
                communityId === 'ALL' && styles.pillTextActive,
              ]}
            >
              All 8
            </Text>
          </Pressable>
          {communities.map((c) => (
            <Pressable
              key={c.id}
              onPress={() => setCommunityId(c.id)}
              style={[styles.pill, communityId === c.id && styles.pillActive]}
            >
              <Text
                style={[
                  styles.pillText,
                  communityId === c.id && styles.pillTextActive,
                ]}
              >
                {c.name}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <StateView
          loading={loading}
          error={error}
          onRetry={loadContacts}
          empty={members.length === 0}
          emptyTitle="No matching contacts"
        >
          <View style={{ gap: 10 }}>
            {members.map((m) => (
              <Card
                key={m.id}
                onPress={() => router.push(`/linked/member/${m.id}` as never)}
              >
                <View style={styles.rowTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.name}>{m.fullName}</Text>
                    <Text style={styles.biz}>
                      {m.businessName} • {m.category}
                    </Text>
                    <Text style={styles.meta}>
                      {m.communityName} • {m.chapterName} ({m.city})
                    </Text>
                  </View>
                  <Badge label={m.communityName} tone="obsidian" />
                </View>

                <VisibilityGatedContact
                  phone={m.phone}
                  email={m.email}
                  isPhoneVisible={m.isContactPhoneVisible}
                  isEmailVisible={m.isContactEmailVisible}
                />
              </Card>
            ))}
          </View>
        </StateView>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  topControls: {
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  searchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.secondarySurface,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 8,
  },
  searchInput: { flex: 1, fontSize: 13, color: COLORS.primary },
  commRow: { gap: 8, marginTop: 10 },
  pill: {
    backgroundColor: COLORS.secondarySurface,
    borderRadius: RADII.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  pillActive: { backgroundColor: COLORS.primary },
  pillText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  pillTextActive: { color: COLORS.white },
  scroll: { padding: SPACING.md, paddingBottom: 40 },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  name: { fontSize: 15, fontWeight: '800', color: COLORS.primary },
  biz: { fontSize: 13, fontWeight: '600', color: COLORS.primary, marginTop: 2 },
  meta: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
});
