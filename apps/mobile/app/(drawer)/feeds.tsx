import React, { useCallback, useEffect, useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FeedPostDTO } from '@nexora/shared';
import { apiRequest } from '../../src/services/api';
import { useAuth } from '../../src/context/AuthContext';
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

interface FeedCommentDTO {
  id: string;
  content: string;
  authorName: string;
  authorCommunity: string;
}

export default function FeedsScreen() {
  const { setQuickActionOpen } = useAuth();
  const [posts, setPosts] = useState<FeedPostDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [commentPostId, setCommentPostId] = useState<string | null>(null);
  const [comments, setComments] = useState<FeedCommentDTO[]>([]);
  const [commentInput, setCommentInput] = useState('');

  const loadFeeds = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await apiRequest<FeedPostDTO[]>('/feeds');
      setPosts(list);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFeeds();
  }, [loadFeeds]);

  const handleLike = async (postId: string) => {
    try {
      const res = await apiRequest<{ liked: boolean; likes: number }>(
        `/feeds/${postId}/like`,
        { method: 'POST' }
      );
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId ? { ...p, likedByMe: res.liked, likes: res.likes } : p
        )
      );
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const handleBookmark = async (postId: string) => {
    try {
      const res = await apiRequest<{ bookmarked: boolean }>(
        `/feeds/${postId}/bookmark`,
        { method: 'POST' }
      );
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId ? { ...p, bookmarkedByMe: res.bookmarked } : p
        )
      );
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const openComments = async (postId: string) => {
    setCommentPostId(postId);
    try {
      const list = await apiRequest<FeedCommentDTO[]>(`/feeds/${postId}/comments`);
      setComments(list);
    } catch {
      setComments([]);
    }
  };

  const submitComment = async () => {
    if (!commentPostId || !commentInput.trim()) return;
    try {
      const created = await apiRequest<FeedCommentDTO>(
        `/feeds/${commentPostId}/comment`,
        {
          method: 'POST',
          body: JSON.stringify({ content: commentInput.trim() }),
        }
      );
      setComments((prev) => [...prev, created]);
      setCommentInput('');
      setFeedback('Comment added!');
      loadFeeds();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const handleShare = async (post: FeedPostDTO) => {
    try {
      await Share.share({
        message: `${post.authorName} (${post.authorCommunity}) on NEXORA: ${post.caption}`,
      });
    } catch {
      // ignore cancelled share
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <AppHeader title="Community Feeds" showBack />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.topAction}>
          <ObsidianButton
            label="+ Share Business Win"
            onPress={() => setQuickActionOpen(true, 'FEED')}
          />
        </View>
        <BannerMessage type="success" message={feedback} />

        <StateView
          loading={loading}
          error={error}
          onRetry={loadFeeds}
          empty={posts.length === 0}
          emptyTitle="No feed posts yet"
        >
          <View style={{ gap: 16 }}>
            {posts.map((post) => (
              <Card key={post.id} style={styles.postCard}>
                <View style={styles.authorRow}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                      {post.authorName.slice(0, 2).toUpperCase()}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.authorName}>{post.authorName}</Text>
                    <Text style={styles.authorMeta}>
                      {post.authorBusiness} • {post.authorCommunity}
                    </Text>
                  </View>
                  <Badge label={post.authorCommunity} tone="cream" />
                </View>

                {post.imageUrl && (
                  <Image
                    source={{ uri: post.imageUrl }}
                    style={styles.postImage}
                    resizeMode="cover"
                  />
                )}

                <View style={styles.actionsBar}>
                  <View style={styles.leftActions}>
                    <Pressable
                      onPress={() => handleLike(post.id)}
                      style={styles.iconAction}
                    >
                      <Ionicons
                        name={post.likedByMe ? 'heart' : 'heart-outline'}
                        size={22}
                        color={post.likedByMe ? COLORS.roseText : COLORS.primary}
                      />
                      <Text style={styles.countText}>{post.likes}</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => openComments(post.id)}
                      style={styles.iconAction}
                    >
                      <Ionicons
                        name="chatbubble-outline"
                        size={20}
                        color={COLORS.primary}
                      />
                      <Text style={styles.countText}>{post.commentCount}</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => handleShare(post)}
                      style={styles.iconAction}
                    >
                      <Ionicons
                        name="paper-plane-outline"
                        size={20}
                        color={COLORS.primary}
                      />
                    </Pressable>
                  </View>
                  <Pressable onPress={() => handleBookmark(post.id)}>
                    <Ionicons
                      name={post.bookmarkedByMe ? 'bookmark' : 'bookmark-outline'}
                      size={21}
                      color={COLORS.primary}
                    />
                  </Pressable>
                </View>

                <Text style={styles.caption}>{post.caption}</Text>
                {post.hashtags.length > 0 && (
                  <Text style={styles.hashtags}>{post.hashtags.join(' ')}</Text>
                )}
              </Card>
            ))}
          </View>
        </StateView>
      </ScrollView>

      <Modal visible={Boolean(commentPostId)} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Comments</Text>
            <ScrollView style={{ maxHeight: 260, marginBottom: 12 }}>
              {comments.length === 0 ? (
                <Text style={styles.authorMeta}>
                  No comments yet. Be the first to congratulate!
                </Text>
              ) : (
                comments.map((c) => (
                  <View key={c.id} style={styles.commentRow}>
                    <Text style={styles.authorName}>
                      {c.authorName} ({c.authorCommunity})
                    </Text>
                    <Text style={styles.caption}>{c.content}</Text>
                  </View>
                ))
              )}
            </ScrollView>
            <PillInput
              placeholder="Write a comment..."
              value={commentInput}
              onChangeText={setCommentInput}
            />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <SecondaryButton
                label="Close"
                onPress={() => setCommentPostId(null)}
                style={{ flex: 1 }}
              />
              <ObsidianButton
                label="Post"
                onPress={submitComment}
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
  topAction: { marginBottom: 12 },
  postCard: { padding: 14 },
  authorRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: COLORS.white, fontSize: 12, fontWeight: '800' },
  authorName: { fontSize: 14, fontWeight: '800', color: COLORS.primary },
  authorMeta: { fontSize: 11, color: COLORS.textSecondary },
  postImage: {
    width: '100%',
    height: 220,
    borderRadius: RADII.md,
    backgroundColor: COLORS.secondarySurface,
    marginBottom: 10,
  },
  actionsBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  leftActions: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  iconAction: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  countText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  caption: { fontSize: 13, color: COLORS.primary, lineHeight: 19 },
  hashtags: { fontSize: 12, color: COLORS.mintText, fontWeight: '700', marginTop: 6 },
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
  modalTitle: { fontSize: 18, fontWeight: '800', color: COLORS.primary, marginBottom: 10 },
  commentRow: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
});
