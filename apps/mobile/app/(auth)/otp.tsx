import React, { useState } from 'react';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { AuthSessionResponse } from '@nexora/shared';
import { COLORS, SPACING } from '../../src/theme/tokens';
import {
  Badge,
  BannerMessage,
  Card,
  ObsidianButton,
  PillInput,
  SecondaryButton,
} from '../../src/components/UI';
import { apiRequest } from '../../src/services/api';
import { useAuth } from '../../src/context/AuthContext';

export default function OtpScreen() {
  const params = useLocalSearchParams<{
    target?: string;
    devOtp?: string;
    homeCommunitySlug?: string;
  }>();
  const router = useRouter();
  const { setSession } = useAuth();

  const [code, setCode] = useState(params.devOtp || '');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const target = params.target || '';

  const handleVerify = async () => {
    if (code.trim().length !== 6) {
      setError('Please enter the 6-digit OTP.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const session = await apiRequest<AuthSessionResponse>('/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify({ target, code: code.trim() }),
      });
      await setSession(session);
      setSuccess('OTP verified! Setting up your workspace...');
      if (session.user.hasProfile) {
        router.replace('/(tabs)/home');
      } else {
        router.replace({
          pathname: '/(auth)/profile-setup',
          params: { homeCommunitySlug: params.homeCommunitySlug || 'bni' },
        });
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!target) return;
    setResending(true);
    setError(null);
    try {
      const res = await apiRequest<{ devOtp?: string }>('/auth/send-otp', {
        method: 'POST',
        body: JSON.stringify({ target }),
      });
      if (res.devOtp) setCode(res.devOtp);
      setSuccess('A fresh 6-digit OTP has been sent.');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setResending(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.heading}>Verify 6-Digit OTP</Text>
        <Text style={styles.sub}>
          Enter the verification code sent to {target || 'your phone'}.
        </Text>

        {!!params.devOtp && (
          <View style={{ marginBottom: 12 }}>
            <Badge label={`Dev OTP Hint: ${params.devOtp}`} tone="mint" />
          </View>
        )}

        <Card style={styles.card}>
          <BannerMessage type="error" message={error} />
          <BannerMessage type="success" message={success} />

          <PillInput
            label="6-Digit OTP *"
            placeholder="000000"
            keyboardType="number-pad"
            maxLength={6}
            value={code}
            onChangeText={setCode}
          />

          <ObsidianButton
            label="Verify & Continue"
            onPress={handleVerify}
            loading={loading}
          />
          <SecondaryButton
            label={resending ? 'Sending...' : 'Resend OTP'}
            onPress={handleResend}
            style={{ marginTop: 10 }}
          />
        </Card>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1, padding: SPACING.lg, paddingTop: 48 },
  heading: { fontSize: 26, fontWeight: '800', color: COLORS.primary },
  sub: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 6,
    marginBottom: 18,
  },
  card: { padding: 18 },
});
