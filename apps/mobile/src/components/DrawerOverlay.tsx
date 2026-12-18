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
import { Badge } from './UI';

const DRAWER_ITEMS: Array<{
  label: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  route: string;
}> = [
  {
    label: 'About NEXORA',
    subtitle: '8-community mission & ecosystem',
    icon: 'compass-outline',
    route: '/(drawer)/about',
  },
  {
    label: 'Networking Tips',
    subtitle: '30–60s pitch guides & etiquette',
    icon: 'bulb-outline',
    route: '/(drawer)/networking-tips',
  },
  {
    label: 'Blog & Insights',
    subtitle: 'Thought leadership & bookmarks',
    icon: 'newspaper-outline',
    route: '/(drawer)/blog',
  },
  {
    label: 'Contact Discovery',
    subtitle: 'Privacy-enforced 8-community directory',
    icon: 'people-circle-outline',
    route: '/(drawer)/contact-discovery',
  },
  {
    label: 'Feeds',
    subtitle: 'Visual wins, showcases & hashtags',
    icon: 'images-outline',
    route: '/(drawer)/feeds',
  },
  {
    label: 'Gallery',
    subtitle: 'Chapter & joint summit albums',
    icon: 'albums-outline',
    route: '/(drawer)/gallery',
  },
  {
    label: 'Member Experience',
    subtitle: 'Testimonials & deal spotlights',
    icon: 'star-outline',
    route: '/(drawer)/member-experience',
  },
  {
    label: 'Contact Us',
    subtitle: 'Support, chapter routing & FAQ',
    icon: 'chatbubble-ellipses-outline',
    route: '/(drawer)/contact-us',
  },
  {
    label: 'Careers',
    subtitle: 'Shared 8-community job board',
    icon: 'briefcase-outline',
    route: '/(drawer)/careers',
  },
];

const LINKED_MODULES: Array<{
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  route: string;
}> = [
  { label: 'Marketplace & RFQs', icon: 'storefront-outline', route: '/linked/marketplace' },
  { label: 'Messaging & Rooms', icon: 'chatbubbles-outline', route: '/linked/messaging' },
  { label: 'Idea & Collaboration Wall', icon: 'sparkles-outline', route: '/linked/idea-wall' },
];

export function DrawerOverlay() {
  const { drawerOpen, setDrawerOpen, user } = useAuth();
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
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View>
              <Text style={styles.brand}>NEXORA</Text>
              <Text style={styles.subBrand}>8-Community Cross-Network</Text>
            </View>
            <Pressable
              onPress={() => setDrawerOpen(false)}
              style={styles.closeBtn}
            >
              <Ionicons name="close" size={20} color={COLORS.primary} />
            </Pressable>
          </View>

          {user?.profile && (
            <View style={styles.passportPill}>
              <Text style={styles.memberName}>{user.profile.fullName}</Text>
              <Text style={styles.memberMeta}>
                {user.profile.businessName} • {user.profile.communityName}
              </Text>
              <View style={{ marginTop: 6 }}>
                <Badge label={user.profile.chapterName} tone="mint" />
              </View>
            </View>
          )}

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.sectionTitle}>COMMUNITY HUB</Text>
            {DRAWER_ITEMS.map((item) => (
              <Pressable
                key={item.route}
                onPress={() => navigate(item.route)}
                style={({ pressed }) => [
                  styles.navRow,
                  pressed && { backgroundColor: COLORS.secondarySurface },
                ]}
              >
                <View style={styles.navIcon}>
                  <Ionicons name={item.icon} size={18} color={COLORS.primary} />
                </View>
                <View style={styles.navTextWrap}>
                  <Text style={styles.navLabel}>{item.label}</Text>
                  <Text style={styles.navSub}>{item.subtitle}</Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={COLORS.textPlaceholder}
                />
              </Pressable>
            ))}

            <Text style={[styles.sectionTitle, { marginTop: 18 }]}>
              COLLABORATION TOOLS
            </Text>
            {LINKED_MODULES.map((item) => (
              <Pressable
                key={item.route}
                onPress={() => navigate(item.route)}
                style={({ pressed }) => [
                  styles.navRow,
                  pressed && { backgroundColor: COLORS.secondarySurface },
                ]}
              >
                <View style={[styles.navIcon, { backgroundColor: COLORS.primary }]}>
                  <Ionicons name={item.icon} size={17} color={COLORS.white} />
                </View>
                <View style={styles.navTextWrap}>
                  <Text style={styles.navLabel}>{item.label}</Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={COLORS.textPlaceholder}
                />
              </Pressable>
            ))}
          </ScrollView>
        </View>
        <Pressable
          style={styles.dismissArea}
          onPress={() => setDrawerOpen(false)}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'rgba(17,17,17,0.45)',
  },
  sheet: {
    width: '84%',
    maxWidth: 340,
    backgroundColor: COLORS.background,
    paddingTop: 48,
    paddingHorizontal: SPACING.md,
    paddingBottom: SPACING.lg,
    borderTopRightRadius: RADII.xl,
    borderBottomRightRadius: RADII.xl,
  },
  dismissArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  brand: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 2,
    color: COLORS.primary,
  },
  subBrand: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  passportPill: {
    backgroundColor: COLORS.card,
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    marginBottom: 16,
  },
  memberName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.primary,
  },
  memberMeta: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    color: COLORS.textSecondary,
    marginBottom: 8,
    marginLeft: 4,
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: RADII.md,
    gap: 10,
  },
  navIcon: {
    width: 34,
    height: 34,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.secondarySurface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navTextWrap: {
    flex: 1,
  },
  navLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
  },
  navSub: {
    fontSize: 11,
    color: COLORS.textSecondary,
  },
});
