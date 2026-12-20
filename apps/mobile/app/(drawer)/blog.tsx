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

interface Article {
  id: number;
  category: string;
  categoryColor: string;
  categoryIcon: IoniconName;
  title: string;
  excerpt: string;
  author: string;
  readMinutes: number;
  image: string;
  content: string[];
}

/* ─── Data ────────────────────────────────────────────────── */
const ARTICLES: Article[] = [
  {
    id: 1,
    category: 'Cross-Networking',
    categoryColor: '#7C4DFF',
    categoryIcon: 'git-compare-outline',
    title: 'Beyond the Home Chapter: When to Expand Cross-Community',
    excerpt: 'Know the exact signals that mean your chapter relationships are strong enough to unlock opt-in leads across all 8 NEXORA networks.',
    author: 'NEXORA Editorial',
    readMinutes: 4,
    image: 'https://images.unsplash.com/photo-1582213782179-e0d53f98f2ca?w=800&q=80',
    content: [
      'Most members join NEXORA with one goal: deepen relationships in their home chapter. That instinct is correct. The first 90 days should be almost entirely inward-facing — attend every weekly meeting, follow up on every introduction within 48 hours, and log at least two referrals before you think about reaching outward.',
      'So when is it time to expand? There are three reliable signals. First, your chapter peers regularly introduce you without being prompted — your reliability is assumed, not earned fresh each time. Second, you have converted at least one referral to a closed deal and updated the TYFCB value accurately. Third, you have completed at least four 1-to-1 meetings and left each one with a named next step.',
      'When all three signals are present, the cross-community opportunity becomes real. NEXORA\'s opt-in architecture means other communities\' members have already indicated openness to receiving introductions. Your job is to filter by complementary category — not competing — and lead with a context-rich referral rather than a cold introduction.',
      'The key discipline: anchor your cross-community outreach to a specific problem you are solving, not a general desire to grow your contact list. Members who expand too fast dilute their chapter reputation. Members who time their expansion correctly become the connectors all 8 networks remember.',
      'Use NEXORA\'s community filter on the Members screen to shortlist prospects by category, city, and community. Send a connection request with a one-line note. If accepted, propose a 1-to-1 with one specific agenda item. Filter → connect → meet with purpose.',
    ],
  },
  {
    id: 2,
    category: 'Referral Strategy',
    categoryColor: '#00C853',
    categoryIcon: 'git-compare-outline',
    title: 'Why Most Referrals Stall at "Pending" (And How to Fix It)',
    excerpt: 'A simple 3-line handoff message with urgency, budget range, and context helps recipients convert introductions twice as fast.',
    author: 'Aarav Mehta',
    readMinutes: 3,
    image: 'https://images.unsplash.com/photo-1664575602807-e002fc20892c?w=800&q=80',
    content: [
      'A referral that stays at "Pending" for more than 72 hours is quietly dying. The recipient has not contacted the prospect yet — usually because they lack enough context to open the conversation confidently, or urgency was absent and other priorities crowded it out.',
      'The fix is simpler than expected. Before you submit a referral on NEXORA, write a 3-line handoff note: (1) why this prospect needs what the recipient offers right now, (2) the approximate budget range or project scope, and (3) the one question the recipient should ask to qualify the conversation immediately.',
      'Example: "Priya is redesigning her Ahmedabad office by end of Q1 — tight timeline. Budget around ₹18–22 lakh for interiors. Ask her how fixed the floor plan is before proposing anything." Actionable in under 10 seconds.',
      'Urgency matters enormously. Set the urgency field accurately — do not mark everything HIGH. A correctly labelled URGENT referral gets priority attention because members know the signal is reliable.',
      'Follow up with the recipient after 48 hours if status has not moved to Contacted. A single message — "Did you manage to reach Priya?" — is enough to raise accountability without pressure.',
    ],
  },
  {
    id: 3,
    category: 'Cross-Networking',
    categoryColor: '#E11D48',
    categoryIcon: 'shield-checkmark-outline',
    title: 'Respecting Single-Seat Exclusivity Across 8 Communities',
    excerpt: 'How to collaborate openly with partner networks while honoring category rules, privacy toggles, and chapter trust boundaries.',
    author: 'NEXORA Editorial',
    readMinutes: 5,
    image: 'https://images.unsplash.com/photo-1573164713988-8665fc963095?w=800&q=80',
    content: [
      'Single-seat exclusivity is the structural backbone of chapter-based networking. When a category seat is held by one professional, every other member can refer to that seat with full confidence — no competition, no divided loyalty.',
      'The challenge arises when a member from one community wants to collaborate with a member in a competing category from another community. The rule of thumb: exclusivity is per chapter, not per platform. A financial advisor in BNI Ahmedabad North can still receive referrals from a JBN financial advisor in a different city.',
      'Where the boundary matters is in joint events and Power Teams. Make sure the Power Team you assemble does not duplicate categories from the same city chapter. Use NEXORA\'s category filters when building a Power Team to verify there is no internal conflict.',
      'Privacy toggles are the second dimension. A member with phone/email set to HOME_CHAPTER is signalling they prefer close-range trust first. Connect, build a brief exchange history, and let the visibility open naturally.',
      'The golden rule: if you would hesitate to explain your outreach to your chapter president, reconsider. Cross-community collaboration thrives precisely because the boundaries are real and honoured.',
    ],
  },
  {
    id: 4,
    category: 'Power Teams',
    categoryColor: '#9C27B0',
    categoryIcon: 'flash-outline',
    title: 'Building a 4-Community Power Team That Wins Big Deals',
    excerpt: 'How architects, interior designers, contractors, and CAs pair across groups to pitch enterprise projects together.',
    author: 'Riya Patel',
    readMinutes: 6,
    image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&q=80',
    content: [
      'No single professional can bid on an enterprise office fit-out alone. The client needs an architect, an interior designer, a general contractor, and a CA to structure vendor payments correctly. When all four share a track record of referrals and closed deals, the combined pitch is dramatically stronger than any individual proposal.',
      'Start with one real project. Do not form a Power Team in the abstract — form it around a specific bid. When you win that first deal together, the team has proof of concept. Every future pitch benefits from that shared track record.',
      'Define roles clearly before the client meeting. Each member\'s category becomes their defined scope. The architect handles approvals. The designer handles FF&E. The contractor handles execution. The CA handles project accounting. No overlap means no internal friction in front of the client.',
      'Use NEXORA\'s Power Teams screen to create the team, assign each member\'s roleInTeam, and keep it listed as cross-community so it shows up in searches from all 8 networks.',
      'A Power Team that wins three projects in 18 months becomes a trusted consortium. Members start receiving referrals for the team as a unit — worth significantly more than individual referrals and compounds without additional marketing effort.',
    ],
  },
  {
    id: 5,
    category: 'Referral Strategy',
    categoryColor: '#FF9800',
    categoryIcon: 'trophy-outline',
    title: 'The Honest Guide to Logging TYFCB and Closed Business',
    excerpt: 'Why tracking closed-deal value accurately makes chapter analytics fairer and proves real networking ROI at renewal time.',
    author: 'Karan Desai',
    readMinutes: 4,
    image: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&q=80',
    content: [
      'TYFCB — Thank You For Closed Business — is not a vanity metric. It is the most honest signal of whether a networking community generates real economic value. When every member logs closed deals accurately, analytics reflect reality and renewal decisions are grounded in ROI.',
      'The problem is under-logging. Members forget to update referral status when a deal closes. They feel awkward assigning a large TYFCB number. Each friction point compounds into significantly distorted chapter data over a quarter.',
      'Simple system: set a recurring 15-minute calendar block every Friday to review your referrals. For anything that progressed, update the status. For anything that converted, enter the deal value — the revenue you personally received or the contract value directly attributable to the referral.',
      'If a deal converts in stages, log the first tranche when it closes and update with subsequent tranches as confirmed. More accurate than waiting for a final number that can take months.',
      'Accurate TYFCB logging benefits you personally at renewal. Your logged deal flow is the most compelling argument for the ROI of your subscription when a chapter president reviews your membership.',
    ],
  },
  {
    id: 6,
    category: 'Events & Growth',
    categoryColor: '#2196F3',
    categoryIcon: 'calendar-outline',
    title: 'Running Joint Multi-Community Expos Without Chaos',
    excerpt: 'From shared QR check-in desks to separate RSVP tracking — how two or more communities co-host flagship events smoothly.',
    author: 'NEXORA Editorial',
    readMinutes: 5,
    image: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=800&q=80',
    content: [
      'A joint event between two or more NEXORA communities is one of the highest-value activities the platform enables. Members from different chapters meet face-to-face, referral introductions happen in real time, and the energy of combined attendance creates a summit atmosphere no single-community meeting can match.',
      'When creating a joint event, mark isJointEvent as true and add all participatingCommunityIds. This surfaces the event on every participating community\'s Events screen simultaneously, so members RSVP through their familiar interface without a separate link.',
      'Assign one Chapter Head or Community Admin per community as the event coordinator. That person owns the Visitor Pass workflow for their community\'s guests. When a member invites a guest, they generate a QR Visitor Pass inside the app.',
      'For the expo floor, set up a shared check-in station. Members self-scan their own ticket QR from the Events screen. Visitors scan their Visitor Pass QR. Attendance is logged in real time against the correct community for clean post-event analytics.',
      'After the event, use the NEXORA dashboard to understand which communities had the highest member turnout, which guests converted to connection requests within 48 hours, and what the total RSVP-to-attended rate was.',
    ],
  },
  {
    id: 7,
    category: 'Referral Strategy',
    categoryColor: '#009688',
    categoryIcon: 'mic-outline',
    title: 'Turning a 60-Second Pitch Into a Warm Introduction',
    excerpt: 'Swap generic service lists for one ideal client profile, target city, and a sharp qualifying question that triggers instant recall.',
    author: 'Neha Kapoor',
    readMinutes: 3,
    image: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?w=800&q=80',
    content: [
      'The most common mistake in a 60-second pitch is describing what you do rather than describing who you help and what result you create for them. "I am a CA who handles GST and ITR" is a job description. "I help manufacturing founders in Surat who are scaling past ₹5 crore and need their books clean before a bank credit assessment" is a referral trigger.',
      'The structure that works consistently has four components: (1) name the person — not the demographic, the person; (2) add the signal — the moment that tells someone in the room this person needs you now; (3) add the city or sector filter; (4) end with one qualifying question.',
      'Example ending: "If you know anyone who\'s mentioned their books are not audit-ready, that\'s the introduction I need." That four-part pitch takes under 45 seconds and creates a mental filing system in every listener\'s head.',
      'Prepare a second version for cross-community joint events where the audience does not know you at all. Lead with the result you deliver rather than your category label: specific numbers earn credibility with strangers faster than credentials do.',
      'Practice the pitch with a chapter peer before delivering it in a room. Ask them to repeat back the ideal client profile immediately after you finish. If they cannot, the pitch needs to be simpler.',
    ],
  },
  {
    id: 8,
    category: 'Events & Growth',
    categoryColor: '#FF5722',
    categoryIcon: 'people-outline',
    title: 'From Visitor Pass to Active Member in 3 Follow-Ups',
    excerpt: 'How to prep guests before a meeting, scan their Visitor QR on arrival, and send a post-event note that actually gets a reply.',
    author: 'Siddharth Jain',
    readMinutes: 4,
    image: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?w=800&q=80',
    content: [
      'Visitor conversion is the most underleveraged growth lever in every chapter. Members spend enormous energy on referrals and 1-to-1s but treat visitor follow-up as an afterthought — guests attend once, have a good experience, and disappear.',
      'The 3-step system starts before the event. When you invite a guest through NEXORA, generate their Visitor Pass immediately. Send the invite link with a personal note that names one member they will specifically meet. That specificity reduces no-show rates because the guest now has a reason to attend beyond general curiosity.',
      'Step two is the arrival moment. When your guest arrives, scan their QR pass yourself rather than delegating it to the check-in desk. That act — personally welcoming them and handling their check-in — sets a host relationship the guest feels immediately. Walk them to the person you promised.',
      'Step three is the follow-up, and this is where most members fail. Within 24 hours, send a message referencing one specific thing from the meeting — a point your guest made, a business challenge they mentioned. Include your NEXORA profile link so they can connect directly.',
      'If the guest responds positively, invite them to one more meeting before discussing membership. Members who attend twice convert to applications at a significantly higher rate than members who are pitched after one visit. Let the community sell itself.',
    ],
  },
];

const ALL_CATEGORIES = ['All', ...Array.from(new Set(ARTICLES.map((a) => a.category)))];

/* ─── Article Reader Modal ────────────────────────────────── */
function ArticleReader({
  article,
  bookmarked,
  onClose,
  onBookmark,
}: {
  article: Article | null;
  bookmarked: boolean;
  onClose: () => void;
  onBookmark: () => void;
}) {
  if (!article) return null;
  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={reader.safe}>
        {/* Nav bar */}
        <View style={reader.nav}>
          <Pressable onPress={onClose} style={reader.navBtn}>
            <Ionicons name="arrow-back" size={20} color={COLORS.textPrimary} />
          </Pressable>
          <Text style={reader.navCategory} numberOfLines={1}>{article.category}</Text>
          <Pressable onPress={onBookmark} style={reader.navBtn}>
            <Ionicons
              name={bookmarked ? 'bookmark' : 'bookmark-outline'}
              size={20}
              color={bookmarked ? COLORS.primary : COLORS.textSecondary}
            />
          </Pressable>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Hero */}
          <View style={reader.heroWrap}>
            <Image source={{ uri: article.image }} style={reader.heroImg} resizeMode="cover" />
            <View style={reader.heroGradient} />
            <View style={[reader.heroCatPill, { backgroundColor: article.categoryColor }]}>
              <Ionicons name={article.categoryIcon} size={12} color="#fff" />
              <Text style={reader.heroCatText}>{article.category}</Text>
            </View>
          </View>

          <View style={reader.body}>
            {/* Title */}
            <Text style={reader.title}>{article.title}</Text>

            {/* Author row */}
            <View style={reader.authorRow}>
              <View style={[reader.authorAvatar, { backgroundColor: article.categoryColor + '22' }]}>
                <Ionicons name="person-outline" size={15} color={article.categoryColor} />
              </View>
              <View>
                <Text style={reader.authorName}>{article.author}</Text>
                <View style={reader.authorMeta}>
                  <Ionicons name="time-outline" size={11} color={COLORS.textSecondary} />
                  <Text style={reader.authorMetaText}>{article.readMinutes} min read · NEXORA Blog</Text>
                </View>
              </View>
            </View>

            {/* Divider */}
            <View style={reader.divider} />

            {/* Lead quote */}
            <View style={[reader.leadBox, { borderLeftColor: article.categoryColor }]}>
              <Text style={reader.leadText}>{article.excerpt}</Text>
            </View>

            {/* Paragraphs */}
            {article.content.map((para, i) => (
              <Text key={i} style={reader.para}>{para}</Text>
            ))}

            {/* Footer */}
            <View style={[reader.footer, { borderTopColor: COLORS.border }]}>
              <View style={[reader.footerTag, { backgroundColor: article.categoryColor + '15', borderColor: article.categoryColor + '40' }]}>
                <Ionicons name={article.categoryIcon} size={13} color={article.categoryColor} />
                <Text style={[reader.footerTagText, { color: article.categoryColor }]}>{article.category}</Text>
              </View>
              <Pressable onPress={onClose} style={reader.doneBtn}>
                <Text style={reader.doneBtnText}>Done</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

/* ─── Main Screen ─────────────────────────────────────────── */
export default function BlogScreen() {
  const [selectedCat, setSelectedCat] = useState('All');
  const [bookmarks, setBookmarks] = useState<Record<number, boolean>>({});
  const [activeArticle, setActiveArticle] = useState<Article | null>(null);

  const filtered = selectedCat === 'All'
    ? ARTICLES
    : ARTICLES.filter((a) => a.category === selectedCat);

  const toggleBookmark = (id: number) =>
    setBookmarks((p) => ({ ...p, [id]: !p[id] }));

  return (
    <SafeAreaView style={s.safe}>
      <AppHeader title="Blog & Insights" showBack />

      {/* ── Sticky category strip ── */}
      <View style={s.catWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={s.catStrip}
        >
          {ALL_CATEGORIES.map((cat) => {
            const active = cat === selectedCat;
            const color  = ARTICLES.find((a) => a.category === cat)?.categoryColor ?? COLORS.primary;
            const icon   = ARTICLES.find((a) => a.category === cat)?.categoryIcon;
            return (
              <Pressable
                key={cat}
                onPress={() => setSelectedCat(cat)}
                style={[s.catPill, active && { backgroundColor: color, borderColor: color }]}
              >
                {active && icon && (
                  <Ionicons name={icon} size={12} color="#fff" />
                )}
                <Text style={[s.catPillText, active && s.catPillTextActive]}>
                  {cat}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView
        contentContainerStyle={s.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* Count */}
        <Text style={s.countText}>{filtered.length} article{filtered.length !== 1 ? 's' : ''}</Text>

        {/* Featured — first article big card */}
        {filtered.length > 0 && (
          <Pressable
            onPress={() => setActiveArticle(filtered[0])}
            style={({ pressed }) => [s.featCard, pressed && { opacity: 0.93 }]}
          >
            {/* Image */}
            <View style={s.featImgBox}>
              <Image source={{ uri: filtered[0].image }} style={s.featImg} resizeMode="cover" />
              <View style={s.featImgGradient} />
              {/* Featured badge */}
              <View style={s.featBadge}>
                <Ionicons name="star" size={10} color="#FFD700" />
                <Text style={s.featBadgeText}>FEATURED</Text>
              </View>
              {/* Category */}
              <View style={[s.featCatPill, { backgroundColor: filtered[0].categoryColor }]}>
                <Ionicons name={filtered[0].categoryIcon} size={11} color="#fff" />
                <Text style={s.featCatText}>{filtered[0].category}</Text>
              </View>
            </View>
            {/* Text */}
            <View style={s.featBody}>
              <Text style={s.featTitle}>{filtered[0].title}</Text>
              <Text style={s.featExcerpt} numberOfLines={2}>{filtered[0].excerpt}</Text>
              <View style={s.featFooter}>
                <View style={s.featAuthorRow}>
                  <View style={[s.dotAccent, { backgroundColor: filtered[0].categoryColor }]} />
                  <Text style={s.featAuthorText}>{filtered[0].author}</Text>
                </View>
                <View style={s.featReadRow}>
                  <Ionicons name="time-outline" size={12} color={COLORS.textSecondary} />
                  <Text style={s.featReadText}>{filtered[0].readMinutes} min read</Text>
                </View>
              </View>
            </View>
          </Pressable>
        )}

        {/* ── Rest of articles ── */}
        {filtered.slice(1).map((article) => {
          const saved = !!bookmarks[article.id];
          return (
            <Pressable
              key={article.id}
              onPress={() => setActiveArticle(article)}
              style={({ pressed }) => [s.card, pressed && { opacity: 0.92 }]}
            >
              {/* Image */}
              <View style={s.cardImgBox}>
                <Image source={{ uri: article.image }} style={s.cardImg} resizeMode="cover" />
                <View style={s.cardImgGradient} />
                {/* Category pill */}
                <View style={[s.cardCatPill, { backgroundColor: article.categoryColor }]}>
                  <Ionicons name={article.categoryIcon} size={10} color="#fff" />
                  <Text style={s.cardCatText}>{article.category}</Text>
                </View>
              </View>
              {/* Text */}
              <View style={s.cardBody}>
                <Text style={s.cardTitle} numberOfLines={2}>{article.title}</Text>
                <Text style={s.cardExcerpt} numberOfLines={2}>{article.excerpt}</Text>
                <View style={s.cardFooter}>
                  <View style={s.cardAuthorRow}>
                    <View style={[s.dotAccent, { backgroundColor: article.categoryColor }]} />
                    <Text style={s.cardAuthorText}>{article.author}</Text>
                    <View style={s.dotSep} />
                    <Ionicons name="time-outline" size={11} color={COLORS.textSecondary} />
                    <Text style={s.cardReadText}>{article.readMinutes} min</Text>
                  </View>
                  <Pressable onPress={() => toggleBookmark(article.id)} hitSlop={10}>
                    <Ionicons
                      name={saved ? 'bookmark' : 'bookmark-outline'}
                      size={18}
                      color={saved ? COLORS.primary : COLORS.textPlaceholder}
                    />
                  </Pressable>
                </View>
              </View>
            </Pressable>
          );
        })}

        <View style={{ height: 50 }} />
      </ScrollView>

      {/* ── Article reader ── */}
      <ArticleReader
        article={activeArticle}
        bookmarked={activeArticle ? !!bookmarks[activeArticle.id] : false}
        onClose={() => setActiveArticle(null)}
        onBookmark={() => activeArticle && toggleBookmark(activeArticle.id)}
      />
    </SafeAreaView>
  );
}

/* ─── List screen styles ──────────────────────────────────── */
const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scroll: { paddingHorizontal: SPACING.md, paddingBottom: 40, paddingTop: SPACING.sm },

  /* Category strip */
  catWrap: {
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingVertical: 10,
  },
  catStrip: {
    paddingHorizontal: SPACING.md,
    gap: 8,
  },
  catPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  catPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  catPillTextActive: {
    color: '#fff',
  },

  /* Count */
  countText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 12,
    marginTop: 4,
  },

  /* Featured card */
  featCard: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.xl,
    overflow: 'hidden',
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.09,
    shadowRadius: 10,
    elevation: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  featImgBox: {
    width: '100%',
    height: 210,
    position: 'relative',
  },
  featImg: {
    width: '100%',
    height: '100%',
  },
  featImgGradient: {
    position: 'absolute',
    left: 0, right: 0, bottom: 0,
    height: 90,
    backgroundColor: 'rgba(0,0,0,0.30)',
  },
  featBadge: {
    position: 'absolute',
    top: 12, left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(0,0,0,0.52)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADII.pill,
  },
  featBadgeText: {
    color: '#FFD700',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  featCatPill: {
    position: 'absolute',
    bottom: 12, left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: RADII.pill,
  },
  featCatText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  featBody: { padding: 16, gap: 6 },
  featTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: COLORS.textPrimary,
    lineHeight: 24,
  },
  featExcerpt: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  featFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  featAuthorRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  featAuthorText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  featReadRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  featReadText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },

  /* Regular cards — full-width vertical, smaller image */
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.lg,
    overflow: 'hidden',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  cardImgBox: {
    width: '100%',
    height: 148,
    position: 'relative',
  },
  cardImg: {
    width: '100%',
    height: '100%',
  },
  cardImgGradient: {
    position: 'absolute',
    left: 0, right: 0, bottom: 0,
    height: 60,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  cardCatPill: {
    position: 'absolute',
    bottom: 10, left: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  cardCatText: { color: '#fff', fontSize: 10.5, fontWeight: '700' },
  cardBody: { padding: 14, gap: 5 },
  cardTitle: {
    fontSize: 14.5,
    fontWeight: '800',
    color: COLORS.textPrimary,
    lineHeight: 21,
  },
  cardExcerpt: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    lineHeight: 18,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  cardAuthorRow: { flexDirection: 'row', alignItems: 'center', gap: 5, flex: 1 },
  cardAuthorText: { fontSize: 11.5, fontWeight: '600', color: COLORS.textSecondary },
  cardReadText: { fontSize: 11.5, fontWeight: '600', color: COLORS.textSecondary },

  /* Shared */
  dotAccent: { width: 7, height: 7, borderRadius: 4 },
  dotSep: {
    width: 3, height: 3, borderRadius: 2,
    backgroundColor: COLORS.textPlaceholder,
    marginHorizontal: 2,
  },
});

/* ─── Reader styles ───────────────────────────────────────── */
const reader = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },

  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: 8,
  },
  navBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: COLORS.background,
    alignItems: 'center', justifyContent: 'center',
  },
  navCategory: {
    flex: 1,
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },

  heroWrap: { width: '100%', height: 240, position: 'relative' },
  heroImg: { width: '100%', height: '100%' },
  heroGradient: {
    position: 'absolute', left: 0, right: 0, bottom: 0,
    height: 90, backgroundColor: 'rgba(0,0,0,0.32)',
  },
  heroCatPill: {
    position: 'absolute', bottom: 14, left: 16,
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 11, paddingVertical: 5, borderRadius: RADII.pill,
  },
  heroCatText: { color: '#fff', fontSize: 11, fontWeight: '700' },

  body: { padding: SPACING.lg, gap: 14 },
  title: {
    fontSize: 22,
    fontWeight: '900',
    color: COLORS.textPrimary,
    lineHeight: 30,
  },

  authorRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  authorAvatar: {
    width: 38, height: 38, borderRadius: 19,
    alignItems: 'center', justifyContent: 'center',
  },
  authorName: { fontSize: 13, fontWeight: '800', color: COLORS.textPrimary },
  authorMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  authorMetaText: { fontSize: 11.5, color: COLORS.textSecondary },

  divider: { height: 1, backgroundColor: COLORS.border },

  leadBox: { borderLeftWidth: 4, paddingLeft: 14, paddingVertical: 2 },
  leadText: {
    fontSize: 15,
    fontStyle: 'italic',
    fontWeight: '600',
    color: COLORS.textPrimary,
    lineHeight: 23,
  },

  para: {
    fontSize: 15,
    color: COLORS.textSecondary,
    lineHeight: 25,
  },

  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 16,
    marginTop: 8,
    borderTopWidth: 1,
  },
  footerTag: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 12, paddingVertical: 7,
    borderRadius: RADII.pill, borderWidth: 1.5,
  },
  footerTagText: { fontSize: 12, fontWeight: '700' },
  doneBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 22, paddingVertical: 10,
    borderRadius: RADII.pill,
  },
  doneBtnText: { color: '#fff', fontSize: 13, fontWeight: '800' },
});
