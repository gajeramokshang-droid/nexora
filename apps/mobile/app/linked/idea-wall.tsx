import React, { useCallback, useEffect, useState } from 'react';
import {
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { apiRequest } from '../../src/services/api';
import { COLORS, RADII, SPACING } from '../../src/theme/tokens';
import {
  AppHeader,
  Badge,
  BannerMessage,
  Card,
  ObsidianButton,
  PillInput,
  SecondaryButton,
  StateView,
} from '../../src/components/UI';

interface IdeaDTO {
  id: string;
  title: string;
  summary: string;
  topic: string;
  seeking: string | null;
  authorName: string;
  authorBusiness: string;
  authorCommunity: string;
  replies: Array<{
    id: string;
    content: string;
    authorName: string;
    authorCommunity: string;
  }>;
}

export default function IdeaWallScreen() {
  const [ideas, setIdeas] = useState<IdeaDTO[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState('Cross-Community Partnership');
  const [seeking, setSeeking] = useState('');
  const [summary, setSummary] = useState('');

  const [replyTarget, setReplyTarget] = useState<IdeaDTO | null>(null);
  const [replyText, setReplyText] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadIdeas = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await apiRequest<IdeaDTO[]>('/ideas');
      setIdeas(list);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadIdeas();
  }, [loadIdeas]);

  const handlePostIdea = async () => {
    if (title.trim().length < 4 || summary.trim().length < 10) {
      setError('Enter a clear idea title and summary (10+ characters).');
      return;
    }
    try {
      await apiRequest('/ideas', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          topic: topic.trim(),
          seeking: seeking.trim() || undefined,
          summary: summary.trim(),
        }),
      });
      setSuccess('Idea posted to the 8-Community Open Mic Wall!');
      setCreateOpen(false);
      setTitle('');
      setSeeking('');
      setSummary('');
      loadIdeas();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const handleReply = async () => {
    if (!replyTarget || !replyText.trim()) return;
    try {
      await apiRequest(`/ideas/${replyTarget.id}/reply`, {
        method: 'POST',
        body: JSON.stringify({ content: replyText.trim() }),
      });
      setSuccess('Partnership feedback posted!');
      setReplyTarget(null);
      setReplyText('');
      loadIdeas();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <AppHeader title="Idea & Collaboration Wall" showBack />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={{ marginBottom: 12 }}>
          <ObsidianButton
            label="+ Post Business Idea / Partnership Ask"
            onPress={() => setCreateOpen(true)}
          />
        </View>
        <BannerMessage type="success" message={success} />

        <StateView
          loading={loading}
          error={error}
          onRetry={loadIdeas}
          empty={ideas.length === 0}
        >
          <View style={{ gap: 12 }}>
            {ideas.map((idea) => (
              <Card key={idea.id}>
                <View style={styles.badgeRow}>
                  <Badge label={idea.topic} tone="mint" />
                  <Badge label={idea.authorCommunity} tone="obsidian" />
                </View>
                <Text style={styles.title}>{idea.title}</Text>
                <Text style={styles.meta}>
                  {idea.authorName} • {idea.authorBusiness}
                </Text>
                <Text style={styles.summary}>{idea.summary}</Text>
                {idea.seeking && (
                  <Text style={styles.seeking}>Seeking: {idea.seeking}</Text>
                )}

                {idea.replies.length > 0 && (
                  <View style={styles.repliesBox}>
                    {idea.replies.map((r) => (
                      <Text key={r.id} style={styles.replyItem}>
                        • {r.authorName} ({r.authorCommunity}): {r.content}
                      </Text>
                    ))}
                  </View>
                )}

                <SecondaryButton
                  label={`Offer Feedback (${idea.replies.length})`}
                  onPress={() => setReplyTarget(idea)}
                  style={{ marginTop: 10 }}
                />
              </Card>
            ))}
          </View>
        </StateView>
      </ScrollView>

      <Modal visible={createOpen} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Open Mic: Post Idea</Text>
            <PillInput label="Idea Title *" value={title} onChangeText={setTitle} />
            <PillInput label="Topic *" value={topic} onChangeText={setTopic} />
            <PillInput
              label="Partners / Skills Seeking"
              value={seeking}
              onChangeText={setSeeking}
            />
            <PillInput
              label="Summary *"
              multiline
              value={summary}
              onChangeText={setSummary}
            />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <SecondaryButton
                label="Cancel"
                onPress={() => setCreateOpen(false)}
                style={{ flex: 1 }}
              />
              <ObsidianButton
                label="Post Idea"
                onPress={handlePostIdea}
                style={{ flex: 2 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={Boolean(replyTarget)} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Reply to {replyTarget?.authorName}</Text>
            <PillInput
              label="Your Feedback / Offer *"
              multiline
              value={replyText}
              onChangeText={setReplyText}
            />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <SecondaryButton
                label="Cancel"
                onPress={() => setReplyTarget(null)}
                style={{ flex: 1 }}
              />
              <ObsidianButton
                label="Submit Reply"
                onPress={handleReply}
                style={{ flex: 2 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: SPACING.md, paddingBottom: 40 },
  badgeRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  title: { fontSize: 16, fontWeight: '800', color: COLORS.primary },
  meta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  summary: { fontSize: 13, color: COLORS.primary, marginTop: 6, lineHeight: 19 },
  seeking: { fontSize: 12, fontWeight: '700', color: COLORS.mintText, marginTop: 6 },
  repliesBox: {
    marginTop: 10,
    backgroundColor: COLORS.secondarySurface,
    borderRadius: RADII.md,
    padding: 10,
    gap: 4,
  },
  replyItem: { fontSize: 12, color: COLORS.primary },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(17,17,17,0.45)',
  },
  modalSheet: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: RADII.xl,
    borderTopRightRadius: RADII.xl,
    padding: SPACING.lg,
  },
  modalTitle: { fontSize: 18, fontWeight: '800', color: COLORS.primary, marginBottom: 12 },
});
