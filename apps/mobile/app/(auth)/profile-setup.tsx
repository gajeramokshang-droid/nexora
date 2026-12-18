import React, { useEffect, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  AuthSessionResponse,
  BUSINESS_CATEGORIES,
  CommunityDTO,
  VisibilityScope,
} from '@nexora/shared';
import { COLORS, RADII, SPACING } from '../../src/theme/tokens';
import {
  BannerMessage,
  Card,
  ObsidianButton,
  PillInput,
} from '../../src/components/UI';
import { apiRequest } from '../../src/services/api';
import { useAuth } from '../../src/context/AuthContext';

const SCOPES: Array<{ value: VisibilityScope; label: string; desc: string }> = [
  {
    value: VisibilityScope.HOME_CHAPTER,
    label: 'Home Chapter',
    desc: 'Only your immediate chapter members',
  },
  {
    value: VisibilityScope.HOME_COMMUNITY,
    label: 'Home Community',
    desc: 'All chapters in your home network',
  },
  {
    value: VisibilityScope.ALL_COMMUNITIES,
    label: 'All 8 Communities',
    desc: 'Verified members across NEXORA',
  },
];

export default function ProfileSetupScreen() {
  const params = useLocalSearchParams<{ homeCommunitySlug?: string }>();
  const router = useRouter();
  const { setSession } = useAuth();

  const [communities, setCommunities] = useState<CommunityDTO[]>([]);
  const [selectedCommunityId, setSelectedCommunityId] = useState('');
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [category, setCategory] = useState<string>(BUSINESS_CATEGORIES[0]);
  const [city, setCity] = useState('Mumbai');
  const [servicesText, setServicesText] = useState('');
  const [phoneScope, setPhoneScope] = useState<VisibilityScope>(
    VisibilityScope.HOME_COMMUNITY
  );
  const [emailScope, setEmailScope] = useState<VisibilityScope>(
    VisibilityScope.ALL_COMMUNITIES
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<CommunityDTO[]>('/communities')
      .then((list) => {
        setCommunities(list);
        const preferred =
          list.find((c) => c.slug === params.homeCommunitySlug) || list[0];
        if (preferred) setSelectedCommunityId(preferred.id);
      })
      .catch(() => {});
  }, [params.homeCommunitySlug]);

  const handleSubmit = async () => {
    const services = servicesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (fullName.trim().length < 2 || businessName.trim().length < 2) {
      setError('Full name and business name are required.');
      return;
    }
    if (city.trim().length < 2 || services.length === 0) {
      setError('Enter your city and at least one service (comma-separated).');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const session = await apiRequest<AuthSessionResponse>(
        '/auth/profile-setup',
        {
          method: 'POST',
          body: JSON.stringify({
            communityId: selectedCommunityId || undefined,
            fullName: fullName.trim(),
            businessName: businessName.trim(),
            category,
            city: city.trim(),
            services,
            phoneVisibleScope: phoneScope,
            emailVisibleScope: emailScope,
          }),
        }
      );
      await setSession(session);
      router.replace('/(tabs)/home');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.heading}>Business & Privacy Setup</Text>
        <Text style={styles.sub}>
          Complete your Network Passport and choose who can view your phone and email.
        </Text>

        <Card style={styles.card}>
          <BannerMessage type="error" message={error} />

          {communities.length > 0 && (
            <>
              <Text style={styles.label}>Home Community</Text>
              <View style={styles.chipsWrap}>
                {communities.map((c) => {
                  const active = c.id === selectedCommunityId;
                  return (
                    <Pressable
                      key={c.id}
                      onPress={() => setSelectedCommunityId(c.id)}
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          active && styles.chipTextActive,
                        ]}
                      >
                        {c.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </>
          )}

          <PillInput
            label="Full Name *"
            placeholder="e.g., Aarav Mehta"
            value={fullName}
            onChangeText={setFullName}
          />
          <PillInput
            label="Business Name *"
            placeholder="e.g., Mehta Systems Pvt Ltd"
            value={businessName}
            onChangeText={setBusinessName}
          />

          <Text style={styles.label}>Business Category *</Text>
          <View style={styles.chipsWrap}>
            {BUSINESS_CATEGORIES.map((cat) => {
              const active = cat === category;
              return (
                <Pressable
                  key={cat}
                  onPress={() => setCategory(cat)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text
                    style={[styles.chipText, active && styles.chipTextActive]}
                  >
                    {cat}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <PillInput
            label="City *"
            placeholder="Mumbai"
            value={city}
            onChangeText={setCity}
          />
          <PillInput
            label="Services Offered (comma-separated) *"
            placeholder="Cloud ERP, Custom Mobile Apps, IT Consulting"
            value={servicesText}
            onChangeText={setServicesText}
          />

          <Text style={styles.label}>Phone Number Visibility</Text>
          <View style={styles.scopeList}>
            {SCOPES.map((s) => (
              <Pressable
                key={s.value}
                onPress={() => setPhoneScope(s.value)}
                style={[
                  styles.scopeOption,
                  phoneScope === s.value && styles.scopeOptionActive,
                ]}
              >
                <Text
                  style={[
                    styles.scopeTitle,
                    phoneScope === s.value && { color: COLORS.white },
                  ]}
                >
                  {s.label}
                </Text>
                <Text
                  style={[
                    styles.scopeDesc,
                    phoneScope === s.value && { color: '#D6D4CE' },
                  ]}
                >
                  {s.desc}
                </Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>Email Visibility</Text>
          <View style={styles.scopeList}>
            {SCOPES.map((s) => (
              <Pressable
                key={s.value}
                onPress={() => setEmailScope(s.value)}
                style={[
                  styles.scopeOption,
                  emailScope === s.value && styles.scopeOptionActive,
                ]}
              >
                <Text
                  style={[
                    styles.scopeTitle,
                    emailScope === s.value && { color: COLORS.white },
                  ]}
                >
                  {s.label}
                </Text>
              </Pressable>
            ))}
          </View>

          <ObsidianButton
            label="Complete Setup & Enter NEXORA"
            onPress={handleSubmit}
            loading={loading}
            style={{ marginTop: 14 }}
          />
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: SPACING.lg, paddingBottom: 40 },
  heading: { fontSize: 24, fontWeight: '800', color: COLORS.primary },
  sub: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 4,
    marginBottom: 16,
  },
  card: { padding: 18 },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: 8,
    marginBottom: 8,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  chip: {
    backgroundColor: COLORS.secondarySurface,
    borderRadius: RADII.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  chipActive: { backgroundColor: COLORS.primary },
  chipText: { fontSize: 12, fontWeight: '600', color: COLORS.primary },
  chipTextActive: { color: COLORS.white },
  scopeList: { gap: 8, marginBottom: 12 },
  scopeOption: {
    backgroundColor: COLORS.secondarySurface,
    borderRadius: RADII.md,
    padding: 12,
  },
  scopeOptionActive: { backgroundColor: COLORS.primary },
  scopeTitle: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  scopeDesc: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
});
