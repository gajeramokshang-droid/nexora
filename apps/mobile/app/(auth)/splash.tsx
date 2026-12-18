import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../src/context/AuthContext';
import { COLORS, RADII } from '../../src/theme/tokens';

export default function SplashScreen() {
  const { user, isBootstrapping } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isBootstrapping) return;
    const timer = setTimeout(() => {
      if (!user) {
        router.replace('/(auth)/onboarding');
      } else if (!user.hasProfile) {
        router.replace('/(auth)/profile-setup');
      } else {
        router.replace('/(tabs)/home');
      }
    }, 650);
    return () => clearTimeout(timer);
  }, [isBootstrapping, user, router]);

  return (
    <View style={styles.container}>
      <View style={styles.badge}>
        <Text style={styles.badgeText}>8 COMMUNITIES • 1 BRIDGE</Text>
      </View>
      <Text style={styles.logo}>NEXORA</Text>
      <Text style={styles.tagline}>
        BNI • Business Positive • UBN • JBN • VBN • V2VBN • PBN • GSC
      </Text>
      <ActivityIndicator
        size="small"
        color={COLORS.primary}
        style={{ marginTop: 28 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
  },
  badge: {
    backgroundColor: COLORS.primary,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    paddingVertical: 6,
    marginBottom: 18,
  },
  badgeText: {
    color: COLORS.background,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.5,
  },
  logo: {
    fontSize: 40,
    fontWeight: '900',
    letterSpacing: 5,
    color: COLORS.primary,
  },
  tagline: {
    marginTop: 12,
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
});
