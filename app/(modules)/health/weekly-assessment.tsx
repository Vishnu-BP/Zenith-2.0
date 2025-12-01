/**
 * ZENITH - Weekly Health Assessment Screen
 * View weekly health analysis with charts and insights
 */

import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  Activity,
  ArrowLeft,
  BarChart3,
  Calendar,
  CheckCircle2,
  Droplets,
  Dumbbell,
  Flower2,
  Moon,
  RefreshCw,
  Scale,
  Star,
  Target,
  TrendingDown,
  TrendingUp,
  Minus,
} from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import {
  useWeeklyAssessment,
  useSleepTracking,
  useFitnessActivities,
  useWaterIntake,
  useWeightTracking,
} from '@/hooks/usePhysicalHealthV2';
import { getSleepQualityConfig } from '@/lib/database.types';

const { width } = Dimensions.get('window');
const CHART_WIDTH = width - 80;

export default function WeeklyAssessmentScreen() {
  const { colors, zenith } = useTheme();
  const router = useRouter();

  const { assessments, currentWeek, generateCurrentWeekAssessment, loading: assessmentLoading, refresh: refreshAssessment } = useWeeklyAssessment();
  const { logs: sleepLogs, analysis: sleepAnalysis, loading: sleepLoading, refresh: refreshSleep } = useSleepTracking(7);
  const { stats: activityStats, activities, loading: activityLoading, refresh: refreshActivity } = useFitnessActivities(7);
  const { weeklyLogs: waterLogs, loading: waterLoading, refresh: refreshWater } = useWaterIntake();
  const { analysis: weightAnalysis, logs: weightLogs, loading: weightLoading, refresh: refreshWeight } = useWeightTracking();

  const [refreshing, setRefreshing] = useState(false);
  const [generating, setGenerating] = useState(false);

  useFocusEffect(
    useCallback(() => {
      refreshAll();
    }, [])
  );

  const refreshAll = async () => {
    await Promise.all([
      refreshAssessment(),
      refreshSleep(),
      refreshActivity(),
      refreshWater(),
      refreshWeight(),
    ]);
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refreshAll();
    setRefreshing(false);
  }, []);

  const handleGenerateAssessment = async () => {
    setGenerating(true);
    try {
      await generateCurrentWeekAssessment();
      Alert.alert('Success', 'Weekly assessment generated!');
    } catch (err) {
      Alert.alert('Error', 'Failed to generate assessment');
    } finally {
      setGenerating(false);
    }
  };

  const getWeekDates = () => {
    const now = new Date();
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(now.setDate(diff));
    const sunday = new Date(monday);
    sunday.setDate(sunday.getDate() + 6);

    return {
      start: monday.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      end: sunday.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    };
  };

  const weekDates = getWeekDates();
  const loading = assessmentLoading || sleepLoading || activityLoading || waterLoading || weightLoading;

  // Calculate daily sleep data for chart
  const sleepChartData = sleepLogs.slice(0, 7).reverse().map((log) => ({
    day: new Date(log.date).toLocaleDateString('en-US', { weekday: 'short' }),
    hours: log.sleep_hours,
    quality: log.quality,
  }));

  // Calculate activity breakdown
  const activityBreakdown = activityStats?.byType || [];

  // Calculate water achievement rate
  const waterAchievementRate = waterLogs.length > 0
    ? (waterLogs.filter((log) => log.total_consumed >= log.target_liters).length / waterLogs.length) * 100
    : 0;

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
          <Text style={[styles.headerTitle, { color: colors.text }]}>Weekly Assessment</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            {weekDates.start} - {weekDates.end}
          </Text>
        </View>
        <TouchableOpacity
          onPress={handleGenerateAssessment}
          disabled={generating}
          style={[styles.generateButton, { backgroundColor: '#6366F1' }]}
        >
          {generating ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <RefreshCw size={18} color="#FFFFFF" />
          )}
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.tint} />
        }
      >
        {loading && !refreshing ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#6366F1" />
          </View>
        ) : (
          <>
            {/* Overall Score */}
            <LinearGradient
              colors={['#6366F1', '#4F46E5']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.scoreCard}
            >
              <View style={styles.scoreHeader}>
                <Star size={24} color="#FDE68A" />
                <Text style={styles.scoreLabel}>Overall Health Score</Text>
              </View>
              <Text style={styles.scoreValue}>
                {currentWeek?.overall_rating || '--'}/10
              </Text>
              <Text style={styles.scoreSub}>Based on this week&apos;s data</Text>
            </LinearGradient>

            {/* Weight Section */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={[styles.sectionIcon, { backgroundColor: '#10B98115' }]}>
                  <Scale size={18} color="#10B981" />
                </View>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Weight</Text>
              </View>
              <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.weightRow}>
                  <View>
                    <Text style={[styles.weightValue, { color: colors.text }]}>
                      {weightAnalysis?.current ? `${weightAnalysis.current} kg` : 'No data'}
                    </Text>
                    {weightAnalysis?.change && (
                      <View style={styles.trendRow}>
                        {weightAnalysis.change > 0 ? (
                          <TrendingUp size={16} color="#F59E0B" />
                        ) : weightAnalysis.change < 0 ? (
                          <TrendingDown size={16} color="#10B981" />
                        ) : (
                          <Minus size={16} color={colors.textSecondary} />
                        )}
                        <Text style={[styles.trendText, { color: colors.textSecondary }]}>
                          {weightAnalysis.change > 0 ? '+' : ''}{weightAnalysis.change.toFixed(1)} kg from previous
                        </Text>
                      </View>
                    )}
                  </View>
                </View>
              </View>
            </View>

            {/* Sleep Analysis */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={[styles.sectionIcon, { backgroundColor: '#8B5CF615' }]}>
                  <Moon size={18} color="#8B5CF6" />
                </View>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Sleep Analysis</Text>
              </View>
              <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                {sleepAnalysis ? (
                  <>
                    <View style={styles.sleepStats}>
                      <View style={styles.sleepStatItem}>
                        <Text style={[styles.sleepStatValue, { color: colors.text }]}>
                          {sleepAnalysis.avgHours.toFixed(1)}h
                        </Text>
                        <Text style={[styles.sleepStatLabel, { color: colors.textSecondary }]}>Avg Hours</Text>
                      </View>
                      <View style={styles.sleepStatItem}>
                        <Text style={[styles.sleepStatValue, { color: colors.text }]}>
                          {sleepAnalysis.avgQuality.toFixed(1)}/5
                        </Text>
                        <Text style={[styles.sleepStatLabel, { color: colors.textSecondary }]}>Avg Quality</Text>
                      </View>
                      <View style={styles.sleepStatItem}>
                        <Text style={[styles.sleepStatValue, { color: colors.text }]}>
                          {sleepLogs.length}
                        </Text>
                        <Text style={[styles.sleepStatLabel, { color: colors.textSecondary }]}>Days Logged</Text>
                      </View>
                    </View>

                    {/* Simple Bar Chart */}
                    {sleepChartData.length > 0 && (
                      <View style={styles.chartContainer}>
                        <Text style={[styles.chartTitle, { color: colors.textSecondary }]}>Daily Sleep Hours</Text>
                        <View style={styles.barChart}>
                          {sleepChartData.map((item, index) => (
                            <View key={index} style={styles.barItem}>
                              <View style={styles.barWrapper}>
                                <View
                                  style={[
                                    styles.bar,
                                    {
                                      height: `${(item.hours / 12) * 100}%`,
                                      backgroundColor: getSleepQualityConfig(item.quality).color,
                                    }
                                  ]}
                                />
                              </View>
                              <Text style={[styles.barLabel, { color: colors.textSecondary }]}>{item.day}</Text>
                              <Text style={[styles.barValue, { color: colors.text }]}>{item.hours}h</Text>
                            </View>
                          ))}
                        </View>
                      </View>
                    )}
                  </>
                ) : (
                  <Text style={[styles.noDataText, { color: colors.textSecondary }]}>
                    No sleep data for this week
                  </Text>
                )}
              </View>
            </View>

            {/* Activity Breakdown */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={[styles.sectionIcon, { backgroundColor: '#EF444415' }]}>
                  <Activity size={18} color="#EF4444" />
                </View>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Activity Breakdown</Text>
              </View>
              <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                {activityStats && activityStats.totalMinutes > 0 ? (
                  <>
                    <View style={styles.activityStats}>
                      <View style={styles.activityStatItem}>
                        <Text style={[styles.activityStatValue, { color: colors.text }]}>
                          {activityStats.totalMinutes}
                        </Text>
                        <Text style={[styles.activityStatLabel, { color: colors.textSecondary }]}>Total Minutes</Text>
                      </View>
                      <View style={styles.activityStatItem}>
                        <Text style={[styles.activityStatValue, { color: colors.text }]}>
                          {activityStats.totalCalories}
                        </Text>
                        <Text style={[styles.activityStatLabel, { color: colors.textSecondary }]}>Calories</Text>
                      </View>
                      <View style={styles.activityStatItem}>
                        <Text style={[styles.activityStatValue, { color: colors.text }]}>
                          {activities.length}
                        </Text>
                        <Text style={[styles.activityStatLabel, { color: colors.textSecondary }]}>Sessions</Text>
                      </View>
                    </View>

                    {/* Activity Type Breakdown */}
                    <View style={styles.breakdownContainer}>
                      {activityBreakdown.map((item) => {
                        const percentage = (item.minutes / activityStats.totalMinutes) * 100;
                        const getIcon = () => {
                          switch (item.type) {
                            case 'exercise': return <Dumbbell size={14} color="#EF4444" />;
                            case 'yoga': return <Flower2 size={14} color="#8B5CF6" />;
                            default: return <Activity size={14} color="#F97316" />;
                          }
                        };
                        return (
                          <View key={item.type} style={styles.breakdownItem}>
                            <View style={styles.breakdownLeft}>
                              {getIcon()}
                              <Text style={[styles.breakdownLabel, { color: colors.text }]}>
                                {item.type.charAt(0).toUpperCase() + item.type.slice(1)}
                              </Text>
                            </View>
                            <View style={styles.breakdownRight}>
                              <View style={[styles.breakdownBar, { backgroundColor: colors.iconBg }]}>
                                <View
                                  style={[
                                    styles.breakdownProgress,
                                    { width: `${percentage}%`, backgroundColor: '#6366F1' }
                                  ]}
                                />
                              </View>
                              <Text style={[styles.breakdownValue, { color: colors.textSecondary }]}>
                                {item.minutes}m
                              </Text>
                            </View>
                          </View>
                        );
                      })}
                    </View>
                  </>
                ) : (
                  <Text style={[styles.noDataText, { color: colors.textSecondary }]}>
                    No activity data for this week
                  </Text>
                )}
              </View>
            </View>

            {/* Water Intake */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={[styles.sectionIcon, { backgroundColor: '#06B6D415' }]}>
                  <Droplets size={18} color="#06B6D4" />
                </View>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Water Intake</Text>
              </View>
              <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.waterStats}>
                  <View style={styles.waterStatItem}>
                    <Text style={[styles.waterStatValue, { color: colors.text }]}>
                      {waterAchievementRate.toFixed(0)}%
                    </Text>
                    <Text style={[styles.waterStatLabel, { color: colors.textSecondary }]}>Goal Achievement</Text>
                  </View>
                  <View style={styles.waterStatItem}>
                    <Text style={[styles.waterStatValue, { color: colors.text }]}>
                      {waterLogs.length}
                    </Text>
                    <Text style={[styles.waterStatLabel, { color: colors.textSecondary }]}>Days Tracked</Text>
                  </View>
                </View>

                {/* Achievement Ring */}
                <View style={styles.ringContainer}>
                  <View style={[styles.ring, { borderColor: colors.iconBg }]}>
                    <View
                      style={[
                        styles.ringFill,
                        { transform: [{ rotate: `${(waterAchievementRate / 100) * 360}deg` }] }
                      ]}
                    />
                    <View style={[styles.ringCenter, { backgroundColor: colors.card }]}>
                      {waterAchievementRate >= 70 ? (
                        <CheckCircle2 size={32} color="#10B981" />
                      ) : (
                        <Target size={32} color="#F59E0B" />
                      )}
                    </View>
                  </View>
                  <Text style={[styles.ringLabel, { color: colors.textSecondary }]}>
                    {waterAchievementRate >= 70 ? 'Great job staying hydrated!' : 'Keep working on your water goals'}
                  </Text>
                </View>
              </View>
            </View>

            {/* Weekly Insights */}
            {currentWeek && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <View style={[styles.sectionIcon, { backgroundColor: '#F59E0B15' }]}>
                    <BarChart3 size={18} color="#F59E0B" />
                  </View>
                  <Text style={[styles.sectionTitle, { color: colors.text }]}>Weekly Insights</Text>
                </View>
                <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                  {currentWeek.highlights && currentWeek.highlights.length > 0 && (
                    <View style={styles.insightSection}>
                      <Text style={[styles.insightTitle, { color: '#10B981' }]}>Highlights</Text>
                      {currentWeek.highlights.map((item, index) => (
                        <View key={index} style={styles.insightItem}>
                          <CheckCircle2 size={14} color="#10B981" />
                          <Text style={[styles.insightText, { color: colors.text }]}>{item}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                  {currentWeek.improvements && currentWeek.improvements.length > 0 && (
                    <View style={styles.insightSection}>
                      <Text style={[styles.insightTitle, { color: '#F59E0B' }]}>Areas to Improve</Text>
                      {currentWeek.improvements.map((item, index) => (
                        <View key={index} style={styles.insightItem}>
                          <Target size={14} color="#F59E0B" />
                          <Text style={[styles.insightText, { color: colors.text }]}>{item}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                  {currentWeek.notes && (
                    <View style={styles.insightSection}>
                      <Text style={[styles.insightTitle, { color: colors.textSecondary }]}>Notes</Text>
                      <Text style={[styles.insightText, { color: colors.text }]}>{currentWeek.notes}</Text>
                    </View>
                  )}
                </View>
              </View>
            )}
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
  generateButton: {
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

  // Score Card
  scoreCard: {
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
    alignItems: 'center',
  },
  scoreHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  scoreLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
  },
  scoreValue: {
    fontSize: 48,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  scoreSub: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 4,
  },

  // Section
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  sectionIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
  },

  // Card
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
  },

  // Weight
  weightRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  weightValue: {
    fontSize: 24,
    fontWeight: '700',
  },
  trendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  trendText: {
    fontSize: 13,
  },

  // Sleep
  sleepStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  sleepStatItem: {
    alignItems: 'center',
  },
  sleepStatValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  sleepStatLabel: {
    fontSize: 11,
    marginTop: 2,
  },

  // Chart
  chartContainer: {
    marginTop: 8,
  },
  chartTitle: {
    fontSize: 12,
    marginBottom: 12,
  },
  barChart: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 120,
  },
  barItem: {
    flex: 1,
    alignItems: 'center',
  },
  barWrapper: {
    height: 80,
    width: 24,
    justifyContent: 'flex-end',
  },
  bar: {
    width: '100%',
    borderRadius: 4,
    minHeight: 4,
  },
  barLabel: {
    fontSize: 10,
    marginTop: 6,
  },
  barValue: {
    fontSize: 10,
    fontWeight: '600',
  },

  // Activity
  activityStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  activityStatItem: {
    alignItems: 'center',
  },
  activityStatValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  activityStatLabel: {
    fontSize: 11,
    marginTop: 2,
  },
  breakdownContainer: {
    gap: 12,
  },
  breakdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  breakdownLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    width: 100,
  },
  breakdownLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  breakdownRight: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  breakdownBar: {
    flex: 1,
    height: 8,
    borderRadius: 4,
  },
  breakdownProgress: {
    height: '100%',
    borderRadius: 4,
  },
  breakdownValue: {
    fontSize: 12,
    width: 35,
    textAlign: 'right',
  },

  // Water
  waterStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  waterStatItem: {
    alignItems: 'center',
  },
  waterStatValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  waterStatLabel: {
    fontSize: 11,
    marginTop: 2,
  },
  ringContainer: {
    alignItems: 'center',
    paddingVertical: 10,
  },
  ring: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ringFill: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 6,
    borderColor: '#06B6D4',
    borderTopColor: 'transparent',
    borderLeftColor: 'transparent',
  },
  ringCenter: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ringLabel: {
    fontSize: 12,
    marginTop: 12,
    textAlign: 'center',
  },

  // Insights
  insightSection: {
    marginBottom: 16,
  },
  insightTitle: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
  },
  insightItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 6,
  },
  insightText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },

  noDataText: {
    fontSize: 14,
    textAlign: 'center',
    paddingVertical: 20,
  },
});
