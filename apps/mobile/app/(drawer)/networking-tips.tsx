import React, { useCallback, useEffect, useState } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { apiRequest } from '../../src/services/api';
import { COLORS, SPACING } from '../../src/theme/tokens';
import { AppHeader, Badge, Card, StateView } from '../../src/components/UI';

interface TipDTO {
  id: string;
  title: string;
  category: string;
  durationSec: number | null;
  summary: string;
  steps: string[];
}

export default function NetworkingTipsScreen() {
  const [tips, setTips] = useState<TipDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTips = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest<TipDTO[]>('/networking-tips');
      setTips(data);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTips();
  }, [loadTips]);

  return (
    <SafeAreaView style={styles.safe}>
      <AppHeader title="Networking Tips" showBack />
      <ScrollView contentContainerStyle={styles.scroll}>
        <StateView
          loading={loading}
          error={error}
          onRetry={loadTips}
          empty={tips.length === 0}
          emptyTitle="No pitch guides yet"
        >
          <View style={{ gap: 12 }}>
            {tips.map((tip) => (
              <Card key={tip.id}>
                <View style={styles.topRow}>
                  <Badge label={tip.category} tone="obsidian" />
                  {tip.durationSec && (
                    <Badge label={`${tip.durationSec}s Guide`} tone="mint" />
                  )}
                </View>
                <Text style={styles.title}>{tip.title}</Text>
                <Text style={styles.summary}>{tip.summary}</Text>
                <View style={styles.steps}>
                  {tip.steps.map((s, idx) => (
                    <Text key={idx} style={styles.step}>
                      {idx + 1}. {s}
                    </Text>
                  ))}
                </View>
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
  topRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  title: { fontSize: 16, fontWeight: '800', color: COLORS.primary },
  summary: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4, lineHeight: 19 },
  steps: { marginTop: 10, gap: 6 },
  step: { fontSize: 13, color: COLORS.primary, lineHeight: 19 },
});
