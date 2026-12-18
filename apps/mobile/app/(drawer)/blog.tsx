import React, { useCallback, useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { apiRequest } from '../../src/services/api';
import { COLORS, RADII, SPACING } from '../../src/theme/tokens';
import {
  AppHeader,
  Badge,
  Card,
  ObsidianButton,
  StateView,
} from '../../src/components/UI';

interface BlogDTO {
  id: string;
  title: string;
  category: string;
  authorName: string;
  readMinutes: number;
  excerpt: string;
  content: string;
}

export default function BlogScreen() {
  const [blogs, setBlogs] = useState<BlogDTO[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [bookmarks, setBookmarks] = useState<Record<string, boolean>>({});
  const [activePost, setActivePost] = useState<BlogDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadBlogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest<BlogDTO[]>('/blogs');
      setBlogs(data);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBlogs();
  }, [loadBlogs]);

  const categories = ['All', ...Array.from(new Set(blogs.map((b) => b.category)))];
  const filtered =
    selectedCategory === 'All'
      ? blogs
      : blogs.filter((b) => b.category === selectedCategory);

  return (
    <SafeAreaView style={styles.safe}>
      <AppHeader title="Blog & Insights" showBack />
      <ScrollView contentContainerStyle={styles.scroll}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.catRow}
        >
          {categories.map((cat) => (
            <Pressable
              key={cat}
              onPress={() => setSelectedCategory(cat)}
              style={[styles.pill, selectedCategory === cat && styles.pillActive]}
            >
              <Text
                style={[
                  styles.pillText,
                  selectedCategory === cat && styles.pillTextActive,
                ]}
              >
                {cat}
              </Text>
            </Pressable>
          ))}
        </ScrollView>

        <StateView
          loading={loading}
          error={error}
          onRetry={loadBlogs}
          empty={filtered.length === 0}
        >
          <View style={{ gap: 12 }}>
            {filtered.map((b) => {
              const saved = Boolean(bookmarks[b.id]);
              return (
                <Card key={b.id} onPress={() => setActivePost(b)}>
                  <View style={styles.topRow}>
                    <Badge label={b.category} tone="mint" />
                    <Pressable
                      onPress={() =>
                        setBookmarks((prev) => ({ ...prev, [b.id]: !saved }))
                      }
                    >
                      <Ionicons
                        name={saved ? 'bookmark' : 'bookmark-outline'}
                        size={20}
                        color={COLORS.primary}
                      />
                    </Pressable>
                  </View>
                  <Text style={styles.title}>{b.title}</Text>
                  <Text style={styles.excerpt}>{b.excerpt}</Text>
                  <Text style={styles.meta}>
                    {b.authorName} • {b.readMinutes} min read
                  </Text>
                </Card>
              );
            })}
          </View>
        </StateView>
      </ScrollView>

      <Modal visible={Boolean(activePost)} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <Text style={styles.title}>{activePost?.title}</Text>
            <Text style={styles.meta}>
              {activePost?.authorName} • {activePost?.readMinutes} min read
            </Text>
            <ScrollView style={{ maxHeight: 360, marginTop: 12 }}>
              <Text style={styles.content}>{activePost?.content}</Text>
            </ScrollView>
            <ObsidianButton
              label="Close Article"
              onPress={() => setActivePost(null)}
              style={{ marginTop: 14 }}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: SPACING.md, paddingBottom: 40 },
  catRow: { gap: 8, marginBottom: 14 },
  pill: {
    backgroundColor: COLORS.secondarySurface,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  pillActive: { backgroundColor: COLORS.primary },
  pillText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  pillTextActive: { color: COLORS.white },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: { fontSize: 16, fontWeight: '800', color: COLORS.primary },
  excerpt: { fontSize: 13, color: COLORS.textSecondary, marginTop: 6, lineHeight: 19 },
  meta: { fontSize: 11, color: COLORS.textSecondary, marginTop: 8, fontWeight: '600' },
  content: { fontSize: 14, color: COLORS.primary, lineHeight: 22 },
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
});
