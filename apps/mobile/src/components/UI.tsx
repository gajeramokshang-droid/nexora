import React from 'react';
import {
  ActivityIndicator,
  Platform,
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

export function SmokyBackground() {
  const webBlur = Platform.OS === 'web' ? ({ filter: 'blur(70px)' } as unknown as ViewStyle) : null;
  const webGrad =
    Platform.OS === 'web'
      ? ({
          backgroundImage:
            'radial-gradient(circle at 14% 12%, rgba(15, 42, 82, 0.22) 0%, transparent 48%), radial-gradient(circle at 86% 34%, rgba(242, 184, 75, 0.24) 0%, transparent 46%), radial-gradient(circle at 25% 84%, rgba(92, 118, 178, 0.22) 0%, transparent 52%), linear-gradient(155deg, #EDF2F8 0%, #E7ECF5 52%, #F3EEE4 100%)',
        } as unknown as ViewStyle)
      : null;

  return (
    <View pointerEvents="none" style={[styles.smokyWrap, webGrad]}>
      <View style={[styles.smokeOrbNavy, webBlur]} />
      <View style={[styles.smokeOrbGold, webBlur]} />
      <View style={[styles.smokeOrbSlate, webBlur]} />
    </View>
  );
}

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
        <Pressable
          accessibilityLabel={showBack ? 'Go back' : 'Open menu'}
          onPress={() => (showBack ? router.back() : setDrawerOpen(true))}
          style={styles.iconBtn}
        >
          <Ionicons
            name={showBack ? 'arrow-back' : 'menu'}
            size={21}
            color={COLORS.primary}
          />
        </Pressable>

        <View style={styles.headerCenter}>
          {title ? (
            <Text style={styles.headerTitle} numberOfLines={1}>
              {title}
            </Text>
          ) : (
            <View style={styles.brandStack}>
              <View style={styles.brandMark}>
                <View style={styles.brandIconBadge}>
                  <Ionicons name="people" size={14} color={COLORS.white} />
                </View>
                <Text style={styles.brandText}>NEXORA</Text>
              </View>
              <Text style={styles.brandTagline}>Connect • Collaborate • Grow</Text>
            </View>
          )}
        </View>

        <View style={styles.headerRight}>
          <Pressable
            accessibilityLabel="Notifications"
            onPress={onBellPress || (() => router.push('/linked/messaging'))}
            style={styles.iconBtn}
          >
            <Ionicons name="notifications-outline" size={20} color={COLORS.primary} />
            {unreadCount > 0 && (
              <View style={styles.bellBadge}>
                <Text style={styles.bellBadgeText}>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </Text>
              </View>
            )}
          </Pressable>
          {onSearchPress && (
            <Pressable
              accessibilityLabel="Search network"
              onPress={onSearchPress}
              style={styles.iconBtn}
            >
              <Ionicons name="search-outline" size={20} color={COLORS.primary} />
            </Pressable>
          )}
        </View>
      </View>
      <View style={styles.goldAccentLine} />
    </View>
  );
}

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
        style={({ pressed }) => [styles.card, pressed && { opacity: 0.92 }, style]}
      >
        {children}
      </Pressable>
    );
  }
  return <View style={[styles.card, style]}>{children}</View>;
}

export function ObsidianButton({
  label,
  onPress,
  loading = false,
  disabled = false,
  icon,
  style,
}: {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  style?: ViewStyle;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.primaryBtn,
        (disabled || loading) && styles.btnDisabled,
        pressed && { opacity: 0.88 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={COLORS.white} size="small" />
      ) : (
        <View style={styles.btnInner}>
          {icon && <Ionicons name={icon} size={17} color={COLORS.white} />}
          <Text style={styles.primaryBtnText}>{label}</Text>
        </View>
      )}
    </Pressable>
  );
}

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
        pressed && { opacity: 0.85 },
        style,
      ]}
    >
      <View style={styles.btnInner}>
        {icon && <Ionicons name={icon} size={16} color={COLORS.primary} />}
        <Text style={styles.secondaryBtnText}>{label}</Text>
      </View>
    </Pressable>
  );
}

export type BadgeTone = 'mint' | 'rose' | 'slate' | 'obsidian' | 'cream';

export function Badge({ label, tone = 'slate' }: { label: string; tone?: BadgeTone }) {
  const palette: Record<BadgeTone, { bg: string; text: string }> = {
    mint: { bg: COLORS.mintBg, text: COLORS.mintText },
    rose: { bg: COLORS.roseBg, text: COLORS.roseText },
    slate: { bg: COLORS.slateBg, text: COLORS.slateText },
    obsidian: { bg: COLORS.primary, text: COLORS.white },
    cream: { bg: COLORS.secondarySurface, text: COLORS.textPrimary },
  };
  const { bg, text } = palette[tone];
  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.badgeText, { color: text }]}>{label}</Text>
    </View>
  );
}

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
          error ? styles.inputErrorBorder : null,
          style,
        ]}
        {...rest}
      />
      {!!error && <Text style={styles.inputErrorText}>{error}</Text>}
    </View>
  );
}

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
        { backgroundColor: isError ? COLORS.roseBg : COLORS.mintBg },
      ]}
    >
      <Ionicons
        name={isError ? 'alert-circle' : 'checkmark-circle'}
        size={18}
        color={isError ? COLORS.roseText : COLORS.mintText}
      />
      <Text
        style={[
          styles.bannerText,
          { color: isError ? COLORS.roseText : COLORS.mintText },
        ]}
      >
        {message}
      </Text>
    </View>
  );
}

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
        <Text style={styles.stateSubtitle}>Loading NEXORA data...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <Card style={styles.stateCard}>
        <Ionicons name="cloud-offline-outline" size={32} color={COLORS.roseText} />
        <Text style={styles.stateTitle}>Could not load content</Text>
        <Text style={styles.stateSubtitle}>{error}</Text>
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
        <Text style={styles.stateSubtitle}>{emptySubtitle}</Text>
      </Card>
    );
  }

  return <>{children}</>;
}

/**
 * Strictly renders contact fields ONLY when permitted by the member's visibilityScope.
 */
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
        <Ionicons name="call-outline" size={16} color={COLORS.textSecondary} />
        {isPhoneVisible && phone ? (
          <Text style={styles.contactValue}>{phone}</Text>
        ) : (
          <Text style={styles.contactHidden}>Phone hidden by member privacy scope</Text>
        )}
      </View>
      <View style={styles.contactRow}>
        <Ionicons name="mail-outline" size={16} color={COLORS.textSecondary} />
        {isEmailVisible && email ? (
          <Text style={styles.contactValue}>{email}</Text>
        ) : (
          <Text style={styles.contactHidden}>Email hidden by member privacy scope</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerWrap: {
    backgroundColor: COLORS.card,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: 11,
    backgroundColor: COLORS.card,
  },
  goldAccentLine: {
    height: 2,
    backgroundColor: COLORS.accent,
    opacity: 0.55,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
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
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.primary,
  },
  brandStack: {
    alignItems: 'center',
  },
  brandMark: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  brandIconBadge: {
    width: 24,
    height: 24,
    borderRadius: 7,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: {
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: 1.8,
    color: COLORS.primary,
  },
  brandTagline: {
    fontSize: 10,
    fontStyle: 'italic',
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  bellBadge: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: '#E11D48',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: COLORS.card,
  },
  bellBadgeText: {
    color: COLORS.white,
    fontSize: 9,
    fontWeight: '800',
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.93)',
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    shadowColor: '#0F2A52',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  smokyWrap: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: '#E9EEF6',
    overflow: 'hidden',
  },
  smokeOrbNavy: {
    position: 'absolute',
    top: -90,
    left: -70,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(15, 42, 82, 0.16)',
  },
  smokeOrbGold: {
    position: 'absolute',
    top: 180,
    right: -85,
    width: 280,
    height: 280,
    borderRadius: 140,
    backgroundColor: 'rgba(242, 184, 75, 0.20)',
  },
  smokeOrbSlate: {
    position: 'absolute',
    bottom: -70,
    left: -40,
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: 'rgba(92, 118, 178, 0.18)',
  },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADII.pill,
    paddingVertical: 13,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtn: {
    backgroundColor: COLORS.secondarySurface,
    borderRadius: RADII.pill,
    paddingVertical: 11,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnDisabled: {
    opacity: 0.5,
  },
  btnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  primaryBtnText: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
  },
  secondaryBtnText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  inputGroup: {
    marginBottom: 12,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
    marginBottom: 6,
  },
  input: {
    backgroundColor: COLORS.secondarySurface,
    borderRadius: RADII.pill,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    color: COLORS.primary,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  inputMultiline: {
    borderRadius: RADII.md,
    minHeight: 88,
    textAlignVertical: 'top',
  },
  inputErrorBorder: {
    borderColor: COLORS.roseText,
  },
  inputErrorText: {
    color: COLORS.roseText,
    fontSize: 12,
    marginTop: 4,
    marginLeft: 8,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: RADII.md,
    marginBottom: 12,
  },
  bannerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
  },
  stateBox: {
    paddingVertical: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  stateCard: {
    alignItems: 'center',
    paddingVertical: 32,
    gap: 8,
  },
  stateTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.primary,
  },
  stateSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  contactBox: {
    gap: 6,
    marginTop: 8,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  contactValue: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.primary,
  },
  contactHidden: {
    fontSize: 12,
    fontStyle: 'italic',
    color: COLORS.textPlaceholder,
  },
});
