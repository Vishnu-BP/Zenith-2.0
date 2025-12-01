/**
 * ZENITH - Mind Analytics Screen
 * Mood trends, patterns, and insights
 */

import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Calendar,
  ChartLine,
  Flame,
  Moon,
  Smile,
  Sun,
  TrendingDown,
  TrendingUp,
  Zap,
} from 'lucide-react-native';
import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import { useMoodEntries, useRecoveryEntries } from '@/hooks/useHealth';
import { MoodEntry, RecoveryEntry } from '@/lib/database.types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const TIME_RANGES = [
  { id: '7d', label: '7 Days', days: 7 },
  { id: '30d', label: '30 Days', days: 30 },
  { id: '90d', label: '3 Months', days: 90 },
];

const MOOD_LABELS = ['', 'Struggling', 'Low', 'Below Avg', 'Okay', 'Neutral', 'Good', 'Very Good', 'Great', 'Excellent', 'Amazing'];

export default function AnalyticsScreen() {
  const { colors, zenith } = useTheme();
  const router = useRouter();

  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d'>('30d');
  const [refreshing, setRefreshing] = useState(false);

  const selectedRange = TIME_RANGES.find(r => r.id === timeRange)!;

  // Use mood entries for mood tracking
  const { entries: moodEntries, isLoading: moodLoading, refresh: refreshMood } = useMoodEntries({ limit: selectedRange.days });
  // Use recovery entries for triggers
  const { entries: recoveryEntries, streak, isLoading: recoveryLoading, refresh: refreshRecovery } = useRecoveryEntries({ limit: selectedRange.days });

  const isLoading = moodLoading || recoveryLoading;

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refreshMood(), refreshRecovery()]);
    setRefreshing(false);
  }, [refreshMood, refreshRecovery]);

  useFocusEffect(
    useCallback(() => {
      refreshMood();
      refreshRecovery();
    }, [])
  );

  // Calculate analytics
  const analytics = useMemo(() => {
    if (moodEntries.length === 0) {
      return {
        avgMood: 0,
        moodTrend: 0,
        totalEntries: 0,
        streak: streak,
        bestDay: null as string | null,
        worstDay: null as string | null,
        avgByDayOfWeek: {} as Record<string, number>,
        moodDistribution: {} as Record<string, number>,
        topTriggers: [] as string[],
        recentMoods: [] as { date: string; score: number }[],
        urgeCount: 0,
        relapseCount: 0,
      };
    }

    // Average mood
    const avgMood = moodEntries.reduce((sum: number, entry: MoodEntry) => sum + entry.mood_score, 0) / moodEntries.length;

    // Mood trend (compare first half vs second half)
    const midpoint = Math.floor(moodEntries.length / 2);
    const firstHalf = moodEntries.slice(midpoint);
    const secondHalf = moodEntries.slice(0, midpoint);
    const firstAvg = firstHalf.length > 0
      ? firstHalf.reduce((sum: number, entry: MoodEntry) => sum + entry.mood_score, 0) / firstHalf.length
      : avgMood;
    const secondAvg = secondHalf.length > 0
      ? secondHalf.reduce((sum: number, entry: MoodEntry) => sum + entry.mood_score, 0) / secondHalf.length
      : avgMood;
    const moodTrend = secondAvg - firstAvg;

    // Calculate logging streak
    let loggingStreak = 0;
    const today = new Date();
    for (let i = 0; i < selectedRange.days; i++) {
      const checkDate = new Date(today);
      checkDate.setDate(checkDate.getDate() - i);
      const dateStr = checkDate.toISOString().split('T')[0];
      const hasEntry = moodEntries.some((e: MoodEntry) => e.date === dateStr);
      if (hasEntry) loggingStreak++;
      else break;
    }

    // Best and worst day
    const sortedByMood = [...moodEntries].sort((a, b) => b.mood_score - a.mood_score);
    const bestDay = sortedByMood[0]?.date || null;
    const worstDay = sortedByMood[sortedByMood.length - 1]?.date || null;

    // Average by day of week
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const dayTotals: Record<string, { sum: number; count: number }> = {};
    dayNames.forEach(day => {
      dayTotals[day] = { sum: 0, count: 0 };
    });
    moodEntries.forEach((entry: MoodEntry) => {
      const dayName = dayNames[new Date(entry.date).getDay()];
      dayTotals[dayName].sum += entry.mood_score;
      dayTotals[dayName].count += 1;
    });
    const avgByDayOfWeek: Record<string, number> = {};
    Object.entries(dayTotals).forEach(([day, data]) => {
      avgByDayOfWeek[day] = data.count > 0 ? data.sum / data.count : 0;
    });

    // Mood distribution
    const moodDistribution: Record<string, number> = {};
    moodEntries.forEach((entry: MoodEntry) => {
      const bucket = entry.mood_score <= 3 ? 'Low' : entry.mood_score <= 6 ? 'Okay' : 'Good';
      moodDistribution[bucket] = (moodDistribution[bucket] || 0) + 1;
    });

    // Top triggers from recovery entries
    const triggerCounts: Record<string, number> = {};
    recoveryEntries.forEach((entry: RecoveryEntry) => {
      entry.triggers?.forEach((trigger: string) => {
        triggerCounts[trigger] = (triggerCounts[trigger] || 0) + 1;
      });
    });
    const topTriggers = Object.entries(triggerCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([trigger]) => trigger);

    // Recent moods for mini chart
    const recentMoods = moodEntries
      .slice(0, 14)
      .reverse()
      .map((entry: MoodEntry) => ({ date: entry.date, score: entry.mood_score }));

    // Count urges and relapses
    const urgeCount = recoveryEntries.filter((e: RecoveryEntry) => e.entry_type === 'urge').length;
    const relapseCount = recoveryEntries.filter((e: RecoveryEntry) => e.entry_type === 'relapse').length;

    return {
      avgMood,
      moodTrend,
      totalEntries: moodEntries.length,
      streak: streak,
      loggingStreak,
      bestDay,
      worstDay,
      avgByDayOfWeek,
      moodDistribution,
      topTriggers,
      recentMoods,
      urgeCount,
      relapseCount,
    };
  }, [moodEntries, recoveryEntries, streak]);

  const StatCard = ({
    icon: Icon,
    label,
    value,
    color,
    subtitle
  }: {
    icon: any;
    label: string;
    value: string;
    color: string;
    subtitle?: string;
  }) => (
    <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[styles.statIcon, { backgroundColor: `${color}15` }]}>
        <Icon size={20} color={color} />
      </View>
      <Text style={[styles.statValue, { color: colors.text }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{label}</Text>
      {subtitle && (
        <Text style={[styles.statSubtitle, { color }]}>{subtitle}</Text>
      )}
    </View>
  );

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
          <Text style={[styles.headerTitle, { color: colors.text }]}>Analytics</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            Mood insights & patterns
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.tint} />
        }
      >
        {/* Time Range Selector */}
        <View style={[styles.timeRangeContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {TIME_RANGES.map((range) => (
            <TouchableOpacity
              key={range.id}
              onPress={() => setTimeRange(range.id as any)}
              style={[
                styles.timeRangeBtn,
                {
                  backgroundColor: timeRange === range.id ? zenith.modules.mind.primary : 'transparent',
                },
              ]}
            >
              <Text
                style={[
                  styles.timeRangeText,
                  { color: timeRange === range.id ? '#FFFFFF' : colors.textSecondary },
                ]}
              >
                {range.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={zenith.modules.mind.primary} />
          </View>
        ) : moodEntries.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <ChartLine size={48} color={colors.textSecondary} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No data yet</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
              Start logging your mood to see analytics
            </Text>
          </View>
        ) : (
          <>
            {/* Overview Card */}
            <LinearGradient
              colors={zenith.modules.mind.gradient as [string, string]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.overviewCard}
            >
              <View style={styles.overviewHeader}>
                <Smile size={28} color="#FFFFFF" />
                <View style={styles.overviewTitle}>
                  <Text style={styles.overviewLabel}>Average Mood</Text>
                  <Text style={styles.overviewValue}>
                    {analytics.avgMood.toFixed(1)}/10
                  </Text>
                </View>
                <View style={[styles.trendBadge, {
                  backgroundColor: analytics.moodTrend >= 0 ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)'
                }]}>
                  {analytics.moodTrend >= 0 ? (
                    <TrendingUp size={16} color="#22C55E" />
                  ) : (
                    <TrendingDown size={16} color="#EF4444" />
                  )}
                  <Text style={[styles.trendText, { color: analytics.moodTrend >= 0 ? '#22C55E' : '#EF4444' }]}>
                    {analytics.moodTrend >= 0 ? '+' : ''}{analytics.moodTrend.toFixed(1)}
                  </Text>
                </View>
              </View>
              <Text style={styles.overviewDescription}>
                {MOOD_LABELS[Math.round(analytics.avgMood)]} on average over the last {selectedRange.label.toLowerCase()}
              </Text>
            </LinearGradient>

            {/* Stats Grid */}
            <View style={styles.statsGrid}>
              <StatCard
                icon={Calendar}
                label="Entries"
                value={analytics.totalEntries.toString()}
                color="#3B82F6"
              />
              <StatCard
                icon={Flame}
                label="Streak"
                value={`${analytics.streak} days`}
                color="#F59E0B"
              />
            </View>

            {/* Mini Mood Chart */}
            {analytics.recentMoods.length > 1 && (
              <>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent Mood Trend</Text>
                <View style={[styles.chartCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <View style={styles.chartContainer}>
                    {analytics.recentMoods.map((mood: { date: string; score: number }, index: number) => {
                      const height = (mood.score / 10) * 80;
                      const barColor = mood.score <= 3 ? '#EF4444' : mood.score <= 6 ? '#F59E0B' : '#22C55E';
                      return (
                        <View key={index} style={styles.chartBarContainer}>
                          <View
                            style={[
                              styles.chartBar,
                              {
                                height,
                                backgroundColor: barColor,
                              },
                            ]}
                          />
                          <Text style={[styles.chartLabel, { color: colors.textSecondary }]}>
                            {new Date(mood.date).getDate()}
                          </Text>
                        </View>
                      );
                    })}
                  </View>
                  <View style={styles.chartLegend}>
                    <View style={styles.legendItem}>
                      <View style={[styles.legendDot, { backgroundColor: '#EF4444' }]} />
                      <Text style={[styles.legendText, { color: colors.textSecondary }]}>Low (1-3)</Text>
                    </View>
                    <View style={styles.legendItem}>
                      <View style={[styles.legendDot, { backgroundColor: '#F59E0B' }]} />
                      <Text style={[styles.legendText, { color: colors.textSecondary }]}>Okay (4-6)</Text>
                    </View>
                    <View style={styles.legendItem}>
                      <View style={[styles.legendDot, { backgroundColor: '#22C55E' }]} />
                      <Text style={[styles.legendText, { color: colors.textSecondary }]}>Good (7-10)</Text>
                    </View>
                  </View>
                </View>
              </>
            )}

            {/* Day of Week Analysis */}
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Mood by Day of Week</Text>
            <View style={[styles.weekCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => {
                const avg = analytics.avgByDayOfWeek[day] || 0;
                const isWeekend = day === 'Sat' || day === 'Sun';
                return (
                  <View key={day} style={styles.dayColumn}>
                    <View style={styles.dayBarContainer}>
                      <View
                        style={[
                          styles.dayBar,
                          {
                            height: avg > 0 ? (avg / 10) * 60 : 4,
                            backgroundColor: avg <= 3 ? '#EF4444' : avg <= 6 ? '#F59E0B' : '#22C55E',
                          },
                        ]}
                      />
                    </View>
                    <Text style={[styles.dayLabel, { color: isWeekend ? colors.tint : colors.textSecondary }]}>
                      {day}
                    </Text>
                    <Text style={[styles.dayValue, { color: colors.text }]}>
                      {avg > 0 ? avg.toFixed(1) : '-'}
                    </Text>
                  </View>
                );
              })}
            </View>

            {/* Mood Distribution */}
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Mood Distribution</Text>
            <View style={[styles.distributionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {['Good', 'Okay', 'Low'].map((bucket) => {
                const count = analytics.moodDistribution[bucket] || 0;
                const percentage = analytics.totalEntries > 0
                  ? ((count / analytics.totalEntries) * 100).toFixed(0)
                  : 0;
                const color = bucket === 'Good' ? '#22C55E' : bucket === 'Okay' ? '#F59E0B' : '#EF4444';
                return (
                  <View key={bucket} style={styles.distributionRow}>
                    <View style={styles.distributionLabel}>
                      <View style={[styles.distributionDot, { backgroundColor: color }]} />
                      <Text style={[styles.distributionText, { color: colors.text }]}>{bucket}</Text>
                    </View>
                    <View style={styles.distributionBarContainer}>
                      <View
                        style={[
                          styles.distributionBar,
                          {
                            width: `${percentage}%` as `${number}%`,
                            backgroundColor: color,
                          },
                        ]}
                      />
                    </View>
                    <Text style={[styles.distributionPercent, { color: colors.textSecondary }]}>
                      {percentage}%
                    </Text>
                  </View>
                );
              })}
            </View>

            {/* Top Triggers */}
            {analytics.topTriggers.length > 0 && (
              <>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Common Triggers</Text>
                <View style={[styles.triggersCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  <View style={styles.triggersGrid}>
                    {analytics.topTriggers.map((trigger, index) => (
                      <View
                        key={trigger}
                        style={[styles.triggerChip, { backgroundColor: `${zenith.modules.mind.primary}15` }]}
                      >
                        <Text style={[styles.triggerRank, { color: zenith.modules.mind.primary }]}>
                          #{index + 1}
                        </Text>
                        <Text style={[styles.triggerText, { color: colors.text }]}>{trigger}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </>
            )}

            {/* Insights */}
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Insights</Text>
            <View style={[styles.insightsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {analytics.bestDay && (
                <View style={styles.insightRow}>
                  <Sun size={18} color="#22C55E" />
                  <Text style={[styles.insightText, { color: colors.text }]}>
                    Your best day was{' '}
                    <Text style={{ fontWeight: '700' }}>
                      {new Date(analytics.bestDay).toLocaleDateString('en-US', {
                        weekday: 'long',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </Text>
                  </Text>
                </View>
              )}
              {analytics.worstDay && analytics.worstDay !== analytics.bestDay && (
                <View style={styles.insightRow}>
                  <Moon size={18} color="#F59E0B" />
                  <Text style={[styles.insightText, { color: colors.text }]}>
                    Challenging day:{' '}
                    <Text style={{ fontWeight: '700' }}>
                      {new Date(analytics.worstDay).toLocaleDateString('en-US', {
                        weekday: 'long',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </Text>
                  </Text>
                </View>
              )}
              <View style={styles.insightRow}>
                <Zap size={18} color={zenith.modules.mind.primary} />
                <Text style={[styles.insightText, { color: colors.text }]}>
                  {analytics.streak > 0
                    ? `You've logged ${analytics.streak} days in a row. Keep it up!`
                    : 'Start tracking daily to build insights.'}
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
  headerSubtitle: { fontSize: 13 },
  content: { padding: 20, paddingBottom: 40 },
  loadingContainer: {
    padding: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Time Range
  timeRangeContainer: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 20,
  },
  timeRangeBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  timeRangeText: {
    fontSize: 13,
    fontWeight: '600',
  },
  // Empty
  emptyCard: {
    padding: 40,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    marginTop: 4,
  },
  // Overview
  overviewCard: {
    padding: 20,
    borderRadius: 20,
    marginBottom: 16,
  },
  overviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  overviewTitle: { flex: 1 },
  overviewLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  overviewValue: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 4,
  },
  trendText: {
    fontSize: 13,
    fontWeight: '600',
  },
  overviewDescription: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  // Stats Grid
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 2,
  },
  statSubtitle: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 4,
  },
  // Section
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 12,
  },
  // Chart
  chartCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 24,
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 100,
    marginBottom: 12,
  },
  chartBarContainer: {
    flex: 1,
    alignItems: 'center',
  },
  chartBar: {
    width: 12,
    borderRadius: 6,
    minHeight: 4,
  },
  chartLabel: {
    fontSize: 10,
    marginTop: 6,
  },
  chartLegend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  legendText: {
    fontSize: 11,
  },
  // Week
  weekCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 24,
  },
  dayColumn: {
    flex: 1,
    alignItems: 'center',
  },
  dayBarContainer: {
    height: 60,
    justifyContent: 'flex-end',
  },
  dayBar: {
    width: 20,
    borderRadius: 6,
    minHeight: 4,
  },
  dayLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 8,
  },
  dayValue: {
    fontSize: 10,
    marginTop: 2,
  },
  // Distribution
  distributionCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 24,
  },
  distributionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  distributionLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 70,
    gap: 8,
  },
  distributionDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  distributionText: {
    fontSize: 13,
    fontWeight: '500',
  },
  distributionBarContainer: {
    flex: 1,
    height: 12,
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 6,
    marginHorizontal: 12,
    overflow: 'hidden',
  },
  distributionBar: {
    height: '100%',
    borderRadius: 6,
  },
  distributionPercent: {
    fontSize: 12,
    fontWeight: '600',
    width: 36,
    textAlign: 'right',
  },
  // Triggers
  triggersCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 24,
  },
  triggersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  triggerChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  triggerRank: {
    fontSize: 11,
    fontWeight: '700',
  },
  triggerText: {
    fontSize: 13,
    fontWeight: '500',
  },
  // Insights
  insightsCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  insightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  insightText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
});
