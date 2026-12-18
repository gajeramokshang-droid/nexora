import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { io, Socket } from 'socket.io-client';
import { useAuth } from '../../src/context/AuthContext';
import { apiRequest, getStoredTokens } from '../../src/services/api';
import { COLORS, RADII, SPACING } from '../../src/theme/tokens';
import {
  AppHeader,
  Badge,
  Card,
  ObsidianButton,
  StateView,
} from '../../src/components/UI';

const SOCKET_URL =
  process.env.EXPO_PUBLIC_SOCKET_URL || 'http://localhost:4000';

interface ConversationDTO {
  id: string;
  kind: string;
  title: string;
  lastMessage: string | null;
  lastSenderName: string | null;
}

interface MessageDTO {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderCommunity: string;
  content: string;
  createdAt: string;
}

interface AnnouncementDTO {
  id: string;
  title: string;
  body: string;
  authorName: string;
  pinned: boolean;
}

export default function MessagingScreen() {
  const { user } = useAuth();
  const [tab, setTab] = useState<'CHATS' | 'ANNOUNCEMENTS'>('CHATS');
  const [conversations, setConversations] = useState<ConversationDTO[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementDTO[]>([]);
  const [activeConvo, setActiveConvo] = useState<ConversationDTO | null>(null);
  const [messages, setMessages] = useState<MessageDTO[]>([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const socketRef = useRef<Socket | null>(null);

  const loadList = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [convos, anns] = await Promise.all([
        apiRequest<ConversationDTO[]>('/conversations'),
        apiRequest<AnnouncementDTO[]>('/announcements'),
      ]);
      setConversations(convos);
      setAnnouncements(anns);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadList();
  }, [loadList]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const { accessToken } = await getStoredTokens();
      if (!mounted) return;
      const socket = io(SOCKET_URL, {
        auth: { token: accessToken },
        transports: ['websocket', 'polling'],
      });
      socket.on('chat:message', (msg: MessageDTO) => {
        setMessages((prev) =>
          prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]
        );
      });
      socketRef.current = socket;
    })();

    return () => {
      mounted = false;
      socketRef.current?.disconnect();
    };
  }, []);

  const openConvo = async (convo: ConversationDTO) => {
    setActiveConvo(convo);
    socketRef.current?.emit('join:chat', convo.id);
    try {
      const msgs = await apiRequest<MessageDTO[]>(
        `/conversations/${convo.id}/messages`
      );
      setMessages(msgs);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const sendMessage = async () => {
    if (!activeConvo || !draft.trim()) return;
    const text = draft.trim();
    setDraft('');
    try {
      const created = await apiRequest<MessageDTO>(
        `/conversations/${activeConvo.id}/messages`,
        {
          method: 'POST',
          body: JSON.stringify({ content: text }),
        }
      );
      setMessages((prev) =>
        prev.some((m) => m.id === created.id) ? prev : [...prev, created]
      );
    } catch (e) {
      setError((e as Error).message);
    }
  };

  if (activeConvo) {
    return (
      <SafeAreaView style={styles.safe}>
        <AppHeader title={activeConvo.title} showBack />
        <Pressable
          onPress={() => {
            socketRef.current?.emit('leave:chat', activeConvo.id);
            setActiveConvo(null);
          }}
          style={styles.backToList}
        >
          <Text style={styles.backLink}>← Back to All Chats & Rooms</Text>
        </Pressable>

        <ScrollView contentContainerStyle={styles.chatScroll}>
          {messages.map((m) => {
            const isMine = m.senderId === user?.profile?.id;
            return (
              <View
                key={m.id}
                style={[styles.bubble, isMine ? styles.bubbleMine : styles.bubblePeer]}
              >
                <Text
                  style={[styles.senderMeta, isMine && { color: '#D6D4CE' }]}
                >
                  {m.senderName} ({m.senderCommunity})
                </Text>
                <Text style={[styles.msgText, isMine && { color: COLORS.white }]}>
                  {m.content}
                </Text>
              </View>
            );
          })}
        </ScrollView>

        <View style={styles.composer}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Write a message..."
            placeholderTextColor={COLORS.textPlaceholder}
            style={styles.composerInput}
          />
          <ObsidianButton
            label="Send"
            onPress={sendMessage}
            style={{ paddingVertical: 10, paddingHorizontal: 16 }}
          />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <AppHeader title="Messaging & Announcements" showBack />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.tabRow}>
          {(['CHATS', 'ANNOUNCEMENTS'] as const).map((t) => (
            <Pressable
              key={t}
              onPress={() => setTab(t)}
              style={[styles.pill, tab === t && styles.pillActive]}
            >
              <Text style={[styles.pillText, tab === t && styles.pillTextActive]}>
                {t === 'CHATS' ? 'Chats & Idea Rooms' : 'Announcements'}
              </Text>
            </Pressable>
          ))}
        </View>

        <StateView loading={loading} error={error} onRetry={loadList}>
          {tab === 'CHATS' ? (
            <View style={{ gap: 10 }}>
              {conversations.map((c) => (
                <Card key={c.id} onPress={() => openConvo(c)}>
                  <View style={styles.rowTop}>
                    <Text style={styles.title}>{c.title}</Text>
                    <Badge label={c.kind} tone="cream" />
                  </View>
                  <Text style={styles.meta} numberOfLines={1}>
                    {c.lastMessage || 'Tap to start real-time chat'}
                  </Text>
                </Card>
              ))}
            </View>
          ) : (
            <View style={{ gap: 10 }}>
              {announcements.map((a) => (
                <Card key={a.id}>
                  <View style={styles.rowTop}>
                    <Badge
                      label={a.pinned ? 'PINNED ANNOUNCEMENT' : 'UPDATE'}
                      tone={a.pinned ? 'obsidian' : 'mint'}
                    />
                  </View>
                  <Text style={[styles.title, { marginTop: 8 }]}>{a.title}</Text>
                  <Text style={styles.body}>{a.body}</Text>
                  <Text style={styles.meta}>Posted by {a.authorName}</Text>
                </Card>
              ))}
            </View>
          )}
        </StateView>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  scroll: { padding: SPACING.md, paddingBottom: 40 },
  tabRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  pill: {
    backgroundColor: COLORS.secondarySurface,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  pillActive: { backgroundColor: COLORS.primary },
  pillText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  pillTextActive: { color: COLORS.white },
  rowTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  title: { fontSize: 15, fontWeight: '800', color: COLORS.primary, flex: 1 },
  meta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },
  body: { fontSize: 13, color: COLORS.primary, marginTop: 6, lineHeight: 19 },
  backToList: { paddingHorizontal: SPACING.md, paddingVertical: 8 },
  backLink: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary },
  chatScroll: { padding: SPACING.md, gap: 10 },
  bubble: { maxWidth: '82%', borderRadius: RADII.md, padding: 12 },
  bubbleMine: { alignSelf: 'flex-end', backgroundColor: COLORS.primary },
  bubblePeer: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  senderMeta: { fontSize: 10, fontWeight: '700', color: COLORS.textSecondary },
  msgText: { fontSize: 14, color: COLORS.primary, marginTop: 2 },
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    gap: 8,
    backgroundColor: COLORS.card,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  composerInput: {
    flex: 1,
    backgroundColor: COLORS.secondarySurface,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: COLORS.primary,
  },
});
