/**
 * ZENITH - Learning Dashboard
 * Track books, courses, skills, and learning progress
 */

import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Book,
  BookOpen,
  CheckCircle,
  Clock,
  Plus,
  Search,
} from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import { useLearningItems, useLearningSummary } from '@/hooks/useLearning';
import { LearningItem, LearningStatus, LearningType } from '@/lib/database.types';

const LEARNING_TYPE_CONFIG: Record<LearningType, { color: string; emoji: string; label: string }> = {
  book: { color: '#8B5CF6', emoji: '📚', label: 'Book' },
  course: { color: '#3B82F6', emoji: '🎓', label: 'Course' },
  video: { color: '#EF4444', emoji: '🎬', label: 'Video' },
  podcast: { color: '#10B981', emoji: '🎧', label: 'Podcast' },
  article: { color: '#F59E0B', emoji: '📰', label: 'Article' },
  skill: { color: '#EC4899', emoji: '🛠️', label: 'Skill' },
  certification: { color: '#6366F1', emoji: '🏆', label: 'Certification' },
  workshop: { color: '#14B8A6', emoji: '👥', label: 'Workshop' },
  other: { color: '#6B7280', emoji: '📌', label: 'Other' },
};

const STATUS_CONFIG: Record<LearningStatus, { color: string; label: string }> = {
  want_to_start: { color: '#6B7280', label: 'Want to Start' },
  in_progress: { color: '#3B82F6', label: 'In Progress' },
  completed: { color: '#10B981', label: 'Completed' },
  paused: { color: '#F59E0B', label: 'Paused' },
  abandoned: { color: '#EF4444', label: 'Abandoned' },
};

type FilterType = 'all' | LearningStatus;

export default function LearningScreen() {
  const { colors, zenith } = useTheme();
  const router = useRouter();
  const { items, isLoading, refresh } = useLearningItems();
  const { summary, refresh: refreshSummary } = useLearningSummary();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');

  useFocusEffect(
    useCallback(() => {
      refresh();
      refreshSummary();
    }, [refresh, refreshSummary])
  );

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.author?.toLowerCase().includes(searchQuery.toLowerCase());

    if (activeFilter === 'all') return matchesSearch;
    return matchesSearch && item.status === activeFilter;
  });

  const moduleColor = zenith.modules.learning?.primary || '#8B5CF6';

  const renderStatCard = (icon: React.ReactNode, label: string, value: number | string, color: string) => (
    <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[styles.statIconContainer, { backgroundColor: `${color}15` }]}>{icon}</View>
      <Text style={[styles.statValue, { color: colors.text }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{label}</Text>
    </View>
  );

  const renderItemCard = ({ item }: { item: LearningItem }) => {
    const typeConfig = LEARNING_TYPE_CONFIG[item.type];
    const statusConfig = STATUS_CONFIG[item.status];
    const progress = item.total_items ? Math.round((item.completed_items || 0) / item.total_items * 100) : 0;

    return (
      <TouchableOpacity
        onPress={() => router.push({ pathname: '/(modules)/learning/[id]', params: { id: item.id } })}
        style={[styles.itemCard, { backgroundColor: colors.card, borderColor: colors.border }]}
        activeOpacity={0.7}
      >
        <View style={[styles.itemIcon, { backgroundColor: `${typeConfig.color}15` }]}>
          <Text style={styles.itemEmoji}>{typeConfig.emoji}</Text>
        </View>
        <View style={styles.itemContent}>
          <Text style={[styles.itemTitle, { color: colors.text }]} numberOfLines={1}>
            {item.title}
          </Text>
          <View style={styles.itemMeta}>
            {item.author && (
              <Text style={[styles.itemAuthor, { color: colors.textSecondary }]} numberOfLines={1}>
                {item.author}
              </Text>
            )}
            <View style={[styles.statusBadge, { backgroundColor: `${statusConfig.color}15` }]}>
              <Text style={[styles.statusLabel, { color: statusConfig.color }]}>
                {statusConfig.label}
              </Text>
            </View>
          </View>
          {item.status === 'in_progress' && item.total_items && item.total_items > 0 && (
            <View style={styles.progressContainer}>
              <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
                <View
                  style={[
                    styles.progressFill,
                    { backgroundColor: moduleColor, width: `${progress}%` },
                  ]}
                />
              </View>
              <Text style={[styles.progressText, { color: colors.textSecondary }]}>
                {progress}%
              </Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const filterOptions: { key: FilterType; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'in_progress', label: '📖 Learning' },
    { key: 'want_to_start', label: '📋 To Learn' },
    { key: 'completed', label: '✅ Done' },
  ];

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
          <Text style={[styles.headerTitle, { color: colors.text }]}>Learning</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            {items.length} items
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => router.push('/(modules)/learning/new')}
          style={[styles.addButton, { backgroundColor: moduleColor }]}
        >
          <Plus size={22} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={moduleColor} />
        </View>
      ) : (
        <FlatList
          data={filteredItems}
          keyExtractor={(item) => item.id}
          renderItem={renderItemCard}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <>
              {/* Stats Banner */}
              <LinearGradient
                colors={[moduleColor, `${moduleColor}CC`]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.statsBanner}
              >
                <View style={styles.statsRow}>
                  {renderStatCard(
                    <BookOpen size={18} color={moduleColor} />,
                    'Learning',
                    summary?.inProgress || 0,
                    moduleColor
                  )}
                  {renderStatCard(
                    <CheckCircle size={18} color="#10B981" />,
                    'Completed',
                    summary?.completed || 0,
                    '#10B981'
                  )}
                  {renderStatCard(
                    <Clock size={18} color="#F59E0B" />,
                    'This Week',
                    summary?.totalMinutesThisWeek ? `${Math.round(summary.totalMinutesThisWeek / 60)}h` : '0h',
                    '#F59E0B'
                  )}
                </View>
              </LinearGradient>

              {/* Currently Learning */}
              {summary?.currentlyLearning && summary.currentlyLearning.length > 0 && (
                <View style={styles.section}>
                  <Text style={[styles.sectionTitle, { color: colors.text }]}>
                    📖 Currently Learning
                  </Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {summary.currentlyLearning.slice(0, 5).map((item) => {
                      const typeConfig = LEARNING_TYPE_CONFIG[item.type];
                      const progress = item.total_items
                        ? Math.round((item.completed_items || 0) / item.total_items * 100)
                        : 0;
                      return (
                        <TouchableOpacity
                          key={item.id}
                          onPress={() => router.push({ pathname: '/(modules)/learning/[id]', params: { id: item.id } })}
                          style={[
                            styles.currentCard,
                            { backgroundColor: colors.card, borderColor: colors.border },
                          ]}
                        >
                          <View
                            style={[
                              styles.currentIcon,
                              { backgroundColor: `${typeConfig.color}15` },
                            ]}
                          >
                            <Text style={styles.currentEmoji}>{typeConfig.emoji}</Text>
                          </View>
                          <Text
                            style={[styles.currentTitle, { color: colors.text }]}
                            numberOfLines={2}
                          >
                            {item.title}
                          </Text>
                          <View style={[styles.currentProgress, { backgroundColor: colors.border }]}>
                            <View
                              style={[
                                styles.currentProgressFill,
                                { backgroundColor: typeConfig.color, width: `${progress}%` },
                              ]}
                            />
                          </View>
                          <Text style={[styles.currentProgressText, { color: colors.textSecondary }]}>
                            {progress}% complete
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                </View>
              )}

              {/* Search */}
              <View
                style={[styles.searchContainer, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <Search size={18} color={colors.textSecondary} />
                <TextInput
                  style={[styles.searchInput, { color: colors.text }]}
                  placeholder="Search books, courses..."
                  placeholderTextColor={colors.textSecondary}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                />
              </View>

              {/* Filters */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filterRow}
              >
                {filterOptions.map((filter) => (
                  <TouchableOpacity
                    key={filter.key}
                    onPress={() => setActiveFilter(filter.key)}
                    style={[
                      styles.filterChip,
                      {
                        backgroundColor: activeFilter === filter.key ? moduleColor : colors.card,
                        borderColor: activeFilter === filter.key ? moduleColor : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterLabel,
                        { color: activeFilter === filter.key ? '#FFFFFF' : colors.textSecondary },
                      ]}
                    >
                      {filter.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 16 }]}>
                All Items
              </Text>
            </>
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Book size={48} color={colors.textSecondary} />
              <Text style={[styles.emptyTitle, { color: colors.text }]}>Nothing to learn yet</Text>
              <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                Add books, courses, or skills to track your learning journey
              </Text>
              <TouchableOpacity
                onPress={() => router.push('/(modules)/learning/new')}
                style={[styles.emptyButton, { backgroundColor: moduleColor }]}
              >
                <Plus size={18} color="#FFFFFF" />
                <Text style={styles.emptyButtonText}>Add Learning Item</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}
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
  headerSubtitle: { fontSize: 13, marginTop: 2 },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  listContent: { padding: 20 },
  statsBanner: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  statIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  statValue: { fontSize: 20, fontWeight: '700' },
  statLabel: { fontSize: 11, marginTop: 2 },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '600', marginBottom: 12 },
  currentCard: {
    width: 150,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginRight: 10,
  },
  currentIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  currentEmoji: { fontSize: 18 },
  currentTitle: { fontSize: 14, fontWeight: '600', marginBottom: 10, height: 36 },
  currentProgress: { height: 4, borderRadius: 2, marginBottom: 6 },
  currentProgressFill: { height: '100%', borderRadius: 2 },
  currentProgressText: { fontSize: 11 },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
    marginBottom: 12,
  },
  searchInput: { flex: 1, fontSize: 15 },
  filterRow: { paddingBottom: 8 },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
  },
  filterLabel: { fontSize: 13, fontWeight: '500' },
  itemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    gap: 12,
  },
  itemIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemEmoji: { fontSize: 22 },
  itemContent: { flex: 1 },
  itemTitle: { fontSize: 16, fontWeight: '600' },
  itemMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  itemAuthor: { fontSize: 13, flex: 1 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  statusLabel: { fontSize: 11, fontWeight: '600' },
  progressContainer: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 },
  progressBar: { flex: 1, height: 4, borderRadius: 2 },
  progressFill: { height: '100%', borderRadius: 2 },
  progressText: { fontSize: 11, width: 32 },
  emptyState: { alignItems: 'center', paddingVertical: 60 },
  emptyTitle: { fontSize: 18, fontWeight: '600', marginTop: 16 },
  emptySubtitle: { fontSize: 14, marginTop: 6, textAlign: 'center' },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 20,
    gap: 6,
  },
  emptyButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
});
