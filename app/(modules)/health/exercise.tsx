/**
 * ZENITH - Exercise Library Screen
 * Browse exercises with instructions and track workouts
 */

import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Clock,
  Dumbbell,
  Filter,
  Play,
  Search,
  Target,
  X,
  Zap,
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
import { useExerciseLibrary } from '@/hooks/usePhysicalHealthV2';
import {
  Exercise,
  ExerciseCategory,
  DifficultyLevel,
  EXERCISE_CATEGORIES,
  getExerciseCategoryConfig,
} from '@/lib/database.types';

const DIFFICULTY_COLORS = {
  beginner: '#10B981',
  intermediate: '#F59E0B',
  advanced: '#EF4444',
};

export default function ExerciseLibraryScreen() {
  const { colors, zenith } = useTheme();
  const router = useRouter();

  const { exercises, groupedByCategory, loading, refresh, searchExercises, getExercise } = useExerciseLibrary();

  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Exercise[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<ExerciseCategory | null>(null);
  const [expandedExercise, setExpandedExercise] = useState<string | null>(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);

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
      const results = await searchExercises(query);
      setSearchResults(results);
      setIsSearching(false);
    } else {
      setSearchResults([]);
    }
  };

  const openExerciseDetail = async (exercise: Exercise) => {
    setSelectedExercise(exercise);
    setDetailModalVisible(true);
  };

  const displayExercises = searchQuery.trim().length >= 2 ? searchResults : exercises;
  const filteredExercises = selectedCategory
    ? displayExercises.filter((e) => e.category === selectedCategory)
    : displayExercises;

  const getDifficultyLabel = (difficulty: DifficultyLevel) => {
    return difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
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
          <Text style={[styles.headerTitle, { color: colors.text }]}>Exercise Library</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            {exercises.length} exercises available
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
            placeholder="Search exercises..."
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
              backgroundColor: selectedCategory === null ? '#EF4444' : colors.card,
              borderColor: selectedCategory === null ? '#EF4444' : colors.border,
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
        {EXERCISE_CATEGORIES.map((cat) => (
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
            <ActivityIndicator size="large" color="#EF4444" />
          </View>
        ) : isSearching ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color="#EF4444" />
            <Text style={[styles.searchingText, { color: colors.textSecondary }]}>Searching...</Text>
          </View>
        ) : filteredExercises.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Dumbbell size={48} color={colors.textSecondary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              {searchQuery ? 'No exercises found' : 'No exercises available'}
            </Text>
          </View>
        ) : (
          filteredExercises.map((exercise) => (
            <TouchableOpacity
              key={exercise.id}
              onPress={() => openExerciseDetail(exercise)}
              style={[styles.exerciseCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <View style={styles.exerciseHeader}>
                <View style={[styles.exerciseIcon, { backgroundColor: getExerciseCategoryConfig(exercise.category).color + '15' }]}>
                  <Dumbbell size={20} color={getExerciseCategoryConfig(exercise.category).color} />
                </View>
                <View style={styles.exerciseInfo}>
                  <Text style={[styles.exerciseName, { color: colors.text }]}>{exercise.name}</Text>
                  <View style={styles.exerciseMeta}>
                    <View style={[styles.difficultyBadge, { backgroundColor: DIFFICULTY_COLORS[exercise.difficulty] + '20' }]}>
                      <Text style={[styles.difficultyText, { color: DIFFICULTY_COLORS[exercise.difficulty] }]}>
                        {getDifficultyLabel(exercise.difficulty)}
                      </Text>
                    </View>
                    <Text style={[styles.categoryText, { color: colors.textSecondary }]}>
                      {getExerciseCategoryConfig(exercise.category).label}
                    </Text>
                  </View>
                </View>
                <ChevronDown size={20} color={colors.textSecondary} />
              </View>
              <Text style={[styles.exerciseDescription, { color: colors.textSecondary }]} numberOfLines={2}>
                {exercise.description}
              </Text>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {/* Exercise Detail Modal */}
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
              {selectedExercise?.name}
            </Text>
            <View style={{ width: 44 }} />
          </View>

          {selectedExercise && (
            <ScrollView contentContainerStyle={styles.modalContent}>
              {/* Exercise Info */}
              <View style={[styles.detailCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.detailHeader}>
                  <View style={[styles.largeIcon, { backgroundColor: getExerciseCategoryConfig(selectedExercise.category).color + '15' }]}>
                    <Dumbbell size={32} color={getExerciseCategoryConfig(selectedExercise.category).color} />
                  </View>
                  <View style={styles.detailInfo}>
                    <View style={[styles.difficultyBadge, { backgroundColor: DIFFICULTY_COLORS[selectedExercise.difficulty] + '20' }]}>
                      <Text style={[styles.difficultyText, { color: DIFFICULTY_COLORS[selectedExercise.difficulty] }]}>
                        {getDifficultyLabel(selectedExercise.difficulty)}
                      </Text>
                    </View>
                    <Text style={[styles.categoryLabel, { color: colors.textSecondary }]}>
                      {getExerciseCategoryConfig(selectedExercise.category).label}
                    </Text>
                  </View>
                </View>
                <Text style={[styles.detailDescription, { color: colors.text }]}>
                  {selectedExercise.description}
                </Text>
              </View>

              {/* Target Muscles */}
              {selectedExercise.muscles_targeted && selectedExercise.muscles_targeted.length > 0 && (
                <View style={[styles.detailCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <View style={styles.sectionHeaderRow}>
                    <Target size={18} color="#10B981" />
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Target Muscles</Text>
                  </View>
                  <View style={styles.tagsContainer}>
                    {selectedExercise.muscles_targeted.map((muscle, index) => (
                      <View key={index} style={[styles.tag, { backgroundColor: '#10B98115' }]}>
                        <Text style={[styles.tagText, { color: '#10B981' }]}>{muscle}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {/* Instructions */}
              {selectedExercise.instructions && selectedExercise.instructions.length > 0 && (
                <View style={[styles.detailCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <View style={styles.sectionHeaderRow}>
                    <Play size={18} color="#3B82F6" />
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Instructions</Text>
                  </View>
                  {selectedExercise.instructions.map((step, index) => (
                    <View key={index} style={styles.instructionStep}>
                      <View style={[styles.stepNumber, { backgroundColor: '#3B82F615' }]}>
                        <Text style={[styles.stepNumberText, { color: '#3B82F6' }]}>{index + 1}</Text>
                      </View>
                      <Text style={[styles.stepText, { color: colors.text }]}>{step}</Text>
                    </View>
                  ))}
                </View>
              )}

              {/* Equipment */}
              {selectedExercise.equipment_needed && selectedExercise.equipment_needed.length > 0 && (
                <View style={[styles.detailCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <View style={styles.sectionHeaderRow}>
                    <Zap size={18} color="#F59E0B" />
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Equipment Needed</Text>
                  </View>
                  <View style={styles.tagsContainer}>
                    {selectedExercise.equipment_needed.map((item, index) => (
                      <View key={index} style={[styles.tag, { backgroundColor: '#F59E0B15' }]}>
                        <Text style={[styles.tagText, { color: '#F59E0B' }]}>{item}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {/* Calories */}
              {selectedExercise.calories_per_minute && (
                <View style={[styles.detailCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <View style={styles.sectionHeaderRow}>
                    <Zap size={18} color="#EF4444" />
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Calorie Burn</Text>
                  </View>
                  <Text style={[styles.calorieText, { color: colors.text }]}>
                    ~{selectedExercise.calories_per_minute} calories per minute
                  </Text>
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

  // Exercise Card
  exerciseCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
  },
  exerciseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  exerciseIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exerciseInfo: {
    flex: 1,
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  exerciseMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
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
  exerciseDescription: {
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
  categoryLabel: {
    fontSize: 14,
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
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  tagText: {
    fontSize: 13,
    fontWeight: '500',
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
  calorieText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
