import React, { useCallback, useEffect, useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { apiRequest } from '../../src/services/api';
import { COLORS, SPACING } from '../../src/theme/tokens';
import { AppHeader, Badge, Card, StateView } from '../../src/components/UI';

interface ExperienceDTO {
  id: string;
  headline: string;
  story: string;
  dealValue: string | null;
  partnerCommunity: string;
  rating: number;
  memberName: string;
  businessName: string;
  homeCommunity: string;
}

export default function MemberExperienceScreen() {
  const [items, setItems] = useState<ExperienceDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest<ExperienceDTO[]>('/member-experiences');
      setItems(data);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <SafeAreaView style={styles.safe}>
      <AppHeader title="Member Experience" showBack />
      <ScrollView contentContainerStyle={styles.scroll}>
        <StateView
          loading={loading}
          error={error}
          onRetry={loadData}
          empty={items.length === 0}
        >
          <View style={{ gap: 12 }}>
            {items.map((x) => (
              <Card key={x.id}>
                <View style={styles.topRow}>
                  <Badge
                    label={`${x.homeCommunity} × ${x.partnerCommunity}`}
                    tone="mint"
                  />
                  {x.dealValue && (
                    <Badge label={`Deal ${x.dealValue}`} tone="obsidian" />
                  )}
                </View>
                <Text style={styles.headline}>{x.headline}</Text>
                <Text style={styles.story}>{x.story}</Text>
                <Text style={styles.author}>
                  — {x.memberName}, {x.businessName} ({'★'.repeat(x.rating)})
                </Text>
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
  scroll: { padding: SPACING.md, paddingBottom: 40 },
  topRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  headline: { fontSize: 16, fontWeight: '800', color: COLORS.primary },
  story: { fontSize: 13, color: COLORS.textSecondary, marginTop: 6, lineHeight: 20 },
  author: { fontSize: 12, fontWeight: '700', color: COLORS.primary, marginTop: 10 },
});
