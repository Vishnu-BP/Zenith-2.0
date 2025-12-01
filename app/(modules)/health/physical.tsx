/**
 * ZENITH - Physical Health V2 Dashboard
 * Weight, Sleep, Water Intake, Activities, Daily Notes, Weekly Assessment
 */

import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  Activity,
  ArrowLeft,
  ChevronRight,
  Dumbbell,
  Droplets,
  FileText,
  Flower2,
  Footprints,
  Moon,
  Plus,
  RefreshCw,
  Scale,
  TrendingDown,
  TrendingUp,
  Minus,
  BarChart3,
  Calendar,
  Clock,
  CheckCircle2,
  Circle,
} from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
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
import {
  usePhysicalHealthSummary,
  useWeightTracking,
  useSleepTracking,
  useWaterIntake,
  useFitnessActivities,
  useHealthDailyNotes,
} from '@/hooks/usePhysicalHealthV2';
import {
  SLEEP_QUALITY_LABELS,
  ACTIVITY_TYPES,
  getSleepQualityConfig,
  getActivityTypeConfig,
  FitnessActivityType,
  IntensityLevel,
  WATER_INTERVALS,
} from '@/lib/database.types';

export default function PhysicalHealthScreen() {
  const { colors, zenith } = useTheme();
  const router = useRouter();

  const { summary, loading: summaryLoading, refresh: refreshSummary } = usePhysicalHealthSummary();
  const { logs: weightLogs, analysis: weightAnalysis, canLog: canLogWeight, nextLogDate, logWeight, loading: weightLoading, refresh: refreshWeight } = useWeightTracking();
  const { todayLog: sleepLog, analysis: sleepAnalysis, logSleep, loading: sleepLoading, refresh: refreshSleep } = useSleepTracking();
  const { todayLog: waterLog, progress: waterProgress, completedIntervals, toggleInterval, loading: waterLoading, refresh: refreshWater } = useWaterIntake();
  const { todayActivities, stats: activityStats, logActivity, loading: activityLoading, refresh: refreshActivity } = useFitnessActivities();
  const { todayNote, saveNote, loading: notesLoading, refresh: refreshNotes } = useHealthDailyNotes();

  const [refreshing, setRefreshing] = useState(false);

  // Modals
  const [weightModalVisible, setWeightModalVisible] = useState(false);
  const [sleepModalVisible, setSleepModalVisible] = useState(false);
  const [activityModalVisible, setActivityModalVisible] = useState(false);
  const [noteModalVisible, setNoteModalVisible] = useState(false);

  // Form states
  const [newWeight, setNewWeight] = useState('');
  const [sleepHours, setSleepHours] = useState('');
  const [sleepQuality, setSleepQuality] = useState(3);
  const [activityType, setActivityType] = useState<FitnessActivityType>('exercise');
  const [activityDuration, setActivityDuration] = useState('');
  const [activityIntensity, setActivityIntensity] = useState<IntensityLevel>('moderate');
  const [dailyNote, setDailyNote] = useState(todayNote?.content || '');

  useFocusEffect(
    useCallback(() => {
      refreshAll();
    }, [])
  );

  const refreshAll = async () => {
    await Promise.all([
      refreshSummary(),
      refreshWeight(),
      refreshSleep(),
      refreshWater(),
      refreshActivity(),
      refreshNotes(),
    ]);
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refreshAll();
    setRefreshing(false);
  }, []);

  const handleLogWeight = async () => {
    if (!newWeight) {
      Alert.alert('Error', 'Please enter your weight');
      return;
    }
    try {
      await logWeight(parseFloat(newWeight));
      setWeightModalVisible(false);
      setNewWeight('');
      Alert.alert('Success', 'Weight logged successfully!');
    } catch (err) {
      Alert.alert('Error', 'Failed to log weight');
    }
  };

  const handleLogSleep = async () => {
    if (!sleepHours) {
      Alert.alert('Error', 'Please enter sleep hours');
      return;
    }
    try {
      await logSleep(parseFloat(sleepHours), sleepQuality);
      setSleepModalVisible(false);
      setSleepHours('');
      Alert.alert('Success', 'Sleep logged successfully!');
    } catch (err) {
      Alert.alert('Error', 'Failed to log sleep');
    }
  };

  const handleLogActivity = async () => {
    if (!activityDuration) {
      Alert.alert('Error', 'Please enter duration');
      return;
    }
    try {
      const today = new Date().toISOString().split('T')[0];
      await logActivity({
        date: today,
        activity_type: activityType,
        duration_minutes: parseInt(activityDuration),
        intensity: activityIntensity,
      });
      setActivityModalVisible(false);
      setActivityDuration('');
      Alert.alert('Success', 'Activity logged successfully!');
    } catch (err) {
      Alert.alert('Error', 'Failed to log activity');
    }
  };

  const handleSaveNote = async () => {
    if (!dailyNote.trim()) {
      Alert.alert('Error', 'Please enter a note');
      return;
    }
    try {
      await saveNote(dailyNote);
      setNoteModalVisible(false);
      Alert.alert('Success', 'Note saved!');
    } catch (err) {
      Alert.alert('Error', 'Failed to save note');
    }
  };

  const loading = summaryLoading || weightLoading || sleepLoading || waterLoading || activityLoading || notesLoading;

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
          <Text style={[styles.headerTitle, { color: colors.text }]}>Physical Health</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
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
        {loading && !refreshing ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={zenith.modules.health.primary} />
          </View>
        ) : (
          <>
            {/* Quick Stats Overview */}
            <LinearGradient
              colors={['#10B981', '#059669']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.overviewCard}
            >
              <View style={styles.overviewRow}>
                <View style={styles.overviewItem}>
                  <Scale size={20} color="#FFFFFF" />
                  <Text style={styles.overviewValue}>
                    {summary?.weight.current ? `${summary.weight.current} kg` : '--'}
                  </Text>
                  <View style={styles.trendBadge}>
                    {summary?.weight.trend === 'up' && <TrendingUp size={12} color="#FEF3C7" />}
                    {summary?.weight.trend === 'down' && <TrendingDown size={12} color="#D1FAE5" />}
                    {summary?.weight.trend === 'stable' && <Minus size={12} color="#FFFFFF" />}
                  </View>
                </View>
                <View style={styles.overviewItem}>
                  <Moon size={20} color="#FFFFFF" />
                  <Text style={styles.overviewValue}>
                    {summary?.sleep.avgHours ? `${summary.sleep.avgHours.toFixed(1)}h` : '--'}
                  </Text>
                  <Text style={styles.overviewLabel}>avg sleep</Text>
                </View>
                <View style={styles.overviewItem}>
                  <Activity size={20} color="#FFFFFF" />
                  <Text style={styles.overviewValue}>
                    {summary?.activities.weeklyMinutes || 0}
                  </Text>
                  <Text style={styles.overviewLabel}>mins/week</Text>
                </View>
              </View>
            </LinearGradient>

            {/* Weight Tracking */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleRow}>
                  <View style={[styles.sectionIcon, { backgroundColor: '#10B98115' }]}>
                    <Scale size={18} color="#10B981" />
                  </View>
                  <Text style={[styles.sectionTitle, { color: colors.text }]}>Weight</Text>
                </View>
                <TouchableOpacity
                  onPress={() => setWeightModalVisible(true)}
                  disabled={!canLogWeight}
                  style={[
                    styles.addButton,
                    { backgroundColor: canLogWeight ? '#10B981' : colors.iconBg }
                  ]}
                >
                  <Plus size={18} color={canLogWeight ? '#FFFFFF' : colors.textSecondary} />
                </TouchableOpacity>
              </View>

              <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.weightRow}>
                  <View>
                    <Text style={[styles.weightValue, { color: colors.text }]}>
                      {weightAnalysis?.current ? `${weightAnalysis.current} kg` : 'No data'}
                    </Text>
                    {weightAnalysis?.change && (
                      <View style={styles.changeRow}>
                        {weightAnalysis.change > 0 ? (
                          <TrendingUp size={14} color="#F59E0B" />
                        ) : (
                          <TrendingDown size={14} color="#10B981" />
                        )}
                        <Text style={[styles.changeText, { color: colors.textSecondary }]}>
                          {Math.abs(weightAnalysis.change).toFixed(1)} kg from last
                        </Text>
                      </View>
                    )}
                  </View>
                  {!canLogWeight && nextLogDate && (
                    <View style={[styles.nextLogBadge, { backgroundColor: colors.iconBg }]}>
                      <Calendar size={12} color={colors.textSecondary} />
                      <Text style={[styles.nextLogText, { color: colors.textSecondary }]}>
                        Next: {nextLogDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                      </Text>
                    </View>
                  )}
                </View>
                <Text style={[styles.hintText, { color: colors.textSecondary }]}>
                  Log weight every 15 days for better tracking
                </Text>
              </View>
            </View>

            {/* Sleep Tracking */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleRow}>
                  <View style={[styles.sectionIcon, { backgroundColor: '#8B5CF615' }]}>
                    <Moon size={18} color="#8B5CF6" />
                  </View>
                  <Text style={[styles.sectionTitle, { color: colors.text }]}>Sleep</Text>
                </View>
                <TouchableOpacity
                  onPress={() => setSleepModalVisible(true)}
                  style={[styles.addButton, { backgroundColor: '#8B5CF6' }]}
                >
                  <Plus size={18} color="#FFFFFF" />
                </TouchableOpacity>
              </View>

              <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                {sleepLog ? (
                  <View style={styles.sleepRow}>
                    <View>
                      <Text style={[styles.sleepValue, { color: colors.text }]}>
                        {sleepLog.sleep_hours} hours
                      </Text>
                      <View style={styles.qualityRow}>
                        <View
                          style={[
                            styles.qualityBadge,
                            { backgroundColor: getSleepQualityConfig(sleepLog.quality).color + '20' }
                          ]}
                        >
                          <Text
                            style={[
                              styles.qualityText,
                              { color: getSleepQualityConfig(sleepLog.quality).color }
                            ]}
                          >
                            {getSleepQualityConfig(sleepLog.quality).label}
                          </Text>
                        </View>
                      </View>
                    </View>
                    <CheckCircle2 size={24} color="#10B981" />
                  </View>
                ) : (
                  <Text style={[styles.noDataText, { color: colors.textSecondary }]}>
                    Log today&apos;s sleep to track your rest patterns
                  </Text>
                )}
                {sleepAnalysis && (
                  <View style={styles.sleepStats}>
                    <View style={styles.sleepStat}>
                      <Text style={[styles.sleepStatLabel, { color: colors.textSecondary }]}>7-day avg</Text>
                      <Text style={[styles.sleepStatValue, { color: colors.text }]}>
                        {sleepAnalysis.avgHours.toFixed(1)}h
                      </Text>
                    </View>
                    <View style={styles.sleepStat}>
                      <Text style={[styles.sleepStatLabel, { color: colors.textSecondary }]}>Quality avg</Text>
                      <Text style={[styles.sleepStatValue, { color: colors.text }]}>
                        {sleepAnalysis.avgQuality.toFixed(1)}/5
                      </Text>
                    </View>
                  </View>
                )}
              </View>
            </View>

            {/* Water Intake */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleRow}>
                  <View style={[styles.sectionIcon, { backgroundColor: '#06B6D415' }]}>
                    <Droplets size={18} color="#06B6D4" />
                  </View>
                  <Text style={[styles.sectionTitle, { color: colors.text }]}>Water Intake</Text>
                </View>
                <Text style={[styles.progressText, { color: '#06B6D4' }]}>
                  {waterProgress.toFixed(0)}%
                </Text>
              </View>

              <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
                {waterLog && (
                  <>
                    <View style={styles.waterHeader}>
                      <Text style={[styles.waterTarget, { color: colors.text }]}>
                        {waterLog.total_consumed.toFixed(1)} / {waterLog.target_liters} L
                      </Text>
                      <Text style={[styles.waterIntervals, { color: colors.textSecondary }]}>
                        {completedIntervals}/{waterLog.intervals.length} intervals
                      </Text>
                    </View>

                    {/* Progress bar */}
                    <View style={[styles.progressBar, { backgroundColor: colors.iconBg }]}>
                      <View
                        style={[
                          styles.progressFill,
                          { width: `${Math.min(waterProgress, 100)}%`, backgroundColor: '#06B6D4' }
                        ]}
                      />
                    </View>

                    {/* Intervals */}
                    <View style={styles.intervalsGrid}>
                      {waterLog.intervals.map((interval, index) => (
                        <TouchableOpacity
                          key={index}
                          onPress={() => toggleInterval(index)}
                          style={[
                            styles.intervalItem,
                            {
                              backgroundColor: interval.completed ? '#06B6D420' : colors.iconBg,
                              borderColor: interval.completed ? '#06B6D4' : 'transparent',
                            }
                          ]}
                        >
                          {interval.completed ? (
                            <CheckCircle2 size={16} color="#06B6D4" />
                          ) : (
                            <Circle size={16} color={colors.textSecondary} />
                          )}
                          <Text style={[styles.intervalTime, { color: interval.completed ? '#06B6D4' : colors.textSecondary }]}>
                            {WATER_INTERVALS[index]?.label || interval.time}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </>
                )}
              </View>
            </View>

            {/* Activities Section */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleRow}>
                  <View style={[styles.sectionIcon, { backgroundColor: '#EF444415' }]}>
                    <Activity size={18} color="#EF4444" />
                  </View>
                  <Text style={[styles.sectionTitle, { color: colors.text }]}>Activities</Text>
                </View>
                <TouchableOpacity
                  onPress={() => setActivityModalVisible(true)}
                  style={[styles.addButton, { backgroundColor: '#EF4444' }]}
                >
                  <Plus size={18} color="#FFFFFF" />
                </TouchableOpacity>
              </View>

              {/* Activity Type Cards */}
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.activityScroll}>
                {ACTIVITY_TYPES.slice(0, 4).map((type) => (
                  <TouchableOpacity
                    key={type.id}
                    onPress={() => router.push(`/(modules)/health/${type.id}` as any)}
                    style={[
                      styles.activityTypeCard,
                      { backgroundColor: colors.card, borderColor: colors.border }
                    ]}
                  >
                    <View style={[styles.activityTypeIcon, { backgroundColor: type.color + '15' }]}>
                      {type.id === 'exercise' && <Dumbbell size={20} color={type.color} />}
                      {type.id === 'yoga' && <Flower2 size={20} color={type.color} />}
                      {type.id === 'jogging' && <Footprints size={20} color={type.color} />}
                      {type.id === 'walk' && <Footprints size={20} color={type.color} />}
                    </View>
                    <Text style={[styles.activityTypeLabel, { color: colors.text }]}>{type.label}</Text>
                    <ChevronRight size={16} color={colors.textSecondary} />
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {/* Today's Activities */}
              {todayActivities.length > 0 && (
                <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border, marginTop: 12 }]}>
                  <Text style={[styles.cardSubtitle, { color: colors.textSecondary }]}>Today</Text>
                  {todayActivities.map((activity) => (
                    <View key={activity.id} style={styles.activityItem}>
                      <View style={[styles.activityDot, { backgroundColor: getActivityTypeConfig(activity.activity_type).color }]} />
                      <Text style={[styles.activityName, { color: colors.text }]}>
                        {getActivityTypeConfig(activity.activity_type).label}
                      </Text>
                      <Text style={[styles.activityDuration, { color: colors.textSecondary }]}>
                        {activity.duration_minutes} min
                      </Text>
                    </View>
                  ))}
                </View>
              )}

              {/* Weekly Stats */}
              {activityStats && (
                <View style={[styles.statsRow, { marginTop: 12 }]}>
                  <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <Clock size={16} color="#F59E0B" />
                    <Text style={[styles.statCardValue, { color: colors.text }]}>{activityStats.totalMinutes}</Text>
                    <Text style={[styles.statCardLabel, { color: colors.textSecondary }]}>mins this week</Text>
                  </View>
                  <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                    <BarChart3 size={16} color="#8B5CF6" />
                    <Text style={[styles.statCardValue, { color: colors.text }]}>{activityStats.totalCalories}</Text>
                    <Text style={[styles.statCardLabel, { color: colors.textSecondary }]}>calories</Text>
                  </View>
                </View>
              )}
            </View>

            {/* Daily Notes */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <View style={styles.sectionTitleRow}>
                  <View style={[styles.sectionIcon, { backgroundColor: '#F59E0B15' }]}>
                    <FileText size={18} color="#F59E0B" />
                  </View>
                  <Text style={[styles.sectionTitle, { color: colors.text }]}>Daily Notes</Text>
                </View>
                <TouchableOpacity
                  onPress={() => {
                    setDailyNote(todayNote?.content || '');
                    setNoteModalVisible(true);
                  }}
                  style={[styles.addButton, { backgroundColor: '#F59E0B' }]}
                >
                  <Plus size={18} color="#FFFFFF" />
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                onPress={() => {
                  setDailyNote(todayNote?.content || '');
                  setNoteModalVisible(true);
                }}
                style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                {todayNote ? (
                  <Text style={[styles.notePreview, { color: colors.text }]} numberOfLines={3}>
                    {todayNote.content}
                  </Text>
                ) : (
                  <Text style={[styles.noDataText, { color: colors.textSecondary }]}>
                    Tap to add health notes for today...
                  </Text>
                )}
              </TouchableOpacity>
            </View>

            {/* Weekly Assessment Link */}
            <TouchableOpacity
              onPress={() => router.push('/(modules)/health/weekly-assessment' as any)}
              style={[styles.assessmentCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <View style={styles.assessmentLeft}>
                <View style={[styles.sectionIcon, { backgroundColor: '#6366F115' }]}>
                  <BarChart3 size={18} color="#6366F1" />
                </View>
                <View>
                  <Text style={[styles.assessmentTitle, { color: colors.text }]}>Weekly Assessment</Text>
                  <Text style={[styles.assessmentSubtitle, { color: colors.textSecondary }]}>
                    View your weekly health analysis
                  </Text>
                </View>
              </View>
              <ChevronRight size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </>
        )}
      </ScrollView>

      {/* Weight Modal */}
      <Modal visible={weightModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Log Weight</Text>
            <View style={[styles.modalInput, { backgroundColor: colors.iconBg, borderColor: colors.border }]}>
              <TextInput
                style={[styles.modalInputText, { color: colors.text }]}
                value={newWeight}
                onChangeText={setNewWeight}
                placeholder="Enter weight in kg"
                placeholderTextColor={colors.textSecondary}
                keyboardType="decimal-pad"
                autoFocus
              />
              <Text style={[styles.modalInputUnit, { color: colors.textSecondary }]}>kg</Text>
            </View>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                onPress={() => setWeightModalVisible(false)}
                style={[styles.modalButton, { backgroundColor: colors.iconBg }]}
              >
                <Text style={[styles.modalButtonText, { color: colors.text }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleLogWeight}
                style={[styles.modalButton, { backgroundColor: '#10B981' }]}
              >
                <Text style={[styles.modalButtonText, { color: '#FFFFFF' }]}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Sleep Modal */}
      <Modal visible={sleepModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Log Sleep</Text>
            <View style={[styles.modalInput, { backgroundColor: colors.iconBg, borderColor: colors.border }]}>
              <TextInput
                style={[styles.modalInputText, { color: colors.text }]}
                value={sleepHours}
                onChangeText={setSleepHours}
                placeholder="Enter hours"
                placeholderTextColor={colors.textSecondary}
                keyboardType="decimal-pad"
                autoFocus
              />
              <Text style={[styles.modalInputUnit, { color: colors.textSecondary }]}>hours</Text>
            </View>
            <Text style={[styles.qualityLabel, { color: colors.text }]}>Sleep Quality</Text>
            <View style={styles.qualityButtons}>
              {SLEEP_QUALITY_LABELS.map((q) => (
                <TouchableOpacity
                  key={q.value}
                  onPress={() => setSleepQuality(q.value)}
                  style={[
                    styles.qualityButton,
                    {
                      backgroundColor: sleepQuality === q.value ? q.color : colors.iconBg,
                    }
                  ]}
                >
                  <Text
                    style={[
                      styles.qualityButtonText,
                      { color: sleepQuality === q.value ? '#FFFFFF' : colors.textSecondary }
                    ]}
                  >
                    {q.value}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                onPress={() => setSleepModalVisible(false)}
                style={[styles.modalButton, { backgroundColor: colors.iconBg }]}
              >
                <Text style={[styles.modalButtonText, { color: colors.text }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleLogSleep}
                style={[styles.modalButton, { backgroundColor: '#8B5CF6' }]}
              >
                <Text style={[styles.modalButtonText, { color: '#FFFFFF' }]}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Activity Modal */}
      <Modal visible={activityModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Log Activity</Text>

            <Text style={[styles.qualityLabel, { color: colors.text }]}>Activity Type</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeScroll}>
              {ACTIVITY_TYPES.map((type) => (
                <TouchableOpacity
                  key={type.id}
                  onPress={() => setActivityType(type.id)}
                  style={[
                    styles.typeButton,
                    {
                      backgroundColor: activityType === type.id ? type.color : colors.iconBg,
                    }
                  ]}
                >
                  <Text
                    style={[
                      styles.typeButtonText,
                      { color: activityType === type.id ? '#FFFFFF' : colors.textSecondary }
                    ]}
                  >
                    {type.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={[styles.modalInput, { backgroundColor: colors.iconBg, borderColor: colors.border, marginTop: 16 }]}>
              <TextInput
                style={[styles.modalInputText, { color: colors.text }]}
                value={activityDuration}
                onChangeText={setActivityDuration}
                placeholder="Duration"
                placeholderTextColor={colors.textSecondary}
                keyboardType="number-pad"
              />
              <Text style={[styles.modalInputUnit, { color: colors.textSecondary }]}>minutes</Text>
            </View>

            <Text style={[styles.qualityLabel, { color: colors.text, marginTop: 16 }]}>Intensity</Text>
            <View style={styles.qualityButtons}>
              {(['low', 'moderate', 'high', 'very_high'] as IntensityLevel[]).map((level) => (
                <TouchableOpacity
                  key={level}
                  onPress={() => setActivityIntensity(level)}
                  style={[
                    styles.qualityButton,
                    {
                      backgroundColor: activityIntensity === level ? '#EF4444' : colors.iconBg,
                      paddingHorizontal: 12,
                    }
                  ]}
                >
                  <Text
                    style={[
                      styles.qualityButtonText,
                      { color: activityIntensity === level ? '#FFFFFF' : colors.textSecondary, fontSize: 11 }
                    ]}
                  >
                    {level.replace('_', ' ')}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                onPress={() => setActivityModalVisible(false)}
                style={[styles.modalButton, { backgroundColor: colors.iconBg }]}
              >
                <Text style={[styles.modalButtonText, { color: colors.text }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleLogActivity}
                style={[styles.modalButton, { backgroundColor: '#EF4444' }]}
              >
                <Text style={[styles.modalButtonText, { color: '#FFFFFF' }]}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Note Modal */}
      <Modal visible={noteModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Daily Health Note</Text>
            <View style={[styles.noteInput, { backgroundColor: colors.iconBg, borderColor: colors.border }]}>
              <TextInput
                style={[styles.noteInputText, { color: colors.text }]}
                value={dailyNote}
                onChangeText={setDailyNote}
                placeholder="How do you feel today? Any symptoms, observations..."
                placeholderTextColor={colors.textSecondary}
                multiline
                numberOfLines={5}
                textAlignVertical="top"
                autoFocus
              />
            </View>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                onPress={() => setNoteModalVisible(false)}
                style={[styles.modalButton, { backgroundColor: colors.iconBg }]}
              >
                <Text style={[styles.modalButtonText, { color: colors.text }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSaveNote}
                style={[styles.modalButton, { backgroundColor: '#F59E0B' }]}
              >
                <Text style={[styles.modalButtonText, { color: '#FFFFFF' }]}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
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
  content: { padding: 20, paddingBottom: 40 },
  loadingContainer: {
    padding: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Overview Card
  overviewCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  overviewRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  overviewItem: {
    alignItems: 'center',
    gap: 6,
  },
  overviewValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  overviewLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.8)',
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  // Section
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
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
  addButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressText: {
    fontSize: 14,
    fontWeight: '700',
  },

  // Card
  card: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
  },
  cardSubtitle: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
  },

  // Weight
  weightRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  weightValue: {
    fontSize: 24,
    fontWeight: '700',
  },
  changeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  changeText: {
    fontSize: 12,
  },
  nextLogBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  nextLogText: {
    fontSize: 11,
    fontWeight: '500',
  },
  hintText: {
    fontSize: 12,
    fontStyle: 'italic',
  },

  // Sleep
  sleepRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sleepValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  qualityRow: {
    flexDirection: 'row',
    marginTop: 4,
  },
  qualityBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  qualityText: {
    fontSize: 12,
    fontWeight: '600',
  },
  sleepStats: {
    flexDirection: 'row',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
    gap: 24,
  },
  sleepStat: {},
  sleepStatLabel: {
    fontSize: 11,
  },
  sleepStatValue: {
    fontSize: 14,
    fontWeight: '600',
  },

  // Water
  waterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  waterTarget: {
    fontSize: 18,
    fontWeight: '700',
  },
  waterIntervals: {
    fontSize: 12,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    marginBottom: 16,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  intervalsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  intervalItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  intervalTime: {
    fontSize: 11,
    fontWeight: '500',
  },

  // Activities
  activityScroll: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  activityTypeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginRight: 10,
    gap: 10,
  },
  activityTypeIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityTypeLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 10,
  },
  activityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  activityName: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
  },
  activityDuration: {
    fontSize: 13,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    gap: 4,
  },
  statCardValue: {
    fontSize: 18,
    fontWeight: '700',
  },
  statCardLabel: {
    fontSize: 11,
  },

  // Notes
  notePreview: {
    fontSize: 14,
    lineHeight: 20,
  },
  noDataText: {
    fontSize: 14,
    textAlign: 'center',
    paddingVertical: 8,
  },

  // Assessment Link
  assessmentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 8,
  },
  assessmentLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  assessmentTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  assessmentSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 20,
  },
  modalInput: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
  },
  modalInputText: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    paddingVertical: 14,
  },
  modalInputUnit: {
    fontSize: 14,
  },
  qualityLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 20,
    marginBottom: 10,
  },
  qualityButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  qualityButton: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qualityButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  typeScroll: {
    marginHorizontal: -24,
    paddingHorizontal: 24,
  },
  typeButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    marginRight: 8,
  },
  typeButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  noteInput: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
  },
  noteInputText: {
    fontSize: 15,
    minHeight: 120,
    lineHeight: 22,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
