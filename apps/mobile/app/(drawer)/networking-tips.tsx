import React, { useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADII, SPACING } from '../../src/theme/tokens';
import { AppHeader } from '../../src/components/UI';

/* ─── Types ───────────────────────────────────────────────── */
type IoniconName = keyof typeof Ionicons.glyphMap;

interface Tip {
  id: number;
  title: string;
  category: string;
  categoryColor: string;
  icon: IoniconName;
  image: string;
  summary: string;
  detail: string;
}

/* ─── Data ────────────────────────────────────────────────── */
const TIPS: Tip[] = [
  {
    id: 1,
    title: 'Anchor First, Expand Second',
    category: 'Trust Building',
    categoryColor: '#7C4DFF',
    icon: 'shield-checkmark-outline',
    image: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=800&q=80',
    summary:
      'Build trust inside your home chapter first before sending cross-community requests.',
    detail:
      'Referrals convert fastest among peers who already know your reliability. Spend your first 90 days deepening chapter relationships — attend every weekly meeting, follow up on every introduction, and log your first referrals before expanding outward. Cross-community bridges are only as strong as the home-chapter foundation beneath them.',
  },
  {
    id: 2,
    title: 'Respect Rules and Opt-In Boundaries',
    category: 'Community Etiquette',
    categoryColor: '#E11D48',
    icon: 'lock-closed-outline',
    image: 'https://images.unsplash.com/photo-1556761175-4b46a572b786?w=800&q=80',
    summary:
      'Check each community\'s governance settings and privacy toggles before pitching.',
    detail:
      'Especially in single-seat groups, outreach must feel collaborative rather than competitive. Use NEXORA\'s visibility controls — Home Chapter, Home Community, All Communities — to signal openness. Always read a community\'s cadence and exclusivity rules before initiating any RFQ or introduction so your first touch creates goodwill, not friction.',
  },
  {
    id: 3,
    title: 'Deliver a Specific 30–60 Second Ask',
    category: 'Pitch Craft',
    categoryColor: '#FF9800',
    icon: 'mic-outline',
    image: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800&q=80',
    summary:
      'Keep pitches concrete: name the ideal client profile, target city or sector, and one qualifying question.',
    detail:
      'Generic service overviews waste time and produce vague referrals. Prepare two versions: a 30-second version for weekly roundtables and a 60-second version for 1-to-1 meetings or joint events. Include: (1) who you help, (2) the specific result you deliver, (3) one city or sector filter, and (4) a single qualifying question that makes the perfect referral obvious for the person listening.',
  },
  {
    id: 4,
    title: 'Make Every 1-to-1 Actionable',
    category: '1-to-1 Meetings',
    categoryColor: '#00C853',
    icon: 'people-outline',
    image: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&q=80',
    summary:
      'End meetings or calls with one concrete introduction, resource, or next step you can record.',
    detail:
      'Vague "let\'s stay in touch" endings kill momentum. Before closing any 1-to-1 — coffee, video, or office — agree on one of three things: a named introduction you will make within 48 hours, a resource or document you will send that day, or a specific follow-up meeting date. Log it in NEXORA\'s 1-to-1 tracker immediately so accountability is built into the system.',
  },
  {
    id: 5,
    title: 'Pass Context-Rich Referrals',
    category: 'Referral Quality',
    categoryColor: '#2196F3',
    icon: 'git-compare-outline',
    image: 'https://images.unsplash.com/photo-1600880292203-757bb62b4baf?w=800&q=80',
    summary:
      'Include urgency, scope, and why the recipient fits when submitting a referral.',
    detail:
      'A context-rich referral moves from Pending to Contacted within 24 hours; a bare-name referral often stalls for weeks. When creating a referral on NEXORA, fill every field: prospect name, contact, notes explaining the business problem, urgency level, and why this specific member is the right fit. Cross-community referrals especially need this context because the recipient has no prior relationship with the prospect.',
  },
  {
    id: 6,
    title: 'Close the Loop on Wins and TYFCB',
    category: 'Accountability',
    categoryColor: '#FFD700',
    icon: 'trophy-outline',
    image: 'https://images.unsplash.com/photo-1543269865-cbf427effbad?w=800&q=80',
    summary:
      'Update referral outcomes and log closed business accurately every time.',
    detail:
      'TYFCB (Thank You For Closed Business) is the currency of trust in every chapter. When a referral converts, update its status to CONVERTED and enter the deal value immediately. Consistent reporting does three things: it strengthens your credibility with the giver, it feeds the platform analytics that surface you as a top connector, and it creates a public record of your cross-community impact that mentors and power-team partners notice.',
  },
  {
    id: 7,
    title: 'Build Cross-Community Power Teams',
    category: 'Power Teams',
    categoryColor: '#9C27B0',
    icon: 'flash-outline',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80',
    summary:
      'Pair complementary specialties across groups to bid on larger projects together.',
    detail:
      'No single-seat exclusivity rule blocks cross-community Power Teams — you can combine architecture, interiors, contracting, legal, and logistics from five different communities into one unified pitch team. Use NEXORA\'s Power Teams feature to form the group, define each member\'s role by category, and co-bid on contracts that none of you could win individually. The result: larger deals, shared reputation, and referrals that flow naturally within the team.',
  },
  {
    id: 8,
    title: 'Write Focused RFQs',
    category: 'Marketplace',
    categoryColor: '#FF5722',
    icon: 'document-text-outline',
    image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80',
    summary:
      'Post clear specifications, timelines, and location constraints when sourcing across the 8 communities.',
    detail:
      'Vague requirements attract guesswork quotes. A strong RFQ on the NEXORA Marketplace includes: (1) a one-sentence scope statement, (2) delivery or project timeline, (3) city or region constraint, (4) budget range or basis for pricing, and (5) the category of professional you need. When vetted members can answer yes or no in under 30 seconds, response quality and turnaround time improve dramatically.',
  },
  {
    id: 9,
    title: 'Follow Up on Visitors Intentionally',
    category: 'Visitor Management',
    categoryColor: '#009688',
    icon: 'qr-code-outline',
    image: 'https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=800&q=80',
    detail:
      'Visitors who feel well-managed convert to members at a significantly higher rate. Use NEXORA\'s Visitor Pass feature to generate a QR token and send a personalised invite link before the event. At the door, scan the QR to log arrival. Within 24 hours after the event, send a note referencing one specific conversation you had — not a template — and include a direct link to your NEXORA profile so they can connect immediately.',
  },
  {
    id: 10,
    title: 'Lead with Proof in Feeds and Gallery',
    category: 'Content Strategy',
    categoryColor: '#607D8B',
    icon: 'images-outline',
    image: 'https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?w=800&q=80',
    detail:
      'Real work earns engagement faster than promotional copy. Post a project completion photo with the client\'s permission, a before-and-after, or a one-paragraph lesson from a deal that nearly fell through. Use community-specific hashtags so the right chapter members discover the post. Gallery albums from joint summits are especially powerful — tag the other communities involved and let the shared event create organic introductions across all 8 networks.',
  },
];

/* ─── Tip Card (collapsed view in list) ──────────────────── */
function TipCard({ tip, index, onPress }: { tip: Tip; index: number; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.9, transform: [{ scale: 0.985 }] }]}
    >
      {/* Banner image */}
      <View style={styles.cardImgWrap}>
        <Image source={{ uri: tip.image }} style={styles.cardImg} resizeMode="cover" />
        {/* Gradient scrim */}
        <View style={styles.cardScrim} />

        {/* Number badge */}
        <View style={[styles.numBadge, { backgroundColor: tip.categoryColor }]}>
          <Text style={styles.numBadgeText}>{String(index + 1).padStart(2, '0')}</Text>
        </View>

        {/* Category pill */}
        <View style={[styles.catPill, { backgroundColor: tip.categoryColor + 'DD' }]}>
          <Ionicons name={tip.icon} size={11} color="#fff" />
          <Text style={styles.catPillText}>{tip.category}</Text>
        </View>
      </View>

      {/* Content */}
      <View style={styles.cardBody}>
        <Text style={styles.cardTitle}>{tip.title}</Text>
        <Text style={styles.cardSummary} numberOfLines={2}>{tip.summary}</Text>

        <View style={styles.cardFooter}>
          <View style={styles.readMoreRow}>
            <Text style={[styles.readMoreText, { color: tip.categoryColor }]}>Read More</Text>
            <Ionicons name="arrow-forward" size={13} color={tip.categoryColor} />
          </View>
        </View>
      </View>
    </Pressable>
  );
}

/* ─── Detail Modal ───────────────────────────────────────── */
function TipDetailModal({ tip, index, onClose }: { tip: Tip | null; index: number; onClose: () => void }) {
  if (!tip) return null;

  return (
    <Modal
      visible={!!tip}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={modalStyles.backdrop}>
        <View style={modalStyles.sheet}>
          {/* Hero image */}
          <View style={modalStyles.heroWrap}>
            <Image source={{ uri: tip.image }} style={modalStyles.heroImg} resizeMode="cover" />
            <View style={modalStyles.heroScrim} />

            {/* Close */}
            <Pressable style={modalStyles.closeBtn} onPress={onClose}>
              <Ionicons name="close" size={18} color="#fff" />
            </Pressable>

            {/* Number + category */}
            <View style={modalStyles.heroBadgeRow}>
              <View style={[modalStyles.heroNum, { backgroundColor: tip.categoryColor }]}>
                <Text style={modalStyles.heroNumText}>{String(index + 1).padStart(2, '0')}</Text>
              </View>
              <View style={[modalStyles.heroCat, { backgroundColor: tip.categoryColor + 'CC' }]}>
                <Ionicons name={tip.icon} size={12} color="#fff" />
                <Text style={modalStyles.heroCatText}>{tip.category}</Text>
              </View>
            </View>

            {/* Title over image */}
            <Text style={modalStyles.heroTitle}>{tip.title}</Text>
          </View>

          {/* Body */}
          <ScrollView
            style={modalStyles.body}
            contentContainerStyle={modalStyles.bodyContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Summary highlight */}
            <View style={[modalStyles.summaryBox, { borderLeftColor: tip.categoryColor }]}>
              <Text style={modalStyles.summaryText}>{tip.summary}</Text>
            </View>

            {/* Detail */}
            <Text style={modalStyles.detailText}>{tip.detail}</Text>

            {/* Nexora tip footer */}
            <View style={[modalStyles.nexoraBox, { borderColor: tip.categoryColor + '33' }]}>
              <View style={[modalStyles.nexoraDot, { backgroundColor: tip.categoryColor }]} />
              <Text style={[modalStyles.nexoraLabel, { color: tip.categoryColor }]}>
                NEXORA TIP #{String(index + 1).padStart(2, '0')}
              </Text>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

/* ─── Main Screen ─────────────────────────────────────────── */
export default function NetworkingTipsScreen() {
  const [activeTip, setActiveTip]   = useState<Tip | null>(null);
  const [activeIdx, setActiveIdx]   = useState(0);

  const openTip = (tip: Tip, idx: number) => {
    setActiveTip(tip);
    setActiveIdx(idx);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <AppHeader title="Networking Tips" showBack />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Header banner */}
        <View style={styles.heroBanner}>
          <View style={styles.heroBannerOrb} />
          <View style={styles.heroBannerContent}>
            <View style={styles.heroBannerIcon}>
              <Ionicons name="bulb" size={22} color={COLORS.white} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.heroBannerTitle}>10 Networking Tips</Text>
              <Text style={styles.heroBannerSub}>
                Build trust, pass referrals, and grow across all 8 communities.
              </Text>
            </View>
          </View>
          {/* Chip count */}
          <View style={styles.heroBannerCount}>
            <Text style={styles.heroBannerCountText}>10 Guides</Text>
          </View>
        </View>

        {/* Tip cards */}
        <View style={styles.list}>
          {TIPS.map((tip, idx) => (
            <TipCard
              key={tip.id}
              tip={tip}
              index={idx}
              onPress={() => openTip(tip, idx)}
            />
          ))}
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Detail modal */}
      <TipDetailModal
        tip={activeTip}
        index={activeIdx}
        onClose={() => setActiveTip(null)}
      />
    </SafeAreaView>
  );
}

/* ─── Card Styles ────────────────────────────────────────── */
const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scroll: {
    padding: SPACING.md,
    paddingTop: SPACING.sm,
  },

  /* Hero banner */
  heroBanner: {
    backgroundColor: COLORS.primary,
    borderRadius: RADII.xl,
    padding: SPACING.md,
    marginBottom: 20,
    overflow: 'hidden',
  },
  heroBannerOrb: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.08)',
    top: -50,
    right: -40,
  },
  heroBannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  heroBannerIcon: {
    width: 44,
    height: 44,
    borderRadius: RADII.md,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBannerTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: COLORS.white,
    marginBottom: 2,
  },
  heroBannerSub: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.75)',
    lineHeight: 17,
  },
  heroBannerCount: {
    marginTop: 12,
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: RADII.pill,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  heroBannerCountText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.white,
    letterSpacing: 0.5,
  },

  /* List */
  list: {
    gap: 16,
  },

  /* Card */
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.xl,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  /* Card image area */
  cardImgWrap: {
    width: '100%',
    height: 160,
    position: 'relative',
  },
  cardImg: {
    width: '100%',
    height: '100%',
  },
  cardScrim: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 70,
    backgroundColor: 'rgba(0,0,0,0.30)',
  },
  numBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  numBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '900',
  },
  catPill: {
    position: 'absolute',
    bottom: 10,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  catPillText: {
    color: '#fff',
    fontSize: 10.5,
    fontWeight: '700',
  },

  /* Card body */
  cardBody: {
    padding: SPACING.md,
    gap: 6,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.textPrimary,
    lineHeight: 22,
  },
  cardSummary: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 4,
  },
  readMoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  readMoreText: {
    fontSize: 12.5,
    fontWeight: '800',
  },
});

/* ─── Modal Styles ───────────────────────────────────────── */
const modalStyles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: RADII.xl,
    borderTopRightRadius: RADII.xl,
    maxHeight: '92%',
    overflow: 'hidden',
  },

  /* Hero */
  heroWrap: {
    width: '100%',
    height: 220,
    position: 'relative',
  },
  heroImg: {
    width: '100%',
    height: '100%',
  },
  heroScrim: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.42)',
  },
  closeBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroBadgeRow: {
    position: 'absolute',
    top: 14,
    left: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  heroNum: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroNumText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '900',
  },
  heroCat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.pill,
  },
  heroCatText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  heroTitle: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
    fontSize: 20,
    fontWeight: '900',
    color: '#fff',
    lineHeight: 27,
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },

  /* Body */
  body: {
    flexGrow: 0,
  },
  bodyContent: {
    padding: SPACING.lg,
    paddingBottom: 40,
    gap: 16,
  },

  /* Summary box */
  summaryBox: {
    borderLeftWidth: 4,
    paddingLeft: 14,
    paddingVertical: 4,
  },
  summaryText: {
    fontSize: 14.5,
    fontStyle: 'italic',
    color: COLORS.textPrimary,
    fontWeight: '600',
    lineHeight: 22,
  },

  /* Detail */
  detailText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 23,
  },

  /* Nexora box */
  nexoraBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
    alignSelf: 'flex-start',
  },
  nexoraDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  nexoraLabel: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
});
