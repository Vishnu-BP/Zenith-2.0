/**
 * ZENITH - Mental Health Screen
 * Track mood, energy, stress, gratitude, and journal entries
 */

import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Battery,
  BookHeart,
  Brain,
  Heart,
  Save,
  Smile,
  Sparkles,
  Zap,
} from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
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
import { useMentalHealth, useMentalHealthLogs } from '@/hooks/useHealth';

const MOOD_OPTIONS = [
  { emoji: '😢', label: 'Struggling', value: 1 },
  { emoji: '😔', label: 'Low', value: 3 },
  { emoji: '😐', label: 'Okay', value: 5 },
  { emoji: '🙂', label: 'Good', value: 7 },
  { emoji: '😊', label: 'Great', value: 9 },
];

const ACTIVITY_OPTIONS = [
  'Exercise', 'Meditation', 'Reading', 'Social', 'Nature',
  'Creative', 'Music', 'Gaming', 'Work', 'Rest',
];

const COPING_STRATEGIES = [
  'Deep breathing', 'Meditation', 'Exercise', 'Journaling',
  'Talking to someone', 'Taking a break', 'Going outside', 'Listening to music',
];

export default function MentalHealthScreen() {
  const { colors, zenith } = useTheme();
  const router = useRouter();

  const { data: todayData, save, isLoading: isSaving } = useMentalHealth();
  const { logs, isLoading, refresh } = useMentalHealthLogs({ limit: 7 });
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form state
  const [moodScore, setMoodScore] = useState<number | null>(null);
  const [energyLevel, setEnergyLevel] = useState('');
  const [stressLevel, setStressLevel] = useState('');
  const [anxietyLevel, setAnxietyLevel] = useState('');
  const [sleepQuality, setSleepQuality] = useState('');
  const [gratitude, setGratitude] = useState<string[]>(['', '', '']);
  const [journalEntry, setJournalEntry] = useState('');
  const [selectedActivities, setSelectedActivities] = useState<string[]>([]);
  const [triggers, setTriggers] = useState('');
  const [selectedCoping, setSelectedCoping] = useState<string[]>([]);

  // Load today's data into form
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  // Populate form when today's data loads
  React.useEffect(() => {
    if (todayData) {
      setMoodScore(todayData.mood_score);
      setEnergyLevel(todayData.energy_level?.toString() || '');
      setStressLevel(todayData.stress_level?.toString() || '');
      setAnxietyLevel(todayData.anxiety_level?.toString() || '');
      setSleepQuality(todayData.sleep_quality?.toString() || '');
      setGratitude(todayData.gratitude?.length ? [...todayData.gratitude, '', ''].slice(0, 3) : ['', '', '']);
      setJournalEntry(todayData.journal_entry || '');
      setSelectedActivities(todayData.activities || []);
      setTriggers(todayData.triggers?.join(', ') || '');
      setSelectedCoping(todayData.coping_strategies || []);
    }
  }, [todayData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }, [refresh]);

  const handleSave = async () => {
    if (!moodScore) {
      Alert.alert('Required', 'Please select your mood for today.');
      return;
    }

    setSaving(true);
    try {
      const filteredGratitude = gratitude.filter(g => g.trim());
      const result = await save({
        date: new Date().toISOString().split('T')[0],
        mood_score: moodScore,
        energy_level: energyLevel ? parseInt(energyLevel) : undefined,
        stress_level: stressLevel ? parseInt(stressLevel) : undefined,
        anxiety_level: anxietyLevel ? parseInt(anxietyLevel) : undefined,
        sleep_quality: sleepQuality ? parseInt(sleepQuality) : undefined,
        gratitude: filteredGratitude.length > 0 ? filteredGratitude : undefined,
        journal_entry: journalEntry || undefined,
        activities: selectedActivities.length > 0 ? selectedActivities : undefined,
        triggers: triggers ? triggers.split(',').map(t => t.trim()).filter(t => t) : undefined,
        coping_strategies: selectedCoping.length > 0 ? selectedCoping : undefined,
      });

      if (result) {
        Alert.alert('Saved', 'Your mental health check-in has been saved.');
        refresh();
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to save mental health data.');
    } finally {
      setSaving(false);
    }
  };

  const toggleActivity = (activity: string) => {
    setSelectedActivities(prev =>
      prev.includes(activity)
        ? prev.filter(a => a !== activity)
        : [...prev, activity]
    );
  };

  const toggleCoping = (strategy: string) => {
    setSelectedCoping(prev =>
      prev.includes(strategy)
        ? prev.filter(s => s !== strategy)
        : [...prev, strategy]
    );
  };

  const updateGratitude = (index: number, value: string) => {
    const newGratitude = [...gratitude];
    newGratitude[index] = value;
    setGratitude(newGratitude);
  };

  // Get mood streak
  const getMoodStreak = () => {
    let streak = 0;
    for (const log of logs) {
      if (log.mood_score >= 6) streak++;
      else break;
    }
    return streak;
  };

  const ScaleSelector = ({
    label,
    value,
    onChange,
    color,
    lowLabel,
    highLabel,
  }: {
    label: string;
    value: string;
    onChange: (val: string) => void;
    color: string;
    lowLabel: string;
    highLabel: string;
  }) => (
    <View style={[styles.scaleCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Text style={[styles.scaleLabel, { color: colors.text }]}>{label}</Text>
      <View style={styles.scaleRow}>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
          <TouchableOpacity
            key={num}
            onPress={() => onChange(num.toString())}
            style={[
              styles.scaleBtn,
              {
                backgroundColor: value === num.toString() ? color : colors.iconBg,
              },
            ]}
          >
            <Text
              style={[
                styles.scaleText,
                {
                  color: value === num.toString() ? '#FFFFFF' : colors.textSecondary,
                },
              ]}
            >
              {num}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <View style={styles.scaleLabels}>
        <Text style={[styles.scaleLabelText, { color: colors.textSecondary }]}>{lowLabel}</Text>
        <Text style={[styles.scaleLabelText, { color: colors.textSecondary }]}>{highLabel}</Text>
      </View>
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
          <Text style={[styles.headerTitle, { color: colors.text }]}>Mental Health</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </Text>
        </View>
        <TouchableOpacity
          onPress={handleSave}
          disabled={saving}
          style={[styles.saveButton, { backgroundColor: '#8B5CF6' }]}
        >
          {saving ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Save size={20} color="#FFFFFF" />
          )}
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.tint} />
          }
        >
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#8B5CF6" />
            </View>
          ) : (
            <>
              {/* Streak Card */}
              {getMoodStreak() > 0 && (
                <LinearGradient
                  colors={['#8B5CF6', '#7C3AED']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.streakCard}
                >
                  <Sparkles size={24} color="#FFFFFF" />
                  <View style={styles.streakContent}>
                    <Text style={styles.streakTitle}>{getMoodStreak()} Day Positive Streak!</Text>
                    <Text style={styles.streakSubtitle}>Keep up the great work</Text>
                  </View>
                </LinearGradient>
              )}

              {/* Mood Selection */}
              <Text style={[styles.sectionHeader, { color: colors.text }]}>How are you feeling?</Text>

              <View style={styles.moodGrid}>
                {MOOD_OPTIONS.map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    onPress={() => setMoodScore(option.value)}
                    style={[
                      styles.moodOption,
                      {
                        backgroundColor:
                          moodScore === option.value ? '#8B5CF615' : colors.card,
                        borderColor:
                          moodScore === option.value ? '#8B5CF6' : colors.border,
                      },
                    ]}
                  >
                    <Text style={styles.moodEmoji}>{option.emoji}</Text>
                    <Text
                      style={[
                        styles.moodLabel,
                        {
                          color:
                            moodScore === option.value ? '#8B5CF6' : colors.textSecondary,
                        },
                      ]}
                    >
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Energy & Stress */}
              <Text style={[styles.sectionHeader, { color: colors.text }]}>Energy & Well-being</Text>

              <ScaleSelector
                label="Energy Level"
                value={energyLevel}
                onChange={setEnergyLevel}
                color="#F59E0B"
                lowLabel="Exhausted"
                highLabel="Energized"
              />

              <ScaleSelector
                label="Stress Level"
                value={stressLevel}
                onChange={setStressLevel}
                color="#EF4444"
                lowLabel="Calm"
                highLabel="Very Stressed"
              />

              <ScaleSelector
                label="Anxiety Level"
                value={anxietyLevel}
                onChange={setAnxietyLevel}
                color="#F97316"
                lowLabel="At ease"
                highLabel="Very Anxious"
              />

              <ScaleSelector
                label="Sleep Quality"
                value={sleepQuality}
                onChange={setSleepQuality}
                color="#6366F1"
                lowLabel="Poor"
                highLabel="Excellent"
              />

              {/* Activities */}
              <Text style={[styles.sectionHeader, { color: colors.text }]}>Today&apos;s Activities</Text>

              <View style={[styles.chipsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.chipsGrid}>
                  {ACTIVITY_OPTIONS.map((activity) => (
                    <TouchableOpacity
                      key={activity}
                      onPress={() => toggleActivity(activity)}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: selectedActivities.includes(activity)
                            ? '#10B981'
                            : colors.iconBg,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          {
                            color: selectedActivities.includes(activity)
                              ? '#FFFFFF'
                              : colors.textSecondary,
                          },
                        ]}
                      >
                        {activity}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Gratitude */}
              <Text style={[styles.sectionHeader, { color: colors.text }]}>Gratitude Journal</Text>

              <View style={[styles.gratitudeCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.gratitudeHeader}>
                  <Heart size={18} color="#EC4899" />
                  <Text style={[styles.gratitudeTitle, { color: colors.text }]}>
                    3 things I&apos;m grateful for today
                  </Text>
                </View>
                {gratitude.map((item, index) => (
                  <View key={index} style={styles.gratitudeItem}>
                    <Text style={[styles.gratitudeNumber, { color: '#EC4899' }]}>{index + 1}.</Text>
                    <TextInput
                      style={[styles.gratitudeInput, { color: colors.text }]}
                      value={item}
                      onChangeText={(text) => updateGratitude(index, text)}
                      placeholder={`I'm grateful for...`}
                      placeholderTextColor={colors.textSecondary}
                    />
                  </View>
                ))}
              </View>

              {/* Journal Entry */}
              <Text style={[styles.sectionHeader, { color: colors.text }]}>Journal Entry</Text>

              <View style={[styles.journalCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.journalHeader}>
                  <BookHeart size={18} color="#8B5CF6" />
                  <Text style={[styles.journalTitle, { color: colors.text }]}>
                    What&apos;s on your mind?
                  </Text>
                </View>
                <TextInput
                  style={[styles.journalInput, { color: colors.text }]}
                  value={journalEntry}
                  onChangeText={setJournalEntry}
                  placeholder="Write freely about your thoughts, feelings, or experiences today..."
                  placeholderTextColor={colors.textSecondary}
                  multiline
                  numberOfLines={6}
                  textAlignVertical="top"
                />
              </View>

              {/* Triggers */}
              <Text style={[styles.sectionHeader, { color: colors.text }]}>Triggers (if any)</Text>

              <View style={[styles.triggersCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <TextInput
                  style={[styles.triggersInput, { color: colors.text }]}
                  value={triggers}
                  onChangeText={setTriggers}
                  placeholder="Any situations or events that affected your mood (comma separated)"
                  placeholderTextColor={colors.textSecondary}
                />
              </View>

              {/* Coping Strategies */}
              <Text style={[styles.sectionHeader, { color: colors.text }]}>Coping Strategies Used</Text>

              <View style={[styles.chipsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <View style={styles.chipsGrid}>
                  {COPING_STRATEGIES.map((strategy) => (
                    <TouchableOpacity
                      key={strategy}
                      onPress={() => toggleCoping(strategy)}
                      style={[
                        styles.chip,
                        {
                          backgroundColor: selectedCoping.includes(strategy)
                            ? '#8B5CF6'
                            : colors.iconBg,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          {
                            color: selectedCoping.includes(strategy)
                              ? '#FFFFFF'
                              : colors.textSecondary,
                          },
                        ]}
                      >
                        {strategy}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Recent History */}
              {logs.length > 1 && (
                <>
                  <Text style={[styles.sectionHeader, { color: colors.text }]}>Recent Check-ins</Text>
                  {logs.slice(1, 5).map((log) => {
                    const moodOption = MOOD_OPTIONS.find(m =>
                      log.mood_score >= m.value - 1 && log.mood_score <= m.value + 1
                    ) || MOOD_OPTIONS[2];
                    return (
                      <View
                        key={log.id}
                        style={[styles.historyCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                      >
                        <View style={styles.historyLeft}>
                          <Text style={styles.historyEmoji}>{moodOption.emoji}</Text>
                          <View>
                            <Text style={[styles.historyDate, { color: colors.text }]}>
                              {new Date(log.date).toLocaleDateString('en-US', {
                                weekday: 'short',
                                month: 'short',
                                day: 'numeric',
                              })}
                            </Text>
                            <Text style={[styles.historyMood, { color: colors.textSecondary }]}>
                              {moodOption.label}
                            </Text>
                          </View>
                        </View>
                        <View style={styles.historyStats}>
                          {log.energy_level && (
                            <View style={styles.historyStat}>
                              <Zap size={12} color="#F59E0B" />
                              <Text style={[styles.historyStatText, { color: colors.textSecondary }]}>
                                {log.energy_level}
                              </Text>
                            </View>
                          )}
                          {log.stress_level && (
                            <View style={styles.historyStat}>
                              <Brain size={12} color="#EF4444" />
                              <Text style={[styles.historyStatText, { color: colors.textSecondary }]}>
                                {log.stress_level}
                              </Text>
                            </View>
                          )}
                        </View>
                      </View>
                    );
                  })}
                </>
              )}
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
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
  saveButton: {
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
  // Streak Card
  streakCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    marginBottom: 24,
    gap: 12,
  },
  streakContent: {
    flex: 1,
  },
  streakTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  streakSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
  },
  // Section Header
  sectionHeader: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 12,
    marginTop: 8,
  },
  // Mood Grid
  moodGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  moodOption: {
    alignItems: 'center',
    padding: 12,
    borderRadius: 14,
    borderWidth: 2,
    width: '18%',
  },
  moodEmoji: {
    fontSize: 28,
    marginBottom: 4,
  },
  moodLabel: {
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
  },
  // Scale Selector
  scaleCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
  },
  scaleLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
  },
  scaleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  scaleBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scaleText: {
    fontSize: 12,
    fontWeight: '600',
  },
  scaleLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  scaleLabelText: {
    fontSize: 11,
  },
  // Chips
  chipsCard: {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
  },
  chipsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '500',
  },
  // Gratitude
  gratitudeCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
  },
  gratitudeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  gratitudeTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  gratitudeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  gratitudeNumber: {
    fontSize: 16,
    fontWeight: '700',
  },
  gratitudeInput: {
    flex: 1,
    fontSize: 15,
    padding: 0,
  },
  // Journal
  journalCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
  },
  journalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  journalTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  journalInput: {
    fontSize: 15,
    minHeight: 120,
    lineHeight: 22,
  },
  // Triggers
  triggersCard: {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
  },
  triggersInput: {
    fontSize: 15,
    padding: 0,
  },
  // History
  historyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  historyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  historyEmoji: {
    fontSize: 24,
  },
  historyDate: {
    fontSize: 14,
    fontWeight: '600',
  },
  historyMood: {
    fontSize: 12,
  },
  historyStats: {
    flexDirection: 'row',
    gap: 12,
  },
  historyStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  historyStatText: {
    fontSize: 12,
    fontWeight: '500',
  },
});
