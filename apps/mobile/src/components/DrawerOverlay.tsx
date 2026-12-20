import React from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { COLORS, RADII, SPACING } from '../theme/tokens';

type IoniconName = keyof typeof Ionicons.glyphMap;

const DRAWER_ITEMS: Array<{
  label: string;
  subtitle: string;
  icon: IoniconName;
  route: string;
  color: string;
}> = [
  { label: 'About NEXORA',       subtitle: '8-community mission & ecosystem',          icon: 'compass-outline',          route: '/(drawer)/about',              color: COLORS.primary },
  { label: 'Networking Tips',    subtitle: '30–60s pitch guides & etiquette',           icon: 'bulb-outline',             route: '/(drawer)/networking-tips',    color: '#FF9800' },
  { label: 'Blog & Insights',    subtitle: 'Thought leadership & bookmarks',            icon: 'newspaper-outline',        route: '/(drawer)/blog',               color: '#FF5252' },
  { label: 'Contact Discovery',  subtitle: 'Privacy-enforced directory',               icon: 'people-circle-outline',    route: '/(drawer)/contact-discovery',  color: COLORS.primary },
  { label: 'Feeds',              subtitle: 'Visual wins, showcases & hashtags',         icon: 'images-outline',           route: '/(drawer)/feeds',              color: '#00C853' },
  { label: 'Gallery',            subtitle: 'Chapter & joint summit albums',             icon: 'albums-outline',           route: '/(drawer)/gallery',            color: '#FF9800' },
  { label: 'Member Experience',  subtitle: 'Testimonials & deal spotlights',            icon: 'star-outline',             route: '/(drawer)/member-experience',  color: '#FFD700' },
  { label: 'Contact Us',         subtitle: 'Support, chapter routing & FAQ',            icon: 'chatbubble-ellipses-outline', route: '/(drawer)/contact-us',      color: COLORS.primary },
  { label: 'Careers',            subtitle: 'Shared 8-community job board',              icon: 'briefcase-outline',        route: '/(drawer)/careers',            color: '#FF5252' },
];

const TOOLS: Array<{ label: string; icon: IoniconName; route: string }> = [
  { label: 'Marketplace & RFQs',         icon: 'storefront-outline',  route: '/linked/marketplace' },
  { label: 'Messaging & Rooms',           icon: 'chatbubbles-outline', route: '/linked/messaging'   },
  { label: 'Idea & Collaboration Wall',   icon: 'sparkles-outline',    route: '/linked/idea-wall'   },
];

export function DrawerOverlay() {
  const { drawerOpen, setDrawerOpen, user, logout } = useAuth();
  const router = useRouter();

  const navigate = (route: string) => {
    setDrawerOpen(false);
    router.push(route as never);
  };

  return (
    <Modal
      visible={drawerOpen}
      animationType="fade"
      transparent
      onRequestClose={() => setDrawerOpen(false)}
    >
      <View style={styles.backdrop}>
        {/* ── Drawer sheet ───────────────────────────── */}
        <View style={styles.sheet}>

          {/* Header */}
          <View style={styles.sheetHeader}>
            <View style={styles.brandRow}>
              <View style={styles.brandBadge}>
                <Ionicons name="people" size={14} color={COLORS.white} />
              </View>
              <View>
                <Text style={styles.brandName}>NEXORA</Text>
                <Text style={styles.brandSub}>8-Community Bridge</Text>
              </View>
            </View>
            <Pressable style={styles.closeBtn} onPress={() => setDrawerOpen(false)}>
              <Ionicons name="close" size={19} color={COLORS.textPrimary} />
            </Pressable>
          </View>

          {/* Member passport pill */}
          {user?.profile && (
            <View style={styles.passport}>
              <View style={styles.passportAvatar}>
                <Text style={styles.passportInitials}>
                  {user.profile.fullName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
                </Text>
              </View>
              <View style={styles.passportInfo}>
                <Text style={styles.passportName}>{user.profile.fullName}</Text>
                <Text style={styles.passportMeta} numberOfLines={1}>
                  {user.profile.businessName} • {user.profile.communityName}
                </Text>
                <View style={styles.chapterPill}>
                  <Text style={styles.chapterPillText}>{user.profile.chapterName}</Text>
                </View>
              </View>
            </View>
          )}

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            {/* Community Hub section */}
            <Text style={styles.sectionLabel}>COMMUNITY HUB</Text>
            {DRAWER_ITEMS.map((item) => (
              <Pressable
                key={item.route}
                onPress={() => navigate(item.route)}
                style={({ pressed }) => [styles.navRow, pressed && styles.navRowPressed]}
              >
                <View style={[styles.navIcon, { backgroundColor: item.color + '18' }]}>
                  <Ionicons name={item.icon} size={17} color={item.color} />
                </View>
                <View style={styles.navText}>
                  <Text style={styles.navLabel}>{item.label}</Text>
                  <Text style={styles.navSub}>{item.subtitle}</Text>
                </View>
                <Ionicons name="chevron-forward" size={15} color={COLORS.textPlaceholder} />
              </Pressable>
            ))}

            {/* Tools section */}
            <Text style={[styles.sectionLabel, { marginTop: 20 }]}>COLLABORATION TOOLS</Text>
            {TOOLS.map((item) => (
              <Pressable
                key={item.route}
                onPress={() => navigate(item.route)}
                style={({ pressed }) => [styles.navRow, pressed && styles.navRowPressed]}
              >
                <View style={[styles.navIcon, { backgroundColor: COLORS.primarySoft }]}>
                  <Ionicons name={item.icon} size={17} color={COLORS.primary} />
                </View>
                <View style={styles.navText}>
                  <Text style={styles.navLabel}>{item.label}</Text>
                </View>
                <Ionicons name="chevron-forward" size={15} color={COLORS.textPlaceholder} />
              </Pressable>
            ))}

            {/* Admin Console */}
            <Pressable
              onPress={() => navigate('/admin')}
              style={({ pressed }) => [styles.navRow, pressed && styles.navRowPressed, { marginTop: 12 }]}
            >
              <View style={[styles.navIcon, { backgroundColor: COLORS.primary + '18' }]}>
                <Ionicons name="shield-checkmark-outline" size={17} color={COLORS.primary} />
              </View>
              <View style={styles.navText}>
                <Text style={styles.navLabel}>Admin Console</Text>
                <Text style={styles.navSub}>Manage events & settings</Text>
              </View>
              <Ionicons name="chevron-forward" size={15} color={COLORS.textPlaceholder} />
            </Pressable>

            {/* Sign out */}
            <Pressable
              onPress={async () => { setDrawerOpen(false); await logout(); router.replace('/(auth)/login'); }}
              style={({ pressed }) => [styles.signOutBtn, pressed && { opacity: 0.8 }]}
            >
              <Ionicons name="log-out-outline" size={17} color={COLORS.roseText} />
              <Text style={styles.signOutText}>Sign Out</Text>
            </Pressable>
          </ScrollView>
        </View>

        {/* Dismiss area */}
        <Pressable style={styles.dismissArea} onPress={() => setDrawerOpen(false)} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'rgba(26,26,46,0.40)',
  },
  sheet: {
    width: '82%',
    maxWidth: 320,
    backgroundColor: COLORS.white,
    paddingTop: 52,
    borderTopRightRadius: RADII.xl,
    borderBottomRightRadius: RADII.xl,
    shadowColor: '#000',
    shadowOffset: { width: 4, height: 0 },
    shadowOpacity: 0.14,
    shadowRadius: 20,
    elevation: 20,
  },
  dismissArea: { flex: 1 },

  /* Header */
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    marginBottom: 16,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandBadge: {
    width: 32, height: 32, borderRadius: 10,
    backgroundColor: COLORS.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  brandName: {
    fontSize: 16, fontWeight: '900',
    letterSpacing: 2.0, color: COLORS.navyDeep,
  },
  brandSub: { fontSize: 10, color: COLORS.textSecondary },
  closeBtn: {
    width: 34, height: 34, borderRadius: RADII.pill,
    backgroundColor: COLORS.background,
    borderWidth: 1, borderColor: COLORS.border,
    alignItems: 'center', justifyContent: 'center',
  },

  /* Passport */
  passport: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: SPACING.md,
    marginBottom: 18,
    backgroundColor: COLORS.primarySoft,
    borderRadius: RADII.lg,
    padding: 12,
    borderWidth: 1,
    borderColor: `${COLORS.primary}25`,
  },
  passportAvatar: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: COLORS.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  passportInitials: { fontSize: 15, fontWeight: '800', color: COLORS.white },
  passportInfo: { flex: 1, gap: 2 },
  passportName: { fontSize: 14, fontWeight: '700', color: COLORS.navyDeep },
  passportMeta: { fontSize: 11, color: COLORS.textSecondary },
  chapterPill: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.white,
    paddingHorizontal: 8, paddingVertical: 3,
    borderRadius: RADII.pill,
    marginTop: 3,
    borderWidth: 1, borderColor: `${COLORS.primary}30`,
  },
  chapterPillText: { fontSize: 10, fontWeight: '700', color: COLORS.primary },

  /* Nav rows */
  scrollContent: {
    paddingHorizontal: SPACING.md,
    paddingBottom: 32,
  },
  sectionLabel: {
    fontSize: 10.5, fontWeight: '700',
    letterSpacing: 1.1, color: COLORS.textSecondary,
    marginBottom: 6, marginLeft: 2,
  },
  navRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 9, paddingHorizontal: 8,
    borderRadius: RADII.md, gap: 10, marginBottom: 2,
  },
  navRowPressed: { backgroundColor: COLORS.background },
  navIcon: {
    width: 34, height: 34, borderRadius: 11,
    alignItems: 'center', justifyContent: 'center',
  },
  navText: { flex: 1 },
  navLabel: { fontSize: 13.5, fontWeight: '700', color: COLORS.textPrimary },
  navSub:   { fontSize: 11, color: COLORS.textSecondary, marginTop: 1 },

  /* Sign out */
  signOutBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingVertical: 11, paddingHorizontal: 10,
    borderRadius: RADII.md, marginTop: 16,
    backgroundColor: COLORS.roseBg,
    borderWidth: 1, borderColor: `${COLORS.roseText}25`,
  },
  signOutText: { fontSize: 14, fontWeight: '700', color: COLORS.roseText },
});
