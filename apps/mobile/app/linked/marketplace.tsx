import React, { useCallback, useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
  BUSINESS_CATEGORIES,
  MarketplaceListingDTO,
  MarketplaceListingType,
} from '@nexora/shared';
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

type FilterType = 'ALL' | MarketplaceListingType;

export default function MarketplaceScreen() {
  const router = useRouter();
  const [typeFilter, setTypeFilter] = useState<FilterType>('ALL');
  const [query, setQuery] = useState('');
  const [listings, setListings] = useState<MarketplaceListingDTO[]>([]);
  const [selectedItem, setSelectedItem] = useState<MarketplaceListingDTO | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [formType, setFormType] = useState<MarketplaceListingType>('REQUIREMENT');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>(BUSINESS_CATEGORIES[0]);
  const [budget, setBudget] = useState('');
  const [description, setDescription] = useState('');

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadListings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams();
      if (typeFilter !== 'ALL') qs.set('type', typeFilter);
      if (query.trim()) qs.set('q', query.trim());
      const list = await apiRequest<MarketplaceListingDTO[]>(
        `/marketplace?${qs.toString()}`
      );
      setListings(list);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [typeFilter, query]);

  useEffect(() => {
    loadListings();
  }, [loadListings]);

  const handleCreate = async () => {
    if (title.trim().length < 3 || description.trim().length < 10) {
      setError('Title and description (10+ characters) are required.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await apiRequest('/marketplace', {
        method: 'POST',
        body: JSON.stringify({
          type: formType,
          title: title.trim(),
          category,
          budget: budget.trim() || undefined,
          description: description.trim(),
        }),
      });
      setSuccess(`${formType} published across all 8 communities!`);
      setCreateOpen(false);
      setTitle('');
      setBudget('');
      setDescription('');
      loadListings();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <AppHeader title="Marketplace & RFQs" showBack />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.searchPill}>
          <Ionicons name="search-outline" size={16} color={COLORS.textSecondary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search products, services, or RFQs..."
            placeholderTextColor={COLORS.textPlaceholder}
            style={styles.searchInput}
          />
        </View>

        <View style={styles.topRow}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8 }}
          >
            {(['ALL', 'PRODUCT', 'SERVICE', 'REQUIREMENT'] as FilterType[]).map(
              (t) => (
                <Pressable
                  key={t}
                  onPress={() => setTypeFilter(t)}
                  style={[styles.pill, typeFilter === t && styles.pillActive]}
                >
                  <Text
                    style={[
                      styles.pillText,
                      typeFilter === t && styles.pillTextActive,
                    ]}
                  >
                    {t === 'REQUIREMENT' ? 'RFQs' : t}
                  </Text>
                </Pressable>
              )
            )}
          </ScrollView>
          <ObsidianButton
            label="+ Post"
            onPress={() => setCreateOpen(true)}
            style={{ paddingVertical: 8, paddingHorizontal: 14 }}
          />
        </View>

        <BannerMessage type="success" message={success} />

        <StateView
          loading={loading}
          error={error}
          onRetry={loadListings}
          empty={listings.length === 0}
          emptyTitle="No listings match your filter"
        >
          <View style={{ gap: 12 }}>
            {listings.map((item) => (
              <Card key={item.id} onPress={() => setSelectedItem(item)}>
                <View style={styles.cardHeader}>
                  <Badge
                    label={item.type}
                    tone={item.type === 'REQUIREMENT' ? 'obsidian' : 'mint'}
                  />
                  {item.budget && <Badge label={item.budget} tone="cream" />}
                </View>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.meta}>
                  {item.authorName} • {item.authorBusiness} ({item.authorCommunity})
                </Text>
                <Text style={styles.desc} numberOfLines={2}>
                  {item.description}
                </Text>
              </Card>
            ))}
          </View>
        </StateView>
      </ScrollView>

      {/* Listing Details Modal */}
      <Modal visible={Boolean(selectedItem)} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <Badge label={selectedItem?.type || 'LISTING'} tone="mint" />
            <Text style={[styles.modalTitle, { marginTop: 8 }]}>
              {selectedItem?.title}
            </Text>
            <Text style={styles.meta}>
              {selectedItem?.authorName} • {selectedItem?.authorBusiness} (
              {selectedItem?.authorCommunity})
            </Text>
            {selectedItem?.budget && (
              <Text style={[styles.meta, { fontWeight: '700', marginTop: 4 }]}>
                Budget / Rate: {selectedItem.budget}
              </Text>
            )}
            <Text style={[styles.desc, { marginTop: 12 }]}>
              {selectedItem?.description}
            </Text>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
              <SecondaryButton
                label="Close"
                onPress={() => setSelectedItem(null)}
                style={{ flex: 1 }}
              />
              <ObsidianButton
                label="View Supplier Profile"
                onPress={() => {
                  const authorId = selectedItem?.authorId;
                  setSelectedItem(null);
                  if (authorId) router.push(`/linked/member/${authorId}` as never);
                }}
                style={{ flex: 2 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Create Listing / RFQ Modal */}
      <Modal visible={createOpen} animationType="slide" transparent>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Post Product, Service or RFQ</Text>
            <BannerMessage type="error" message={error} />
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
              {(['PRODUCT', 'SERVICE', 'REQUIREMENT'] as MarketplaceListingType[]).map(
                (t) => (
                  <Pressable
                    key={t}
                    onPress={() => setFormType(t)}
                    style={[styles.pill, formType === t && styles.pillActive]}
                  >
                    <Text
                      style={[
                        styles.pillText,
                        formType === t && styles.pillTextActive,
                      ]}
                    >
                      {t}
                    </Text>
                  </Pressable>
                )
              )}
            </View>
            <PillInput label="Title *" value={title} onChangeText={setTitle} />
            <PillInput
              label="Category *"
              value={category}
              onChangeText={setCategory}
            />
            <PillInput
              label="Budget / Pricing"
              placeholder="e.g., ₹2L - ₹5L"
              value={budget}
              onChangeText={setBudget}
            />
            <PillInput
              label="Description *"
              multiline
              value={description}
              onChangeText={setDescription}
            />
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <SecondaryButton
                label="Cancel"
                onPress={() => setCreateOpen(false)}
                style={{ flex: 1 }}
              />
              <ObsidianButton
                label="Publish"
                onPress={handleCreate}
                loading={submitting}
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
  searchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.secondarySurface,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 8,
    marginBottom: 12,
  },
  searchInput: { flex: 1, fontSize: 13, color: COLORS.primary },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  pill: {
    backgroundColor: COLORS.secondarySurface,
    borderRadius: RADII.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  pillActive: { backgroundColor: COLORS.primary },
  pillText: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  pillTextActive: { color: COLORS.white },
  cardHeader: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  title: { fontSize: 15, fontWeight: '800', color: COLORS.primary },
  meta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 3 },
  desc: { fontSize: 13, color: COLORS.primary, marginTop: 6, lineHeight: 19 },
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
  modalTitle: { fontSize: 18, fontWeight: '800', color: COLORS.primary, marginBottom: 8 },
});
