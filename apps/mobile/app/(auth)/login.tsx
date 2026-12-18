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
import { useRouter } from 'expo-router';
import { AuthSessionResponse } from '@nexora/shared';
import { COLORS, SPACING } from '../../src/theme/tokens';
import {
  BannerMessage,
  Card,
  ObsidianButton,
  PillInput,
  SecondaryButton,
} from '../../src/components/UI';
import { apiRequest } from '../../src/services/api';
import { DEMO_SESSION } from '../../src/services/demoData';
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
    if (trimmed.length < 4) {
      setError('Enter a valid phone number or email address.');
      return;
    }
    if (usePassword && password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await apiRequest<
        AuthSessionResponse | { otpRequired: boolean; target: string; devOtp?: string }
      >('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          identifier: trimmed,
          ...(usePassword ? { password } : {}),
        }),
      });

      if ('accessToken' in res) {
        await setSession(res);
        setSuccess('Signed in! Redirecting...');
        router.replace(res.user.hasProfile ? '/(tabs)/home' : '/(auth)/profile-setup');
      } else {
        setSuccess('6-digit OTP sent to your phone.');
        router.push({
          pathname: '/(auth)/otp',
          params: {
            target: res.target,
            devOtp: res.devOtp || '',
          },
        });
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scroll}>
          <Text style={styles.brand}>NEXORA</Text>
          <Text style={styles.heading}>Welcome back</Text>
          <Text style={styles.sub}>
            Sign in with your registered phone or email to access all 8 networking communities.
          </Text>

          <Card style={styles.card}>
            <BannerMessage type="error" message={error} />
            <BannerMessage type="success" message={success} />

            <PillInput
              label="Phone or Email *"
              placeholder="+91 98765 10000 or name@company.com"
              value={identifier}
              onChangeText={setIdentifier}
              autoCapitalize="none"
            />

            {usePassword && (
              <PillInput
                label="Password *"
                placeholder="Enter your password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
            )}

            <ObsidianButton
              label={usePassword ? 'Sign In with Password' : 'Send 6-Digit OTP'}
              onPress={handleLogin}
              loading={loading}
              style={{ marginTop: 6 }}
            />

            <Pressable
              onPress={() => {
                setUsePassword(!usePassword);
                setError(null);
              }}
              style={styles.toggleMode}
            >
              <Text style={styles.toggleText}>
                {usePassword ? 'Use 6-Digit OTP instead' : 'Sign in with password instead'}
              </Text>
            </Pressable>
          </Card>

          <View style={styles.footer}>
            <Text style={styles.footerText}>New to NEXORA?</Text>
            <SecondaryButton
              label="Create Account & Choose Home Community"
              onPress={() => router.push('/(auth)/register')}
            />
            <SecondaryButton
              label="Preview App in Demo Mode (All 8 Communities)"
              onPress={async () => {
                await setSession(DEMO_SESSION);
                router.replace('/(tabs)/home');
              }}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: SPACING.lg, paddingTop: 36 },
  brand: {
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 3,
    color: COLORS.primary,
    marginBottom: 14,
  },
  heading: {
    fontSize: 28,
    fontWeight: '800',
    color: COLORS.primary,
  },
  sub: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 6,
    marginBottom: 20,
    lineHeight: 20,
  },
  card: { padding: 18 },
  toggleMode: { alignItems: 'center', marginTop: 14 },
  toggleText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textDecorationLine: 'underline',
  },
  footer: { marginTop: 24, gap: 10 },
  footerText: {
    textAlign: 'center',
    fontSize: 13,
    color: COLORS.textSecondary,
  },
});
