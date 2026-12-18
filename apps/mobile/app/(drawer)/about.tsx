import React from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { EIGHT_COMMUNITIES } from '@nexora/shared';
import { COLORS, SPACING } from '../../src/theme/tokens';
import { AppHeader, Badge, Card } from '../../src/components/UI';

export default function AboutScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <AppHeader title="About NEXORA" showBack />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Card style={styles.hero}>
          <Badge label="8-COMMUNITY ECOSYSTEM" tone="mint" />
          <Text style={styles.title}>
            Independent Identity + Open Cross-Community Bridge
          </Text>
          <Text style={styles.body}>
            NEXORA unites eight independent business networking communities on a
            single full-stack platform so members can seamlessly do business,
            pass referrals, share ideas, co-host joint events, and collaborate
            across communities without losing their home community identity.
          </Text>
        </Card>

        <Card style={{ marginTop: 14 }}>
          <Text style={styles.sectionTitle}>Mission & Vision</Text>
          <Text style={styles.body}>
            • Mission: Multiply verified B2B deal flow by turning siloed chapter
            trust into an 8x cross-community bridge.{'\n'}
            • Vision: Every founder retains their Home Chapter cadence, seat
            exclusivity, and badges while unlocking vetted suppliers, Power
            Teams, and TYFCB opportunities across all 8 networks.
          </Text>
        </Card>

        <Text style={[styles.sectionTitle, { marginTop: 18, marginBottom: 10 }]}>
          The 8 Participating Communities
        </Text>
        <View style={{ gap: 10 }}>
          {EIGHT_COMMUNITIES.map((c) => (
            <Card key={c.slug}>
              <View style={styles.row}>
                <Text style={styles.commName}>{c.name}</Text>
                <Badge label={c.cadence} tone="cream" />
              </View>
              <Text style={styles.body}>{c.tagline}</Text>
              <Text style={styles.meta}>Exclusivity: {c.exclusivity}</Text>
            </Card>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: SPACING.md, paddingBottom: 40 },
  hero: { gap: 10 },
  title: { fontSize: 20, fontWeight: '800', color: COLORS.primary },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.primary, marginBottom: 6 },
  body: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 20 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
    gap: 8,
  },
  commName: { fontSize: 15, fontWeight: '800', color: COLORS.primary, flex: 1 },
  meta: { fontSize: 11, color: COLORS.textSecondary, marginTop: 6, fontWeight: '600' },
});
