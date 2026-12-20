import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { EIGHT_COMMUNITIES } from '@nexora/shared';
import { COLORS, RADII, SPACING } from '../../src/theme/tokens';
import {
  BannerMessage,
  Card,
  ObsidianButton,
  PillInput,
  SecondaryButton,
} from '../../src/components/UI';
import { apiRequest } from '../../src/services/api';

export default function RegisterScreen() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [homeCommunitySlug, setHomeCommunitySlug] = useState<string>('bni');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRegister = async () => {
    if (phone.trim().length < 8) {
      setError('Enter a valid phone number (at least 8 digits).');
      return;
    }
    if (email.trim() && !email.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    if (password && password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const res = await apiRequest<{
        target: string;
        devOtp?: string;
        homeCommunitySlug?: string;
      }>('/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          phone: phone.trim(),
          email: email.trim() || undefined,
          password: password || undefined,
          homeCommunitySlug,
        }),
      });

      router.push({
        pathname: '/(auth)/otp',
        params: {
          target: res.target,
          devOtp: res.devOtp || '',
          homeCommunitySlug,
        },
      });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.brand}>NEXORA</Text>
        <Text style={styles.heading}>Create Your Account</Text>
        <Text style={styles.sub}>
          Select your Home Community from the 8 independent networks. You can collaborate across all 8 once verified.
        </Text>

        <Card style={styles.card}>
          <BannerMessage type="error" message={error} />

          <PillInput
            label="Phone Number *"
            placeholder="+91 98765 43210"
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
          />
          <PillInput
            label="Business Email (optional)"
            placeholder="founder@business.in"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />
          <PillInput
            label="Password (optional if using OTP)"
            placeholder="Minimum 6 characters"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          <Text style={styles.label}>Select Home Community *</Text>
          <View style={styles.commGrid}>
            {EIGHT_COMMUNITIES.map((c) => {
              const selected = homeCommunitySlug === c.slug;
              return (
                <Pressable
                  key={c.slug}
                  onPress={() => setHomeCommunitySlug(c.slug)}
                  style={[styles.commPill, selected && styles.commPillSelected]}
                >
                  <Text
                    style={[
                      styles.commPillText,
                      selected && styles.commPillTextSelected,
                    ]}
                  >
                    {c.shortName}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <ObsidianButton
            label="Continue to OTP Verification"
            onPress={handleRegister}
            loading={loading}
            style={{ marginTop: 14 }}
          />
        </Card>

        <View style={{ marginTop: 18 }}>
          <SecondaryButton
            label="Back to Sign In"
            onPress={() => router.back()}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: SPACING.lg, paddingTop: 28 },
  brand: {
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 3,
    color: COLORS.primary,
    marginBottom: 10,
  },
  heading: { fontSize: 26, fontWeight: '800', color: COLORS.primary },
  sub: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 6,
    marginBottom: 18,
    lineHeight: 19,
  },
  card: { padding: 18 },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: 4,
    marginBottom: 8,
  },
  commGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  commPill: {
    backgroundColor: COLORS.secondarySurface,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  commPillSelected: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  commPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  commPillTextSelected: {
    color: COLORS.white,
  },
});
