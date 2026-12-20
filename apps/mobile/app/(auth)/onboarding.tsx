import React, { useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { EIGHT_COMMUNITIES } from '@nexora/shared';
import { COLORS, RADII, SPACING } from '../../src/theme/tokens';
import { ObsidianButton, SecondaryButton } from '../../src/components/UI';

type IoniconName = keyof typeof Ionicons.glyphMap;

const SLIDES: {
  tag: string;
  title: string;
  body: string;
  icon: IoniconName;
  color: string;
  bg: string;
}[] = [
  {
    tag: 'IDENTITY',
    title: 'Keep Your Home\nCommunity Intact',
    body: 'Belong to BNI, Business Positive, UBN, JBN, VBN, V2VBN, PBN or GSC with full local meeting cadence, seat exclusivity, and trust badges preserved.',
    icon: 'shield-checkmark-outline',
    color: COLORS.primary,
    bg: COLORS.primarySoft,
  },
  {
    tag: 'BRIDGE',
    title: 'Pass Referrals Across\nAll 8 Networks',
    body: 'Send verified warm leads inside or across communities. Track every stage from Pending to Converted and log closed TYFCB business in real time.',
    icon: 'swap-horizontal-outline',
    color: '#00C853',
    bg: '#E6FAF0',
  },
  {
    tag: 'PRIVACY',
    title: 'You Control Who Sees\nYour Contact Info',
    body: 'Set field-level visibility for phone and email — Home Chapter, Home Community, or All 8 Communities — with zero unauthorized exposure.',
    icon: 'lock-closed-outline',
    color: '#FF5252',
    bg: '#FFF0F0',
  },
];

export default function OnboardingScreen() {
  const [index, setIndex] = useState(0);
  const router = useRouter();
  const fade = useRef(new Animated.Value(1)).current;
  const slide = useRef(new Animated.Value(0)).current;

  const goTo = (next: number) => {
    Animated.parallel([
      Animated.timing(fade,  { toValue: 0, duration: 150, useNativeDriver: true }),
      Animated.timing(slide, { toValue: -20, duration: 150, useNativeDriver: true }),
    ]).start(() => {
      setIndex(next);
      slide.setValue(20);
      Animated.parallel([
        Animated.timing(fade,  { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.timing(slide, { toValue: 0, duration: 200, useNativeDriver: true }),
      ]).start();
    });
  };

  const s = SLIDES[index];
  const isLast = index === SLIDES.length - 1;

  return (
    <SafeAreaView style={styles.safe}>
      {/* Top bar */}
      <View style={styles.topBar}>
        <View style={styles.logoRow}>
          <View style={styles.logoBadge}>
            <Ionicons name="people" size={14} color={COLORS.white} />
          </View>
          <Text style={styles.logoText}>NEXORA</Text>
        </View>
        <Pressable
          style={styles.skipPill}
          onPress={() => router.replace('/(auth)/login')}
        >
          <Text style={styles.skipText}>Skip</Text>
        </Pressable>
      </View>

      {/* Slide */}
      <Animated.View
        style={[styles.slideWrap, { opacity: fade, transform: [{ translateY: slide }] }]}
      >
        {/* Icon card */}
        <View style={[styles.iconCard, { backgroundColor: s.bg }]}>
          <Ionicons name={s.icon} size={36} color={s.color} />
        </View>

        {/* Tag pill */}
        <View style={[styles.tagPill, { backgroundColor: s.bg }]}>
          <View style={[styles.tagDot, { backgroundColor: s.color }]} />
          <Text style={[styles.tagText, { color: s.color }]}>{s.tag}</Text>
        </View>

        <Text style={styles.title}>{s.title}</Text>
        <Text style={styles.body}>{s.body}</Text>

        {/* Community chips */}
        <View style={styles.chipsRow}>
          {EIGHT_COMMUNITIES.map((c) => (
            <View key={c.slug} style={styles.chip}>
              <Text style={styles.chipText}>{c.shortName}</Text>
            </View>
          ))}
        </View>
      </Animated.View>

      {/* Bottom */}
      <View style={styles.bottom}>
        {/* Dots */}
        <View style={styles.dots}>
          {SLIDES.map((sl, i) => (
            <Pressable key={i} onPress={() => goTo(i)} hitSlop={8}>
              <View
                style={[
                  styles.dot,
                  i === index
                    ? [styles.dotActive, { backgroundColor: sl.color }]
                    : styles.dotIdle,
                ]}
              />
            </Pressable>
          ))}
        </View>

        {/* CTA */}
        <ObsidianButton
          label={isLast ? 'Get Started' : 'Continue'}
          icon={isLast ? 'rocket-outline' : 'arrow-forward'}
          onPress={() => (isLast ? router.push('/(auth)/register') : goTo(index + 1))}
          variant={index === 1 ? 'green' : index === 2 ? 'coral' : 'primary'}
        />
        <SecondaryButton
          label="Already have an account? Sign In"
          onPress={() => router.push('/(auth)/login')}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },

  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoBadge: {
    width: 28, height: 28, borderRadius: 9,
    backgroundColor: COLORS.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  logoText: {
    fontSize: 16, fontWeight: '900',
    letterSpacing: 2.2, color: COLORS.navyDeep,
  },
  skipPill: {
    paddingHorizontal: 14, paddingVertical: 7,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.background,
    borderWidth: 1, borderColor: COLORS.border,
  },
  skipText: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },

  /* Slide */
  slideWrap: {
    flex: 1,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.xl + 8,
    gap: 16,
  },
  iconCard: {
    width: 80, height: 80, borderRadius: 24,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 4,
  },
  tagPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    alignSelf: 'flex-start',
    paddingHorizontal: 12, paddingVertical: 5,
    borderRadius: RADII.pill,
  },
  tagDot: { width: 6, height: 6, borderRadius: 3 },
  tagText: { fontSize: 11, fontWeight: '800', letterSpacing: 1.0 },
  title: {
    fontSize: 30, fontWeight: '900',
    color: COLORS.textPrimary, lineHeight: 36,
    letterSpacing: -0.4,
  },
  body: {
    fontSize: 15, color: COLORS.textSecondary,
    lineHeight: 23,
  },
  chipsRow: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 4,
  },
  chip: {
    backgroundColor: COLORS.background,
    paddingHorizontal: 11, paddingVertical: 5,
    borderRadius: RADII.pill,
    borderWidth: 1, borderColor: COLORS.border,
  },
  chipText: { fontSize: 11, fontWeight: '600', color: COLORS.textSecondary },

  /* Bottom */
  bottom: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.xl,
    gap: 12,
  },
  dots: {
    flexDirection: 'row', justifyContent: 'center',
    gap: 8, marginBottom: 4,
  },
  dot: { height: 7, borderRadius: RADII.pill },
  dotActive: { width: 24 },
  dotIdle: { width: 7, backgroundColor: COLORS.border },
});
