import React, { useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { EIGHT_COMMUNITIES } from '@nexora/shared';
import { COLORS, RADII, SPACING } from '../../src/theme/tokens';
import { AppHeader } from '../../src/components/UI';

/* ─── Hub spoke data ──────────────────────────────────────── */
type IoniconName = keyof typeof Ionicons.glyphMap;

const SPOKES: { label: string; icon: IoniconName; angle: number }[] = [
  { label: 'Community\nNetworking',      icon: 'people-outline',           angle: -90  },
  { label: 'Ideas &\nInnovation',        icon: 'bulb-outline',             angle: -30  },
  { label: 'Social\nCollaboration',      icon: 'chatbubbles-outline',      angle:  30  },
  { label: 'Rewards &\nIncentives',      icon: 'ribbon-outline',           angle:  90  },
  { label: 'Global\nOpportunities',      icon: 'globe-outline',            angle: 150  },
  { label: 'Power Teams',               icon: 'trending-up-outline',      angle: 210  },
  { label: 'Gaming &\nEntertainment',    icon: 'game-controller-outline',  angle: 270  },
  { label: 'Business\nPartnerships',     icon: 'handshake-outline',        angle: 330  },
];

/* ─── Hub Wheel ───────────────────────────────────────────── */
const HUB_RADIUS   = 108; // distance from center to spoke center
const SPOKE_SIZE   = 68;
const CENTER_SIZE  = 72;
const WHEEL_SIZE   = (HUB_RADIUS + SPOKE_SIZE / 2) * 2 + 16;

function EcosystemWheel() {
  return (
    <View style={[wheelStyles.container, { width: WHEEL_SIZE, height: WHEEL_SIZE }]}>
      {/* Glow rings */}
      <View style={wheelStyles.glowOuter} />
      <View style={wheelStyles.glowInner} />

      {/* Spoke nodes */}
      {SPOKES.map((spoke, i) => {
        const rad   = (spoke.angle * Math.PI) / 180;
        const cx    = WHEEL_SIZE / 2 + HUB_RADIUS * Math.cos(rad) - SPOKE_SIZE / 2;
        const cy    = WHEEL_SIZE / 2 + HUB_RADIUS * Math.sin(rad) - SPOKE_SIZE / 2;
        return (
          <View
            key={i}
            style={[
              wheelStyles.spokeNode,
              { left: cx, top: cy, width: SPOKE_SIZE, height: SPOKE_SIZE },
            ]}
          >
            <View style={wheelStyles.spokeIconWrap}>
              <Ionicons name={spoke.icon} size={20} color={COLORS.primary} />
            </View>
            <Text style={wheelStyles.spokeLabel}>{spoke.label}</Text>
          </View>
        );
      })}

      {/* Center hub */}
      <View
        style={[
          wheelStyles.centerHub,
          {
            left:  WHEEL_SIZE / 2 - CENTER_SIZE / 2,
            top:   WHEEL_SIZE / 2 - CENTER_SIZE / 2,
            width: CENTER_SIZE,
            height: CENTER_SIZE,
          },
        ]}
      >
        <Text style={wheelStyles.centerN}>N</Text>
        <Text style={wheelStyles.centerLabel}>NEXORA</Text>
      </View>
    </View>
  );
}

/* ─── Community card ──────────────────────────────────────── */
function CommunityCard({
  name, shortName, tagline, cadence, exclusivity, accentColor, annualFeeInr,
}: {
  name: string; shortName: string; tagline: string; cadence: string;
  exclusivity: string; accentColor: string; annualFeeInr: number;
}) {
  const [expanded, setExpanded] = useState(false);
  return (
    <Pressable
      onPress={() => setExpanded((p) => !p)}
      style={[styles.commCard, { borderLeftColor: accentColor }]}
    >
      <View style={styles.commCardHeader}>
        <View style={[styles.commBadge, { backgroundColor: accentColor + '1A' }]}>
          <Text style={[styles.commBadgeText, { color: accentColor }]}>{shortName}</Text>
        </View>
        <View style={styles.commCardMeta}>
          <Text style={styles.commName} numberOfLines={1}>{name}</Text>
          <Text style={styles.commTagline} numberOfLines={expanded ? 10 : 1}>{tagline}</Text>
        </View>
        <Ionicons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={16}
          color={COLORS.textPlaceholder}
        />
      </View>

      {expanded && (
        <View style={styles.commDetail}>
          <View style={styles.commDetailRow}>
            <Ionicons name="time-outline" size={13} color={COLORS.textSecondary} />
            <Text style={styles.commDetailText}>{cadence}</Text>
          </View>
          <View style={styles.commDetailRow}>
            <Ionicons name="shield-checkmark-outline" size={13} color={COLORS.textSecondary} />
            <Text style={styles.commDetailText}>{exclusivity}</Text>
          </View>
          <View style={styles.commDetailRow}>
            <Ionicons name="pricetag-outline" size={13} color={COLORS.textSecondary} />
            <Text style={styles.commDetailText}>
              ₹{annualFeeInr.toLocaleString('en-IN')} / year
            </Text>
          </View>
        </View>
      )}
    </Pressable>
  );
}

/* ─── Main Screen ─────────────────────────────────────────── */
export default function AboutScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <AppHeader title="About NEXORA" showBack />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Hero card ─────────────────────────────── */}
        <View style={styles.heroCard}>
          {/* Brand name */}
          <Text style={styles.heroNexora}>NEX<Text style={styles.heroO}>O</Text>RA</Text>

          {/* Ecosystem pill */}
          <View style={styles.ecosystemPill}>
            <View style={styles.ecosystemPillDot} />
            <Text style={styles.ecosystemPillText}>8-COMMUNITY ECOSYSTEM</Text>
            <View style={styles.ecosystemPillDot} />
          </View>

          {/* Tagline */}
          <Text style={styles.heroTagline}>
            Independent Identity +{'\n'}
            <Text style={styles.heroTaglineBold}>Open Cross-Community Bridge</Text>
          </Text>

          {/* Ecosystem wheel */}
          <View style={styles.wheelWrap}>
            <EcosystemWheel />
          </View>
        </View>

        {/* ── Mission card ──────────────────────────── */}
        <View style={styles.mvCard}>
          <View style={[styles.mvIconWrap, { backgroundColor: COLORS.primarySoft }]}>
            <Ionicons name="rocket-outline" size={26} color={COLORS.primary} />
          </View>
          <View style={styles.mvDivider} />
          <View style={styles.mvContent}>
            <Text style={styles.mvTitle}>Mission</Text>
            <Text style={styles.mvBody}>
              Multiply verified B2B deal flow by turning siloed chapter trust
              into an{' '}
              <Text style={styles.mvHighlight}>8x cross-community bridge.</Text>
            </Text>
          </View>
        </View>

        {/* ── Vision card ───────────────────────────── */}
        <View style={styles.mvCard}>
          <View style={[styles.mvIconWrap, { backgroundColor: COLORS.primarySoft }]}>
            <Ionicons name="eye-outline" size={26} color={COLORS.primary} />
          </View>
          <View style={styles.mvDivider} />
          <View style={styles.mvContent}>
            <Text style={styles.mvTitle}>Vision</Text>
            <Text style={styles.mvBody}>
              Every founder retains their Home Chapter cadence, seat
              exclusivity, and badges while unlocking vetted suppliers, Power
              Teams, and TYFCB opportunities across all 8 networks.
            </Text>
          </View>
        </View>

        {/* ── Communities header ────────────────────── */}
        <View style={styles.commHeader}>
          <View style={styles.commHeaderLine} />
          <View style={styles.commHeaderCenter}>
            <Ionicons name="sparkles" size={16} color={COLORS.primary} />
            <Text style={styles.commHeaderTitle}>The 8 Participating Communities</Text>
            <Ionicons name="sparkles" size={16} color={COLORS.primary} />
          </View>
          <View style={styles.commHeaderLine} />
          <Text style={styles.commHeaderSub}>Stronger Together. Greater Opportunities.</Text>
          <View style={[styles.commHeaderUnderline]} />
        </View>

        {/* ── Community cards ───────────────────────── */}
        <View style={styles.commList}>
          {EIGHT_COMMUNITIES.map((c) => (
            <CommunityCard key={c.slug} {...c} />
          ))}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

/* ─── Wheel styles ────────────────────────────────────────── */
const wheelStyles = StyleSheet.create({
  container: {
    position: 'relative',
    alignSelf: 'center',
  },
  glowOuter: {
    position: 'absolute',
    left:   '50%',
    top:    '50%',
    width:  (HUB_RADIUS + 10) * 2,
    height: (HUB_RADIUS + 10) * 2,
    marginLeft:  -(HUB_RADIUS + 10),
    marginTop:   -(HUB_RADIUS + 10),
    borderRadius: HUB_RADIUS + 10,
    backgroundColor: '#7C4DFF14',
    borderWidth: 1,
    borderColor: '#7C4DFF22',
  },
  glowInner: {
    position: 'absolute',
    left:   '50%',
    top:    '50%',
    width:  (HUB_RADIUS - 20) * 2,
    height: (HUB_RADIUS - 20) * 2,
    marginLeft:  -(HUB_RADIUS - 20),
    marginTop:   -(HUB_RADIUS - 20),
    borderRadius: HUB_RADIUS - 20,
    backgroundColor: '#7C4DFF0A',
    borderWidth: 1,
    borderColor: '#7C4DFF18',
    borderStyle: 'dashed',
  },
  spokeNode: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.white,
    borderRadius: SPOKE_SIZE / 2,
    shadowColor: '#7C4DFF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
    paddingHorizontal: 4,
    paddingVertical: 6,
    gap: 3,
    borderWidth: 1,
    borderColor: '#EDE7FF',
  },
  spokeIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spokeLabel: {
    fontSize: 7.5,
    fontWeight: '600',
    color: COLORS.textPrimary,
    textAlign: 'center',
    lineHeight: 10,
  },
  centerHub: {
    position: 'absolute',
    borderRadius: CENTER_SIZE / 2,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  centerN: {
    fontSize: 26,
    fontWeight: '900',
    color: COLORS.white,
    lineHeight: 30,
  },
  centerLabel: {
    fontSize: 6.5,
    fontWeight: '800',
    color: 'rgba(255,255,255,0.8)',
    letterSpacing: 1,
  },
});

/* ─── Screen styles ───────────────────────────────────────── */
const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scroll: {
    padding: SPACING.md,
    paddingTop: SPACING.sm,
  },

  /* Hero */
  heroCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    marginBottom: 14,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 3,
    overflow: 'hidden',
  },
  heroNexora: {
    fontSize: 34,
    fontWeight: '900',
    color: COLORS.primary,
    letterSpacing: 2,
    marginBottom: 8,
  },
  heroO: {
    color: COLORS.primaryDark,
  },
  ecosystemPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primarySoft,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    paddingVertical: 5,
    gap: 6,
    marginBottom: 10,
  },
  ecosystemPillDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: COLORS.primary,
  },
  ecosystemPillText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: 1.2,
  },
  heroTagline: {
    fontSize: 15,
    fontWeight: '500',
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 8,
  },
  heroTaglineBold: {
    fontWeight: '800',
    color: COLORS.primary,
  },
  wheelWrap: {
    marginTop: 8,
    marginBottom: -4,
  },

  /* Mission / Vision */
  mvCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: RADII.lg,
    padding: SPACING.md,
    marginBottom: 12,
    alignItems: 'center',
    gap: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  mvIconWrap: {
    width: 52,
    height: 52,
    borderRadius: RADII.md,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  mvDivider: {
    width: 2,
    height: 44,
    backgroundColor: COLORS.primary,
    borderRadius: 2,
    opacity: 0.6,
  },
  mvContent: {
    flex: 1,
  },
  mvTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.primary,
    marginBottom: 4,
  },
  mvBody: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  mvHighlight: {
    color: COLORS.primary,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },

  /* Communities header */
  commHeader: {
    alignItems: 'center',
    backgroundColor: COLORS.primarySoft,
    borderRadius: RADII.lg,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    marginBottom: 14,
  },
  commHeaderLine: {
    // decorative — handled inline
  },
  commHeaderCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  commHeaderTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.primary,
    textAlign: 'center',
  },
  commHeaderSub: {
    fontSize: 12,
    color: COLORS.navyMid,
    marginTop: 4,
    fontWeight: '500',
    textAlign: 'center',
  },
  commHeaderUnderline: {
    width: 40,
    height: 3,
    backgroundColor: COLORS.primary,
    borderRadius: 2,
    marginTop: 8,
  },

  /* Community cards */
  commList: {
    gap: 10,
  },
  commCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.md,
    padding: SPACING.md,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  commCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  commBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADII.sm,
    flexShrink: 0,
  },
  commBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  commCardMeta: {
    flex: 1,
  },
  commName: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  commTagline: {
    fontSize: 11.5,
    color: COLORS.textSecondary,
    lineHeight: 16,
  },
  commDetail: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: 6,
  },
  commDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  commDetailText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 17,
  },
});
