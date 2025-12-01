/**
 * ZENITH - Yoga Library Screen
 * Browse yoga asanas with instructions and tutorials
 */

import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import {
  AlertTriangle,
  ArrowLeft,
  ChevronDown,
  Clock,
  Flower2,
  Heart,
  Play,
  Search,
  X,
} from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import { useYogaLibrary } from '@/hooks/usePhysicalHealthV2';
import {
  YogaAsana,
  YogaCategory,
  DifficultyLevel,
  YOGA_CATEGORIES,
  getYogaCategoryConfig,
} from '@/lib/database.types';

const DIFFICULTY_COLORS = {
  beginner: '#10B981',
  intermediate: '#F59E0B',
  advanced: '#EF4444',
};

export default function YogaLibraryScreen() {
  const { colors, zenith } = useTheme();
  const router = useRouter();

  const { asanas, groupedByCategory, loading, refresh, searchAsanas, getAsana } = useYogaLibrary();

  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<YogaAsana[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<YogaCategory | null>(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedAsana, setSelectedAsana] = useState<YogaAsana | null>(null);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }, [refresh]);

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (query.trim().length >= 2) {
      setIsSearching(true);
      const results = await searchAsanas(query);
      setSearchResults(results);
      setIsSearching(false);
    } else {
      setSearchResults([]);
    }
  };

  const openAsanaDetail = async (asana: YogaAsana) => {
    setSelectedAsana(asana);
    setDetailModalVisible(true);
  };

  const displayAsanas = searchQuery.trim().length >= 2 ? searchResults : asanas;
  const filteredAsanas = selectedCategory
    ? displayAsanas.filter((a) => a.category === selectedCategory)
    : displayAsanas;

  const getDifficultyLabel = (difficulty: DifficultyLevel) => {
    return difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
  };

  const formatDuration = (seconds?: number) => {
    if (!seconds) return null;
    if (seconds < 60) return `${seconds}s`;
    return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={[styles.backButton, { backgroundColor: colors.iconBg }]}
        >
          <ArrowLeft size={22} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Yoga Library</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            {asanas.length} asanas available
          </Text>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={[styles.searchBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Search size={18} color={colors.textSecondary} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            value={searchQuery}
            onChangeText={handleSearch}
            placeholder="Search asanas..."
            placeholderTextColor={colors.textSecondary}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => handleSearch('')}>
              <X size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Category Filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
        contentContainerStyle={styles.filterContent}
      >
        <TouchableOpacity
          onPress={() => setSelectedCategory(null)}
          style={[
            styles.filterChip,
            {
              backgroundColor: selectedCategory === null ? '#8B5CF6' : colors.card,
              borderColor: selectedCategory === null ? '#8B5CF6' : colors.border,
            }
          ]}
        >
          <Text
            style={[
              styles.filterChipText,
              { color: selectedCategory === null ? '#FFFFFF' : colors.text }
            ]}
          >
            All
          </Text>
        </TouchableOpacity>
        {YOGA_CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat.id}
            onPress={() => setSelectedCategory(cat.id)}
            style={[
              styles.filterChip,
              {
                backgroundColor: selectedCategory === cat.id ? cat.color : colors.card,
                borderColor: selectedCategory === cat.id ? cat.color : colors.border,
              }
            ]}
          >
            <Text
              style={[
                styles.filterChipText,
                { color: selectedCategory === cat.id ? '#FFFFFF' : colors.text }
              ]}
            >
              {cat.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.tint} />
        }
      >
        {loading && !refreshing ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#8B5CF6" />
          </View>
        ) : isSearching ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color="#8B5CF6" />
            <Text style={[styles.searchingText, { color: colors.textSecondary }]}>Searching...</Text>
          </View>
        ) : filteredAsanas.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Flower2 size={48} color={colors.textSecondary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              {searchQuery ? 'No asanas found' : 'No asanas available'}
            </Text>
          </View>
        ) : (
          filteredAsanas.map((asana) => (
            <TouchableOpacity
              key={asana.id}
              onPress={() => openAsanaDetail(asana)}
              style={[styles.asanaCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <View style={styles.asanaHeader}>
                <View style={[styles.asanaIcon, { backgroundColor: getYogaCategoryConfig(asana.category).color + '15' }]}>
                  <Flower2 size={20} color={getYogaCategoryConfig(asana.category).color} />
                </View>
                <View style={styles.asanaInfo}>
                  <Text style={[styles.asanaName, { color: colors.text }]}>{asana.name}</Text>
                  {asana.sanskrit_name && (
                    <Text style={[styles.sanskritName, { color: colors.textSecondary }]}>
                      {asana.sanskrit_name}
                    </Text>
                  )}
                  <View style={styles.asanaMeta}>
                    <View style={[styles.difficultyBadge, { backgroundColor: DIFFICULTY_COLORS[asana.difficulty] + '20' }]}>
                      <Text style={[styles.difficultyText, { color: DIFFICULTY_COLORS[asana.difficulty] }]}>
                        {getDifficultyLabel(asana.difficulty)}
                      </Text>
                    </View>
                    <Text style={[styles.categoryText, { color: colors.textSecondary }]}>
                      {getYogaCategoryConfig(asana.category).label}
                    </Text>
                    {asana.duration_seconds && (
                      <View style={styles.durationBadge}>
                        <Clock size={12} color={colors.textSecondary} />
                        <Text style={[styles.durationText, { color: colors.textSecondary }]}>
                          {formatDuration(asana.duration_seconds)}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>
                <ChevronDown size={20} color={colors.textSecondary} />
              </View>
              <Text style={[styles.asanaDescription, { color: colors.textSecondary }]} numberOfLines={2}>
                {asana.description}
              </Text>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* Asana Detail Modal */}
      <Modal visible={detailModalVisible} animationType="slide">
        <SafeAreaView style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          <View style={styles.modalHeader}>
            <TouchableOpacity
              onPress={() => setDetailModalVisible(false)}
              style={[styles.backButton, { backgroundColor: colors.iconBg }]}
            >
              <X size={22} color={colors.text} />
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: colors.text }]} numberOfLines={1}>
              {selectedAsana?.name}
            </Text>
            <View style={{ width: 44 }} />
          </View>

          {selectedAsana && (
            <ScrollView contentContainerStyle={styles.modalContent}>
              {/* Asana Info */}
              <View style={[styles.detailCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.detailHeader}>
                  <View style={[styles.largeIcon, { backgroundColor: getYogaCategoryConfig(selectedAsana.category).color + '15' }]}>
                    <Flower2 size={32} color={getYogaCategoryConfig(selectedAsana.category).color} />
                  </View>
                  <View style={styles.detailInfo}>
                    {selectedAsana.sanskrit_name && (
                      <Text style={[styles.sanskritLabel, { color: '#8B5CF6' }]}>
                        {selectedAsana.sanskrit_name}
                      </Text>
                    )}
                    <View style={styles.detailMeta}>
                      <View style={[styles.difficultyBadge, { backgroundColor: DIFFICULTY_COLORS[selectedAsana.difficulty] + '20' }]}>
                        <Text style={[styles.difficultyText, { color: DIFFICULTY_COLORS[selectedAsana.difficulty] }]}>
                          {getDifficultyLabel(selectedAsana.difficulty)}
                        </Text>
                      </View>
                      {selectedAsana.duration_seconds && (
                        <View style={styles.durationBadge}>
                          <Clock size={14} color={colors.textSecondary} />
                          <Text style={[styles.durationText, { color: colors.textSecondary }]}>
                            {formatDuration(selectedAsana.duration_seconds)}
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>
                </View>
                <Text style={[styles.detailDescription, { color: colors.text }]}>
                  {selectedAsana.description}
                </Text>
              </View>

              {/* Benefits */}
              {selectedAsana.benefits && selectedAsana.benefits.length > 0 && (
                <View style={[styles.detailCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <View style={styles.sectionHeaderRow}>
                    <Heart size={18} color="#10B981" />
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Benefits</Text>
                  </View>
                  {selectedAsana.benefits.map((benefit, index) => (
                    <View key={index} style={styles.benefitItem}>
                      <View style={[styles.bulletPoint, { backgroundColor: '#10B981' }]} />
                      <Text style={[styles.benefitText, { color: colors.text }]}>{benefit}</Text>
                    </View>
                  ))}
                </View>
              )}

              {/* Instructions */}
              {selectedAsana.instructions && selectedAsana.instructions.length > 0 && (
                <View style={[styles.detailCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <View style={styles.sectionHeaderRow}>
                    <Play size={18} color="#3B82F6" />
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>How to Perform</Text>
                  </View>
                  {selectedAsana.instructions.map((step, index) => (
                    <View key={index} style={styles.instructionStep}>
                      <View style={[styles.stepNumber, { backgroundColor: '#3B82F615' }]}>
                        <Text style={[styles.stepNumberText, { color: '#3B82F6' }]}>{index + 1}</Text>
                      </View>
                      <Text style={[styles.stepText, { color: colors.text }]}>{step}</Text>
                    </View>
                  ))}
                </View>
              )}

              {/* Precautions */}
              {selectedAsana.precautions && selectedAsana.precautions.length > 0 && (
                <View style={[styles.detailCard, { backgroundColor: '#FEF3C720', borderColor: '#F59E0B40' }]}>
                  <View style={styles.sectionHeaderRow}>
                    <AlertTriangle size={18} color="#F59E0B" />
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Precautions</Text>
                  </View>
                  {selectedAsana.precautions.map((precaution, index) => (
                    <View key={index} style={styles.benefitItem}>
                      <View style={[styles.bulletPoint, { backgroundColor: '#F59E0B' }]} />
                      <Text style={[styles.benefitText, { color: colors.text }]}>{precaution}</Text>
                    </View>
                  ))}
                </View>
              )}
            </ScrollView>
          )}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleContainer: { flex: 1 },
  headerTitle: { fontSize: 24, fontWeight: '700' },
  headerSubtitle: { fontSize: 13 },

  // Search
  searchContainer: {
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 15,
  },

  // Filter
  filterScroll: {
    maxHeight: 44,
    marginBottom: 12,
  },
  filterContent: {
    paddingHorizontal: 20,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '600',
  },

  content: {
    padding: 20,
    paddingTop: 8,
    paddingBottom: 40,
  },
  loadingContainer: {
    padding: 60,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  searchingText: {
    fontSize: 14,
  },
  emptyContainer: {
    padding: 60,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  emptyText: {
    fontSize: 15,
  },

  // Asana Card
  asanaCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
  },
  asanaHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 10,
  },
  asanaIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  asanaInfo: {
    flex: 1,
  },
  asanaName: {
    fontSize: 16,
    fontWeight: '700',
  },
  sanskritName: {
    fontSize: 13,
    fontStyle: 'italic',
    marginBottom: 4,
  },
  asanaMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
    marginTop: 4,
  },
  difficultyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  difficultyText: {
    fontSize: 11,
    fontWeight: '600',
  },
  categoryText: {
    fontSize: 12,
  },
  durationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  durationText: {
    fontSize: 12,
  },
  asanaDescription: {
    fontSize: 13,
    lineHeight: 18,
  },

  // Modal
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
  },
  modalTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  modalContent: {
    padding: 20,
    paddingBottom: 40,
  },

  // Detail Card
  detailCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 16,
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 14,
  },
  largeIcon: {
    width: 60,
    height: 60,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailInfo: {
    gap: 6,
  },
  sanskritLabel: {
    fontSize: 15,
    fontWeight: '600',
    fontStyle: 'italic',
  },
  detailMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  detailDescription: {
    fontSize: 15,
    lineHeight: 22,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  benefitItem: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 8,
  },
  bulletPoint: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginTop: 7,
  },
  benefitText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  instructionStep: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  stepNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    fontSize: 13,
    fontWeight: '700',
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
});
