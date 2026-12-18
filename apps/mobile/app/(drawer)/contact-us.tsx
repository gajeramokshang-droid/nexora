import React, { useState } from 'react';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { EIGHT_COMMUNITIES } from '@nexora/shared';
import { apiRequest } from '../../src/services/api';
import { useAuth } from '../../src/context/AuthContext';
import { COLORS, RADII, SPACING } from '../../src/theme/tokens';
import {
  AppHeader,
  BannerMessage,
  Card,
  ObsidianButton,
  PillInput,
} from '../../src/components/UI';

const FAQS = [
  {
    q: 'How does Cross-Community Referral tracking work?',
    a: 'Select any verified member from BNI, Business Positive, UBN, JBN, VBN, V2VBN, PBN, or GSC. NEXORA attributes source & target communities automatically and logs TYFCB once converted.',
  },
  {
    q: 'Who can view my phone number and email?',
    a: 'Only viewers permitted by your selected Visibility Scope (Home Chapter, Home Community, or All 8 Communities).',
  },
];

export default function ContactUsScreen() {
  const { user } = useAuth();
  const [name, setName] = useState(user?.profile?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [community, setCommunity] = useState(
    user?.profile?.communityName || 'BNI'
  );
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (
      name.trim().length < 2 ||
      !email.includes('@') ||
      subject.trim().length < 3 ||
      message.trim().length < 10
    ) {
      setError('Complete name, valid email, subject, and message (10+ chars).');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await apiRequest('/contact-us', {
        method: 'POST',
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          community,
          subject: subject.trim(),
          message: message.trim(),
        }),
      });
      setSuccess(`Inquiry routed to ${community} Chapter Support Desk!`);
      setSubject('');
      setMessage('');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <AppHeader title="Contact Us & FAQ" showBack />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Card style={{ marginBottom: 14 }}>
          <Text style={styles.title}>Support & Chapter Routing</Text>
          <BannerMessage type="error" message={error} />
          <BannerMessage type="success" message={success} />

          <PillInput label="Your Name *" value={name} onChangeText={setName} />
          <PillInput
            label="Email *"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
          />

          <Text style={styles.label}>Route to Community Desk</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.commRow}
          >
            {EIGHT_COMMUNITIES.map((c) => (
              <Pressable
                key={c.slug}
                onPress={() => setCommunity(c.shortName)}
                style={[
                  styles.pill,
                  community === c.shortName && styles.pillActive,
                ]}
              >
                <Text
                  style={[
                    styles.pillText,
                    community === c.shortName && styles.pillTextActive,
                  ]}
                >
                  {c.shortName}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          <PillInput
            label="Subject *"
            placeholder="e.g., Joint Summit Booth Inquiry"
            value={subject}
            onChangeText={setSubject}
          />
          <PillInput
            label="Message *"
            placeholder="Describe your request..."
            multiline
            value={message}
            onChangeText={setMessage}
          />
          <ObsidianButton
            label="Submit Inquiry"
            onPress={handleSubmit}
            loading={submitting}
          />
        </Card>

        <Text style={styles.title}>Frequently Asked Questions</Text>
        <View style={{ gap: 10, marginTop: 8 }}>
          {FAQS.map((f) => (
            <Card key={f.q}>
              <Text style={styles.faqQ}>{f.q}</Text>
              <Text style={styles.faqA}>{f.a}</Text>
            </Card>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: SPACING.md, paddingBottom: 40 },
  title: { fontSize: 17, fontWeight: '800', color: COLORS.primary, marginBottom: 10 },
  label: { fontSize: 13, fontWeight: '700', color: COLORS.primary, marginBottom: 8 },
  commRow: { gap: 8, marginBottom: 12 },
  pill: {
    backgroundColor: COLORS.secondarySurface,
    borderRadius: RADII.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  pillActive: { backgroundColor: COLORS.primary },
  pillText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  pillTextActive: { color: COLORS.white },
  faqQ: { fontSize: 14, fontWeight: '800', color: COLORS.primary },
  faqA: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4, lineHeight: 19 },
});
