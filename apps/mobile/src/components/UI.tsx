import React from 'react';
import {
  ActivityIndicator,
  Platform,
  StatusBar,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { COLORS, RADII, SPACING } from '../theme/tokens';
import { useAuth } from '../context/AuthContext';

/* ─────────────────────────────────────────────────────────────
   GRADIENT BACKGROUND  — soft lavender-to-white page wash
   On web uses CSS gradient; on native uses layered views
───────────────────────────────────────────────────────────── */
export function SmokyBackground() {
  const webStyle =
    Platform.OS === 'web'
      ? ({
          backgroundImage:
            'radial-gradient(ellipse at 15% 10%, rgba(124,77,255,0.10) 0%, transparent 55%), ' +
            'radial-gradient(ellipse at 85% 20%, rgba(179,136,255,0.10) 0%, transparent 50%), ' +
            'radial-gradient(ellipse at 10% 90%, rgba(0,200,83,0.06) 0%, transparent 45%), ' +
            'linear-gradient(160deg, #F4F3FF 0%, #FAFAFE 60%, #FFFFFF 100%)',
        } as unknown as ViewStyle)
      : null;

  return (
    <View pointerEvents="none" style={[styles.bgWrap, webStyle]}>
      {/* Soft violet orb — top left */}
      <View style={styles.orbTopLeft} />
      {/* Soft violet orb — top right */}
      <View style={styles.orbTopRight} />
      {/* Faint green accent — bottom */}
      <View style={styles.orbBottom} />
    </View>
  );
}

/* ─────────────────────────────────────────────────────────────
   APP HEADER
───────────────────────────────────────────────────────────── */
export function AppHeader({
  title,
  showBack = false,
  unreadCount = 0,
  onBellPress,
  onSearchPress,
}: {
  title?: string;
  showBack?: boolean;
  unreadCount?: number;
  onBellPress?: () => void;
  onSearchPress?: () => void;
}) {
  const router = useRouter();
  const { setDrawerOpen } = useAuth();

  return (
    <View style={styles.headerWrap}>
      <View style={styles.header}>
        {/* Left */}
        <Pressable
          accessibilityLabel={showBack ? 'Go back' : 'Open menu'}
          onPress={() => (showBack ? router.back() : setDrawerOpen(true))}
          style={styles.iconBtn}
        >
          <Ionicons
            name={showBack ? 'arrow-back' : 'menu'}
            size={20}
            color={COLORS.textPrimary}
          />
        </Pressable>

        {/* Centre */}
        <View style={styles.headerCenter}>
          {title ? (
            <Text style={styles.headerTitle} numberOfLines={1}>
              {title}
            </Text>
          ) : (
            <View style={styles.brandRow}>
              <View style={styles.brandBadge}>
                <Ionicons name="people" size={13} color={COLORS.white} />
              </View>
              <View>
                <Text style={styles.brandName}>NEXORA</Text>
                <Text style={styles.brandTagline}>Invest • Track • Grow</Text>
              </View>
            </View>
          )}
        </View>

        {/* Right */}
        <View style={styles.headerRight}>
          <Pressable
            accessibilityLabel="Notifications"
            onPress={onBellPress || (() => router.push('/linked/messaging'))}
            style={styles.iconBtn}
          >
            <Ionicons name="notifications-outline" size={20} color={COLORS.textPrimary} />
            {unreadCount > 0 && (
              <View style={styles.notifDot}>
                <Text style={styles.notifDotText}>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </Text>
              </View>
            )}
          </Pressable>
          {onSearchPress && (
            <Pressable
              accessibilityLabel="Search"
              onPress={onSearchPress}
              style={styles.iconBtn}
            >
              <Ionicons name="search-outline" size={20} color={COLORS.textPrimary} />
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

/* ─────────────────────────────────────────────────────────────
   CARD  — white surface, soft shadow
───────────────────────────────────────────────────────────── */
export function Card({
  children,
  style,
  onPress,
}: {
  children: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
}) {
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [
          styles.card,
          pressed && { opacity: 0.93, transform: [{ scale: 0.987 }] },
          style,
        ]}
      >
        {children}
      </Pressable>
    );
  }
  return <View style={[styles.card, style]}>{children}</View>;
}

/* ─────────────────────────────────────────────────────────────
   PRIMARY BUTTON  — violet pill
───────────────────────────────────────────────────────────── */
export function ObsidianButton({
  label,
  onPress,
  loading = false,
  disabled = false,
  icon,
  style,
  variant = 'primary',
}: {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  style?: ViewStyle;
  variant?: 'primary' | 'coral' | 'green';
}) {
  const bgMap = { primary: COLORS.primary, coral: COLORS.coral, green: COLORS.accent };
  const bg = bgMap[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.primaryBtn,
        { backgroundColor: bg },
        (disabled || loading) && styles.btnDisabled,
        pressed && { opacity: 0.88, transform: [{ scale: 0.98 }] },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={COLORS.white} size="small" />
      ) : (
        <View style={styles.btnInner}>
          {icon && <Ionicons name={icon} size={16} color={COLORS.white} />}
          <Text style={styles.primaryBtnText}>{label}</Text>
        </View>
      )}
    </Pressable>
  );
}

/* ─────────────────────────────────────────────────────────────
   SECONDARY BUTTON  — outlined/ghost
───────────────────────────────────────────────────────────── */
export function SecondaryButton({
  label,
  onPress,
  icon,
  style,
}: {
  label: string;
  onPress: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  style?: ViewStyle;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.secondaryBtn,
        pressed && { opacity: 0.82, transform: [{ scale: 0.98 }] },
        style,
      ]}
    >
      <View style={styles.btnInner}>
        {icon && <Ionicons name={icon} size={15} color={COLORS.primary} />}
        <Text style={styles.secondaryBtnText}>{label}</Text>
      </View>
    </Pressable>
  );
}

/* ─────────────────────────────────────────────────────────────
   BADGE
───────────────────────────────────────────────────────────── */
export type BadgeTone = 'mint' | 'rose' | 'slate' | 'obsidian' | 'cream' | 'violet' | 'green';

export function Badge({ label, tone = 'slate' }: { label: string; tone?: BadgeTone }) {
  const palette: Record<BadgeTone, { bg: string; text: string }> = {
    mint:    { bg: COLORS.mintBg,       text: COLORS.mintText },
    rose:    { bg: COLORS.roseBg,       text: COLORS.roseText },
    slate:   { bg: COLORS.slateBg,      text: COLORS.slateText },
    obsidian:{ bg: COLORS.navyDeep,     text: COLORS.white },
    cream:   { bg: COLORS.secondarySurface, text: COLORS.textPrimary },
    violet:  { bg: COLORS.primarySoft,  text: COLORS.primary },
    green:   { bg: COLORS.accentSoft,   text: COLORS.accentDark },
  };
  const { bg, text } = palette[tone];
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.badgeText, { color: text }]}>{label}</Text>
    </View>
  );
}

/* ─────────────────────────────────────────────────────────────
   PILL INPUT  — clean light field
───────────────────────────────────────────────────────────── */
export function PillInput({
  label,
  error,
  multiline,
  style,
  ...rest
}: TextInputProps & { label?: string; error?: string | null }) {
  return (
    <View style={styles.inputGroup}>
      {label && <Text style={styles.inputLabel}>{label}</Text>}
      <TextInput
        placeholderTextColor={COLORS.textPlaceholder}
        multiline={multiline}
        style={[
          styles.input,
          multiline && styles.inputMultiline,
          error ? styles.inputError : null,
          style,
        ]}
        {...rest}
      />
      {!!error && <Text style={styles.inputErrorText}>{error}</Text>}
    </View>
  );
}

/* ─────────────────────────────────────────────────────────────
   BANNER MESSAGE
───────────────────────────────────────────────────────────── */
export function BannerMessage({
  type,
  message,
}: {
  type: 'error' | 'success';
  message: string | null;
}) {
  if (!message) return null;
  const isError = type === 'error';
  return (
    <View
      style={[
        styles.banner,
        { backgroundColor: isError ? COLORS.roseBg : COLORS.mintBg,
          borderLeftColor: isError ? COLORS.roseText : COLORS.mintText },
      ]}
    >
      <Ionicons
        name={isError ? 'alert-circle' : 'checkmark-circle'}
        size={17}
        color={isError ? COLORS.roseText : COLORS.mintText}
      />
      <Text style={[styles.bannerText, { color: isError ? COLORS.roseText : COLORS.mintText }]}>
        {message}
      </Text>
    </View>
  );
}

/* ─────────────────────────────────────────────────────────────
   STATE VIEW
───────────────────────────────────────────────────────────── */
export function StateView({
  loading,
  error,
  empty,
  emptyTitle = 'Nothing here yet',
  emptySubtitle = 'Try adjusting your filters or check back shortly.',
  onRetry,
  children,
}: {
  loading: boolean;
  error?: string | null;
  empty?: boolean;
  emptyTitle?: string;
  emptySubtitle?: string;
  onRetry?: () => void;
  children: React.ReactNode;
}) {
  if (loading) {
    return (
      <View style={styles.stateBox}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.stateSub}>Loading…</Text>
      </View>
    );
  }
  if (error) {
    return (
      <Card style={styles.stateCard}>
        <Ionicons name="cloud-offline-outline" size={32} color={COLORS.roseText} />
        <Text style={styles.stateTitle}>Could not load content</Text>
        <Text style={styles.stateSub}>{error}</Text>
        {onRetry && (
          <ObsidianButton label="Retry" onPress={onRetry} style={{ marginTop: 12 }} />
        )}
      </Card>
    );
  }
  if (empty) {
    return (
      <Card style={styles.stateCard}>
        <Ionicons name="layers-outline" size={32} color={COLORS.textSecondary} />
        <Text style={styles.stateTitle}>{emptyTitle}</Text>
        <Text style={styles.stateSub}>{emptySubtitle}</Text>
      </Card>
    );
  }
  return <>{children}</>;
}

/* ─────────────────────────────────────────────────────────────
   VISIBILITY GATED CONTACT
───────────────────────────────────────────────────────────── */
export function VisibilityGatedContact({
  phone,
  email,
  isPhoneVisible,
  isEmailVisible,
}: {
  phone: string | null;
  email: string | null;
  isPhoneVisible: boolean;
  isEmailVisible: boolean;
}) {
  return (
    <View style={styles.contactBox}>
      <View style={styles.contactRow}>
        <View style={[styles.contactIcon, { backgroundColor: COLORS.primarySoft }]}>
          <Ionicons name="call-outline" size={14} color={COLORS.primary} />
        </View>
        {isPhoneVisible && phone ? (
          <Text style={styles.contactVal}>{phone}</Text>
        ) : (
          <Text style={styles.contactHidden}>Phone hidden by privacy scope</Text>
        )}
      </View>
      <View style={styles.contactRow}>
        <View style={[styles.contactIcon, { backgroundColor: COLORS.accentSoft }]}>
          <Ionicons name="mail-outline" size={14} color={COLORS.accentDark} />
        </View>
        {isEmailVisible && email ? (
          <Text style={styles.contactVal}>{email}</Text>
        ) : (
          <Text style={styles.contactHidden}>Email hidden by privacy scope</Text>
        )}
      </View>
    </View>
  );
}

/* ─────────────────────────────────────────────────────────────
   STYLES
───────────────────────────────────────────────────────────── */
const styles = StyleSheet.create({
  /* Background */
  bgWrap: {
    position: 'absolute',
    top: 0, right: 0, bottom: 0, left: 0,
    backgroundColor: COLORS.background,
    overflow: 'hidden',
  },
  orbTopLeft: {
    position: 'absolute',
    top: -120, left: -100,
    width: 380, height: 380,
    borderRadius: 190,
    backgroundColor: 'rgba(124,77,255,0.08)',
  },
  orbTopRight: {
    position: 'absolute',
    top: -60, right: -100,
    width: 300, height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(179,136,255,0.07)',
  },
  orbBottom: {
    position: 'absolute',
    bottom: -80, left: -40,
    width: 280, height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(0,200,83,0.05)',
  },

  /* Header */
  headerWrap: {
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 24) + 10 : 12,
    paddingBottom: 12,
    gap: 8,
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandBadge: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 1.6,
    color: COLORS.navyDeep,
    lineHeight: 18,
  },
  brandTagline: {
    fontSize: 9,
    color: COLORS.textSecondary,
    letterSpacing: 0.3,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifDot: {
    position: 'absolute',
    top: 2,
    right: 2,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.coral,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
    borderWidth: 1.5,
    borderColor: COLORS.white,
  },
  notifDotText: {
    color: COLORS.white,
    fontSize: 8.5,
    fontWeight: '800',
  },

  /* Card */
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    shadowColor: '#7C4DFF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 3,
  },

  /* Buttons */
  primaryBtn: {
    borderRadius: RADII.pill,
    paddingVertical: 14,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.28,
    shadowRadius: 10,
    elevation: 5,
  },
  secondaryBtn: {
    borderRadius: RADII.pill,
    paddingVertical: 13,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1,
    borderColor: `${COLORS.primary}30`,
  },
  btnDisabled: { opacity: 0.45, shadowOpacity: 0 },
  btnInner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  primaryBtnText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  secondaryBtnText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '600',
  },

  /* Badge */
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    alignSelf: 'flex-start',
  },
  badgeText: { fontSize: 11, fontWeight: '700' },

  /* Input */
  inputGroup: { marginBottom: 14 },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 7,
  },
  input: {
    backgroundColor: COLORS.white,
    borderRadius: RADII.md,
    paddingHorizontal: 16,
    paddingVertical: 13,
    fontSize: 14,
    color: COLORS.textPrimary,
    borderWidth: 1.5,
    borderColor: COLORS.border,
  },
  inputMultiline: {
    borderRadius: RADII.md,
    minHeight: 90,
    textAlignVertical: 'top',
  },
  inputError: { borderColor: COLORS.roseText },
  inputErrorText: { color: COLORS.roseText, fontSize: 12, marginTop: 4, marginLeft: 4 },

  /* Banner */
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    padding: 12,
    borderRadius: RADII.md,
    marginBottom: 12,
    borderLeftWidth: 3,
  },
  bannerText: { flex: 1, fontSize: 13, fontWeight: '600' },

  /* State */
  stateBox: {
    paddingVertical: 56,
    alignItems: 'center',
    gap: 12,
  },
  stateCard: { alignItems: 'center', paddingVertical: 36, gap: 10 },
  stateTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
  stateSub: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', lineHeight: 19 },

  /* Contact */
  contactBox: { gap: 9, marginTop: 10 },
  contactRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  contactIcon: {
    width: 28, height: 28, borderRadius: 9,
    alignItems: 'center', justifyContent: 'center',
  },
  contactVal: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary },
  contactHidden: { fontSize: 12, fontStyle: 'italic', color: COLORS.textPlaceholder },
});
