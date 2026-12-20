import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { AuthSessionResponse } from '@nexora/shared';
import { COLORS, RADII, SPACING } from '../../src/theme/tokens';
import {
  BannerMessage,
  ObsidianButton,
  PillInput,
  SecondaryButton,
} from '../../src/components/UI';
import { apiRequest } from '../../src/services/api';
import { useAuth } from '../../src/context/AuthContext';

export default function LoginScreen() {
  const router = useRouter();
  const { setSession } = useAuth();

  const [identifier, setIdentifier] = useState('+919876510000');
  const [password, setPassword] = useState('');
  const [usePassword, setUsePassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleLogin = async () => {
    const trimmed = identifier.trim();
    if (trimmed.length < 4) { setError('Enter a valid phone number or email.'); return; }
    if (usePassword && password.length < 6) { setError('Password must be at least 6 characters.'); return; }

    setLoading(true); setError(null); setSuccess(null);
    try {
      const res = await apiRequest<
        AuthSessionResponse | { otpRequired: boolean; target: string; devOtp?: string }
      >('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ identifier: trimmed, ...(usePassword ? { password } : {}) }),
      });

      if ('accessToken' in res) {
        await setSession(res);
        setSuccess('Signed in! Redirecting…');
        const isAdmin =
          res.user.role === 'SUPER_ADMIN' || res.user.role === 'COMMUNITY_ADMIN';
        if (isAdmin) {
          router.replace('/admin');
        } else {
          router.replace(res.user.hasProfile ? '/(tabs)/home' : '/(auth)/profile-setup');
        }
      } else {
        setSuccess('6-digit OTP sent.');
        router.push({ pathname: '/(auth)/otp', params: { target: res.target, devOtp: res.devOtp || '' } });
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ── Hero header ─────────────────────────────── */}
          <View style={styles.heroHeader}>
            {/* Violet gradient card */}
            <View style={styles.heroBg}>
              <View style={styles.heroOrb1} />
              <View style={styles.heroOrb2} />
              <View style={styles.heroContent}>
                <View style={styles.logoBadge}>
                  <Ionicons name="people" size={18} color={COLORS.white} />
                </View>
                <Text style={styles.logoText}>NEXORA</Text>
                <Text style={styles.heroSub}>8 Business Communities. One Platform.</Text>
              </View>
            </View>
          </View>

          {/* ── Login card ───────────────────────────────── */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Welcome back 👋</Text>
            <Text style={styles.cardSub}>Sign in to your account to continue</Text>

            <BannerMessage type="error"   message={error}   />
            <BannerMessage type="success" message={success} />

            {/* Identifier */}
            <View style={styles.fieldRow}>
              <View style={styles.fieldIcon}>
                <Ionicons
                  name={identifier.startsWith('+') ? 'call-outline' : 'mail-outline'}
                  size={16}
                  color={COLORS.textSecondary}
                />
              </View>
              <PillInput
                label="Phone or Email"
                placeholder="+91 98765 10000"
                value={identifier}
                onChangeText={(t) => { setIdentifier(t); setError(null); }}
                autoCapitalize="none"
                keyboardType="email-address"
                style={styles.fieldInput}
              />
            </View>

            {usePassword && (
              <View style={styles.fieldRow}>
                <View style={styles.fieldIcon}>
                  <Ionicons name="lock-closed-outline" size={16} color={COLORS.textSecondary} />
                </View>
                <PillInput
                  label="Password"
                  placeholder="Enter your password"
                  value={password}
                  onChangeText={(t) => { setPassword(t); setError(null); }}
                  secureTextEntry
                  style={styles.fieldInput}
                />
              </View>
            )}

            <ObsidianButton
              label={usePassword ? 'Sign In' : 'Send OTP'}
              icon={usePassword ? 'arrow-forward' : 'phone-portrait-outline'}
              onPress={handleLogin}
              loading={loading}
              style={styles.cta}
            />

            {/* Divider */}
            <View style={styles.divider}>
              <View style={styles.divLine} />
              <Text style={styles.divText}>or</Text>
              <View style={styles.divLine} />
            </View>

            {/* Toggle auth mode */}
            <Pressable
              style={styles.togglePill}
              onPress={() => { setUsePassword(!usePassword); setError(null); }}
            >
              <Ionicons
                name={usePassword ? 'phone-portrait-outline' : 'lock-closed-outline'}
                size={15}
                color={COLORS.primary}
              />
              <Text style={styles.toggleText}>
                {usePassword ? 'Use 6-digit OTP instead' : 'Sign in with password instead'}
              </Text>
            </Pressable>
          </View>

          {/* ── Stats strip ──────────────────────────────── */}
          <View style={styles.statsRow}>
            {[
              { icon: 'people' as const,      v: '32+', l: 'Members'     },
              { icon: 'git-compare' as const,  v: '6',   l: 'Referrals'   },
              { icon: 'calendar' as const,     v: '3',   l: 'Events'      },
              { icon: 'star' as const,         v: '8',   l: 'Communities' },
            ].map((s) => (
              <View key={s.l} style={styles.statCard}>
                <View style={styles.statIcon}>
                  <Ionicons name={s.icon} size={14} color={COLORS.primary} />
                </View>
                <Text style={styles.statVal}>{s.v}</Text>
                <Text style={styles.statLabel}>{s.l}</Text>
              </View>
            ))}
          </View>

          {/* ── Footer ───────────────────────────────────── */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>New to NEXORA?</Text>
            <SecondaryButton
              label="Create Account & Choose Community"
              icon="person-add-outline"
              onPress={() => router.push('/(auth)/register')}
            />
            <Pressable style={styles.learnBtn} onPress={() => router.push('/(auth)/onboarding')}>
              <Text style={styles.learnText}>Learn how NEXORA works →</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  portalToggle: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    borderRadius: RADII.md,
    padding: 4,
    marginBottom: 14,
  },
  portalBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: RADII.sm ?? 8,
    alignItems: 'center',
  },
  portalBtnActive: {
    backgroundColor: COLORS.primary,
  },
  portalBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  portalBtnTextActive: {
    color: '#fff',
  },
  flex: { flex: 1 },
  scroll: { paddingBottom: 48 },

  /* Hero header */
  heroHeader: { marginBottom: 24 },
  heroBg: {
    backgroundColor: COLORS.primary,
    paddingTop: 52,
    paddingBottom: 44,
    paddingHorizontal: SPACING.lg,
    overflow: 'hidden',
    position: 'relative',
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  heroOrb1: {
    position: 'absolute', top: -60, right: -60,
    width: 220, height: 220, borderRadius: 110,
    backgroundColor: 'rgba(255,255,255,0.10)',
  },
  heroOrb2: {
    position: 'absolute', bottom: -40, left: -30,
    width: 180, height: 180, borderRadius: 90,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  heroContent: { gap: 10, alignItems: 'flex-start' },
  logoBadge: {
    width: 48, height: 48, borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.20)',
    alignItems: 'center', justifyContent: 'center',
  },
  logoText: {
    fontSize: 28, fontWeight: '900',
    letterSpacing: 2.5, color: COLORS.white,
  },
  heroSub: {
    fontSize: 14, color: 'rgba(255,255,255,0.80)',
    fontWeight: '500',
  },

  /* Card */
  card: {
    backgroundColor: COLORS.white,
    marginHorizontal: SPACING.md,
    borderRadius: RADII.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: '#7C4DFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.10,
    shadowRadius: 16,
    elevation: 6,
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 22, fontWeight: '800',
    color: COLORS.textPrimary, marginBottom: 4,
  },
  cardSub: {
    fontSize: 13.5, color: COLORS.textSecondary,
    marginBottom: 18, lineHeight: 19,
  },

  /* Fields */
  fieldRow: { position: 'relative' },
  fieldIcon: {
    position: 'absolute', right: 14, bottom: 26, zIndex: 1,
  },
  fieldInput: { paddingRight: 42 },

  /* CTA */
  cta: { marginTop: 4 },

  /* Divider */
  divider: {
    flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 14,
  },
  divLine: { flex: 1, height: 1, backgroundColor: COLORS.border },
  divText: { fontSize: 12, color: COLORS.textPlaceholder, fontWeight: '600' },

  /* Toggle */
  togglePill: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 11, paddingHorizontal: 16,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.primarySoft,
    borderWidth: 1, borderColor: `${COLORS.primary}25`,
  },
  toggleText: { fontSize: 13, fontWeight: '600', color: COLORS.primary },

  /* Stats strip */
  statsRow: {
    flexDirection: 'row', gap: 8,
    paddingHorizontal: SPACING.md,
    marginBottom: 20,
  },
  statCard: {
    flex: 1, backgroundColor: COLORS.white,
    borderRadius: RADII.md, borderWidth: 1, borderColor: COLORS.border,
    paddingVertical: 11, alignItems: 'center', gap: 3,
    shadowColor: '#7C4DFF', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06, shadowRadius: 6, elevation: 2,
  },
  statIcon: {
    width: 28, height: 28, borderRadius: 9,
    backgroundColor: COLORS.primarySoft,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 2,
  },
  statVal: { fontSize: 15, fontWeight: '900', color: COLORS.primary },
  statLabel: { fontSize: 9.5, fontWeight: '600', color: COLORS.textSecondary },

  /* Footer */
  footer: {
    paddingHorizontal: SPACING.md, gap: 10,
  },
  footerText: {
    textAlign: 'center', fontSize: 13,
    color: COLORS.textSecondary, fontWeight: '500',
  },
  learnBtn: { alignItems: 'center', paddingVertical: 6 },
  learnText: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
});
