import React, { useCallback, useEffect, useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ChapterDTO, CommunityDTO, MemberPublicDTO } from '@nexora/shared';
import { apiRequest } from '../../../src/services/api';
import { COLORS, SPACING } from '../../../src/theme/tokens';
import { AppHeader, Badge, Card, StateView } from '../../../src/components/UI';

interface CommunityDetailResponse extends CommunityDTO {
  chapters: ChapterDTO[];
}

export default function CommunityDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();

  const [community, setCommunity] = useState<CommunityDetailResponse | null>(null);
  const [members, setMembers] = useState<MemberPublicDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    try {
      const [comm, mems] = await Promise.all([
        apiRequest<CommunityDetailResponse>(`/communities/${slug}`),
        apiRequest<MemberPublicDTO[]>(`/members?communityId=${slug}`),
      ]);
      setCommunity(comm);
      setMembers(mems);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <SafeAreaView style={styles.safe}>
      <AppHeader title={community?.name || 'Community Details'} showBack />
      <ScrollView contentContainerStyle={styles.scroll}>
        <StateView loading={loading} error={error} onRetry={load}>
          {community && (
            <>
              <Card style={{ marginBottom: 14 }}>
                <Badge label="INDEPENDENT COMMUNITY" tone="obsidian" />
                <Text style={styles.title}>{community.name}</Text>
                <Text style={styles.desc}>{community.description}</Text>
                <View style={styles.rulesRow}>
                  <Badge
                    label={`Cadence: ${community.rulesJson?.cadence || 'Weekly'}`}
                    tone="mint"
                  />
                  <Badge
                    label={`Exclusivity: ${community.rulesJson?.exclusivity || 'Single-seat'}`}
                    tone="cream"
                  />
                </View>
              </Card>

              <Text style={styles.sectionTitle}>Chapters</Text>
              <View style={{ gap: 10, marginBottom: 16 }}>
                {community.chapters.map((ch) => (
                  <Card key={ch.id}>
                    <Text style={styles.itemTitle}>{ch.name}</Text>
                    <Text style={styles.meta}>
                      {ch.city} • {ch.meetingDay} • {ch.memberCount} members
                    </Text>
                  </Card>
                ))}
              </View>

              <Text style={styles.sectionTitle}>Member Roster</Text>
              <View style={{ gap: 10 }}>
                {members.map((m) => (
                  <Card
                    key={m.id}
                    onPress={() => router.push(`/linked/member/${m.id}` as never)}
                  >
                    <Text style={styles.itemTitle}>{m.fullName}</Text>
                    <Text style={styles.meta}>
                      {m.businessName} • {m.category} ({m.city})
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
  scroll: { padding: SPACING.md, paddingBottom: 40 },
  title: { fontSize: 22, fontWeight: '800', color: COLORS.primary, marginTop: 8 },
  desc: { fontSize: 13, color: COLORS.textSecondary, marginTop: 6, lineHeight: 19 },
  rulesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.primary,
    marginBottom: 8,
  },
  itemTitle: { fontSize: 15, fontWeight: '800', color: COLORS.primary },
  meta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
});
