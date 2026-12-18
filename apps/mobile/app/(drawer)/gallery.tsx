import React, { useCallback, useEffect, useState } from 'react';
import {
  Image,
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
import { AppHeader, Badge, Card, StateView } from '../../src/components/UI';

interface MediaItem {
  id: string;
  type: 'photo' | 'video';
  url: string;
  caption: string;
}

interface AlbumDTO {
  id: string;
  title: string;
  community: string;
  eventDate: string;
  coverUrl: string;
  mediaItems: MediaItem[];
}

export default function GalleryScreen() {
  const [albums, setAlbums] = useState<AlbumDTO[]>([]);
  const [lightboxItem, setLightboxItem] = useState<MediaItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAlbums = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest<AlbumDTO[]>('/gallery');
      setAlbums(data);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAlbums();
  }, [loadAlbums]);

  return (
    <SafeAreaView style={styles.safe}>
      <AppHeader title="Summit & Chapter Gallery" showBack />
      <ScrollView contentContainerStyle={styles.scroll}>
        <StateView
          loading={loading}
          error={error}
          onRetry={loadAlbums}
          empty={albums.length === 0}
        >
          <View style={{ gap: 16 }}>
            {albums.map((album) => (
              <Card key={album.id}>
                <View style={styles.topRow}>
                  <Badge label={album.community} tone="obsidian" />
                  <Text style={styles.date}>{album.eventDate}</Text>
                </View>
                <Text style={styles.title}>{album.title}</Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.mediaRow}
                >
                  {(album.mediaItems || []).map((item) => (
                    <Pressable
                      key={item.id}
                      onPress={() => setLightboxItem(item)}
                      style={styles.thumbWrap}
                    >
                      <Image source={{ uri: item.url }} style={styles.thumb} />
                      <Text style={styles.caption} numberOfLines={2}>
                        {item.caption}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </Card>
            ))}
          </View>
        </StateView>
      </ScrollView>

      {/* Full-screen Lightbox */}
      <Modal
        visible={Boolean(lightboxItem)}
        animationType="fade"
        transparent
        onRequestClose={() => setLightboxItem(null)}
      >
        <View style={styles.lightbox}>
          <Pressable
            onPress={() => setLightboxItem(null)}
            style={styles.closeBtn}
          >
            <Ionicons name="close" size={24} color={COLORS.white} />
          </Pressable>
          {lightboxItem && (
            <>
              <Image
                source={{ uri: lightboxItem.url }}
                style={styles.fullImage}
                resizeMode="contain"
              />
              <Text style={styles.fullCaption}>{lightboxItem.caption}</Text>
            </>
          )}
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: SPACING.md, paddingBottom: 40 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  date: { fontSize: 12, color: COLORS.textSecondary, fontWeight: '600' },
  title: { fontSize: 16, fontWeight: '800', color: COLORS.primary, marginTop: 8 },
  mediaRow: { gap: 10, marginTop: 12 },
  thumbWrap: { width: 200 },
  thumb: {
    width: 200,
    height: 130,
    borderRadius: RADII.md,
    backgroundColor: COLORS.secondarySurface,
  },
  caption: { fontSize: 12, color: COLORS.textSecondary, marginTop: 6 },
  lightbox: {
    flex: 1,
    backgroundColor: 'rgba(17,17,17,0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  closeBtn: {
    position: 'absolute',
    top: 48,
    right: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullImage: { width: '100%', height: '65%' },
  fullCaption: {
    color: COLORS.white,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 16,
  },
});
