import React, { useState } from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { EIGHT_COMMUNITIES } from '@nexora/shared';
import { COLORS, RADII, SPACING } from '../../src/theme/tokens';
import { Badge, Card, ObsidianButton, SecondaryButton } from '../../src/components/UI';

const SLIDES = [
  {
    eyebrow: '01 • INDEPENDENT IDENTITY',
    title: 'Keep Your Home Community & Chapter',
    body: 'Belong proudly to BNI, Business Positive, UBN, JBN, VBN, V2VBN, PBN, or GSC with local meeting cadence, exclusivity rules, and badges intact.',
    icon: 'shield-checkmark-outline' as const,
  },
  {
    eyebrow: '02 • CROSS-COMMUNITY BRIDGE',
    title: 'Pass Referrals Across All 8 Networks',
    body: 'Send verified warm leads inside or across communities, track every pipeline stage from Pending to Converted, and log closed TYFCB business.',
    icon: 'swap-horizontal-outline' as const,
  },
  {
    eyebrow: '03 • PRIVACY-FIRST DISCOVERY',
    title: 'You Control Who Sees Your Contact Info',
    body: 'Set field-level visibility for phone and email—Home Chapter only, Home Community, or All 8 Communities—with zero unauthorized exposure.',
    icon: 'lock-closed-outline' as const,
  },
];

export default function OnboardingScreen() {
  const [index, setIndex] = useState(0);
  const router = useRouter();
  const slide = SLIDES[index];

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.topRow}>
          <Text style={styles.brand}>NEXORA</Text>
          <Pressable onPress={() => router.replace('/(auth)/login')}>
            <Text style={styles.skip}>Skip</Text>
          </Pressable>
        </View>

        <Card style={styles.heroCard}>
          <View style={styles.iconWrap}>
            <Ionicons name={slide.icon} size={34} color={COLORS.white} />
          </View>
          <Badge label={slide.eyebrow} tone="mint" />
          <Text style={styles.title}>{slide.title}</Text>
          <Text style={styles.body}>{slide.body}</Text>

          <View style={styles.chipsWrap}>
            {EIGHT_COMMUNITIES.map((c) => (
              <View key={c.slug} style={styles.commChip}>
                <Text style={styles.commChipText}>{c.shortName}</Text>
              </View>
            ))}
          </View>
        </Card>

        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={[styles.dot, i === index && styles.dotActive]}
            />
          ))}
        </View>

        <View style={styles.actions}>
          {index < SLIDES.length - 1 ? (
            <ObsidianButton
              label="Continue"
              icon="arrow-forward"
              onPress={() => setIndex(index + 1)}
            />
          ) : (
            <ObsidianButton
              label="Create Account"
              onPress={() => router.push('/(auth)/register')}
            />
          )}
          <SecondaryButton
            label="I already have an account — Sign In"
            onPress={() => router.push('/(auth)/login')}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  container: {
    flex: 1,
    padding: SPACING.lg,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brand: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 3,
    color: COLORS.primary,
  },
  skip: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  heroCard: {
    padding: 24,
    gap: 14,
  },
  iconWrap: {
    width: 64,
    height: 64,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.primary,
    lineHeight: 30,
  },
  body: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 21,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 6,
  },
  commChip: {
    backgroundColor: COLORS.secondarySurface,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.pill,
  },
  commChipText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.border,
  },
  dotActive: {
    width: 24,
    backgroundColor: COLORS.primary,
  },
  actions: {
    gap: 10,
  },
});
