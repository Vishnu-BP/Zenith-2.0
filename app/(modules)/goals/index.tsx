/**
 * ZENITH - Goals Module Dashboard
 * Set, track, and achieve goals
 */

import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  ChartLine,
  ChevronRight,
  Plus,
  Target,
  Trophy,
  ClipboardCheck,
} from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import { GOAL_CATEGORIES, Goal, GoalCategory, GoalStatus } from '@/lib/database.types';
import { useGoals, useGoalsSummary } from '@/hooks/useGoals';

const STATUS_FILTERS: { id: GoalStatus | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'in_progress', label: 'Active' },
  { id: 'not_started', label: 'Not Started' },
  { id: 'completed', label: 'Completed' },
];

const CATEGORY_CONFIG: Record<GoalCategory, { color: string; emoji: string }> = {
  career: { color: '#3B82F6', emoji: '💼' },
  health: { color: '#10B981', emoji: '💪' },
  finance: { color: '#F59E0B', emoji: '💰' },
  education: { color: '#8B5CF6', emoji: '📚' },
  relationships: { color: '#EC4899', emoji: '❤️' },
  personal: { color: '#6366F1', emoji: '🌟' },
  creative: { color: '#F97316', emoji: '🎨' },
  fitness: { color: '#14B8A6', emoji: '🏃' },
  other: { color: '#6B7280', emoji: '📌' },
};

export default function GoalsDashboard() {
  const { colors, zenith } = useTheme();
  const router = useRouter();
  const [activeStatus, setActiveStatus] = useState<GoalStatus | 'all'>('all');
  const [refreshing, setRefreshing] = useState(false);

  const { summary, isLoading: summaryLoading, refresh: refreshSummary } = useGoalsSummary();
  const { goals, isLoading: goalsLoading, refresh: refreshGoals } = useGoals(
    activeStatus === 'all' ? undefined : { status: activeStatus }
  );

  useFocusEffect(
    useCallback(() => {
      refreshSummary();
      refreshGoals();
    }, [refreshSummary, refreshGoals])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refreshSummary(), refreshGoals()]);
    setRefreshing(false);
  }, [refreshSummary, refreshGoals]);

  const getStatusColor = (status: GoalStatus) => {
    switch (status) {
      case 'completed': return '#10B981';
      case 'in_progress': return '#3B82F6';
      case 'not_started': return '#6B7280';
      case 'paused': return '#F59E0B';
      case 'abandoned': return '#EF4444';
      default: return '#6B7280';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return '#EF4444';
      case 'high': return '#F59E0B';
      case 'medium': return '#3B82F6';
      case 'low': return '#10B981';
      default: return '#6B7280';
    }
  };

  const isLoading = summaryLoading || goalsLoading;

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
          <Text style={[styles.headerTitle, { color: colors.text }]}>Goals</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            Track your progress
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => router.push('/(modules)/goals/new')}
          style={[styles.addButton, { backgroundColor: zenith.modules.goals.primary }]}
        >
          <Plus size={22} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.tint} />
        }
      >
        {isLoading && !summary ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={zenith.modules.goals.primary} />
          </View>
        ) : (
          <>
            {/* Stats Overview */}
            <LinearGradient
              colors={zenith.modules.goals.gradient as [string, string]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.statsCard}
            >
              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Trophy size={24} color="#FFFFFF" />
                  <Text style={styles.statValue}>{summary?.completedGoals || 0}</Text>
                  <Text style={styles.statLabel}>Completed</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <Target size={24} color="#FFFFFF" />
                  <Text style={styles.statValue}>{summary?.activeGoals || 0}</Text>
                  <Text style={styles.statLabel}>Active</Text>
                </View>
                <View style={styles.statDivider} />
                <View style={styles.statItem}>
                  <ChartLine size={24} color="#FFFFFF" />
                  <Text style={styles.statValue}>{summary?.avgProgress || 0}%</Text>
                  <Text style={styles.statLabel}>Avg Progress</Text>
                </View>
              </View>
            </LinearGradient>

            {/* Upcoming Deadlines */}
            {summary?.upcomingDeadlines && summary.upcomingDeadlines.length > 0 && (
              <View style={[styles.deadlinesCard, { backgroundColor: '#FEF3C7', borderColor: '#F59E0B' }]}>
                <AlertCircle size={18} color="#F59E0B" />
                <View style={styles.deadlinesContent}>
                  <Text style={[styles.deadlinesTitle, { color: '#92400E' }]}>
                    Upcoming Deadlines
                  </Text>
                  <Text style={[styles.deadlinesText, { color: '#B45309' }]}>
                    {summary.upcomingDeadlines.length} goal{summary.upcomingDeadlines.length > 1 ? 's' : ''} due this week
                  </Text>
                </View>
              </View>
            )}

            {/* Discipline Tracker Button */}
            <TouchableOpacity
              onPress={() => router.push('/(modules)/goals/discipline')}
              style={[styles.disciplineButton, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <View style={[styles.disciplineIcon, { backgroundColor: `${zenith.modules.goals.primary}15` }]}>
                <ClipboardCheck size={24} color={zenith.modules.goals.primary} />
              </View>
              <View style={styles.disciplineTextContainer}>
                <Text style={[styles.disciplineTitle, { color: colors.text }]}>Discipline Tracker</Text>
                <Text style={[styles.disciplineSubtitle, { color: colors.textSecondary }]}>
                  Build and track daily habits
                </Text>
              </View>
              <ChevronRight size={20} color={colors.textSecondary} />
            </TouchableOpacity>

            {/* Status Tabs */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.statusTabs}
            >
              {STATUS_FILTERS.map((filter) => (
                <TouchableOpacity
                  key={filter.id}
                  onPress={() => setActiveStatus(filter.id)}
                  style={[
                    styles.statusTab,
                    {
                      backgroundColor:
                        activeStatus === filter.id
                          ? zenith.modules.goals.primary
                          : colors.card,
                      borderColor:
                        activeStatus === filter.id
                          ? zenith.modules.goals.primary
                          : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusTabText,
                      {
                        color:
                          activeStatus === filter.id
                            ? '#FFFFFF'
                            : colors.textSecondary,
                      },
                    ]}
                  >
                    {filter.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Goals List */}
            <View style={styles.goalsHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                {activeStatus === 'all' ? 'All Goals' : STATUS_FILTERS.find(f => f.id === activeStatus)?.label + ' Goals'}
              </Text>
              <Text style={[styles.goalCount, { color: colors.textSecondary }]}>
                {goals.length} goal{goals.length !== 1 ? 's' : ''}
              </Text>
            </View>

            {goals.length === 0 ? (
              <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Target size={40} color={colors.textSecondary} />
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                  No goals yet
                </Text>
                <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>
                  Set your first goal to start tracking progress
                </Text>
                <TouchableOpacity
                  style={[styles.createButton, { backgroundColor: zenith.modules.goals.primary }]}
                  onPress={() => router.push('/(modules)/goals/new')}
                >
                  <Plus size={18} color="#FFFFFF" />
                  <Text style={styles.createButtonText}>Create Goal</Text>
                </TouchableOpacity>
              </View>
            ) : (
              goals.map((goal) => {
                const categoryConfig = CATEGORY_CONFIG[goal.category] || CATEGORY_CONFIG.other;
                return (
                  <TouchableOpacity
                    key={goal.id}
                    onPress={() => router.push({ pathname: '/(modules)/goals/[id]', params: { id: goal.id } })}
                    style={[styles.goalCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                    activeOpacity={0.7}
                  >
                    <View style={styles.goalHeader}>
                      <View style={[styles.goalEmoji, { backgroundColor: `${categoryConfig.color}15` }]}>
                        <Text style={styles.goalEmojiText}>{categoryConfig.emoji}</Text>
                      </View>
                      <View style={styles.goalInfo}>
                        <Text style={[styles.goalTitle, { color: colors.text }]} numberOfLines={1}>
                          {goal.title}
                        </Text>
                        <View style={styles.goalMeta}>
                          <View
                            style={[
                              styles.statusBadge,
                              { backgroundColor: `${getStatusColor(goal.status)}15` },
                            ]}
                          >
                            <View
                              style={[styles.statusDot, { backgroundColor: getStatusColor(goal.status) }]}
                            />
                            <Text style={[styles.statusText, { color: getStatusColor(goal.status) }]}>
                              {goal.status.replace('_', ' ')}
                            </Text>
                          </View>
                          {goal.target_date && (
                            <View style={styles.dateBadge}>
                              <Calendar size={10} color={colors.textSecondary} />
                              <Text style={[styles.dateText, { color: colors.textSecondary }]}>
                                {new Date(goal.target_date).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                })}
                              </Text>
                            </View>
                          )}
                        </View>
                      </View>
                      <ChevronRight size={20} color={colors.textSecondary} />
                    </View>

                    {/* Progress Bar */}
                    <View style={styles.progressContainer}>
                      <View style={[styles.progressBar, { backgroundColor: colors.iconBg }]}>
                        <View
                          style={[
                            styles.progressFill,
                            {
                              width: `${goal.progress}%`,
                              backgroundColor: categoryConfig.color,
                            },
                          ]}
                        />
                      </View>
                      <Text style={[styles.progressText, { color: colors.textSecondary }]}>
                        {goal.progress}%
                      </Text>
                    </View>
                  </TouchableOpacity>
                );
              })
            )}

            {/* Quick Tips */}
            <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 24 }]}>
              Goal Setting Tips
            </Text>
            <View style={[styles.tipCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={styles.tipEmoji}>💡</Text>
              <View style={styles.tipContent}>
                <Text style={[styles.tipTitle, { color: colors.text }]}>Make SMART Goals</Text>
                <Text style={[styles.tipText, { color: colors.textSecondary }]}>
                  Specific, Measurable, Achievable, Relevant, Time-bound
                </Text>
              </View>
            </View>
          </>
        )}
      </ScrollView>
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
  headerSubtitle: { fontSize: 14 },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { padding: 20, paddingBottom: 40 },
  loadingContainer: {
    padding: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsCard: {
    borderRadius: 20,
    padding: 24,
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  statValue: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  statDivider: {
    width: 1,
    height: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  deadlinesCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
    gap: 12,
  },
  deadlinesContent: {
    flex: 1,
  },
  deadlinesTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  deadlinesText: {
    fontSize: 12,
  },
  disciplineButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 16,
    gap: 12,
  },
  disciplineIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disciplineTextContainer: {
    flex: 1,
  },
  disciplineTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  disciplineSubtitle: {
    fontSize: 13,
  },
  statusTabs: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  statusTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  statusTabText: {
    fontSize: 13,
    fontWeight: '600',
  },
  goalsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  goalCount: {
    fontSize: 13,
  },
  emptyCard: {
    padding: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    gap: 8,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 8,
  },
  emptySubtext: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 8,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 8,
  },
  createButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 15,
  },
  goalCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
  },
  goalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  goalEmoji: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  goalEmojiText: {
    fontSize: 22,
  },
  goalInfo: {
    flex: 1,
  },
  goalTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  goalMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 4,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  dateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dateText: {
    fontSize: 11,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  progressBar: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '600',
    width: 36,
    textAlign: 'right',
  },
  tipCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
    alignItems: 'center',
  },
  tipEmoji: {
    fontSize: 28,
  },
  tipContent: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
  },
  tipText: {
    fontSize: 13,
    lineHeight: 18,
  },
});
