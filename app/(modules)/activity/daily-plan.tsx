/**
 * ZENITH - Daily Plan Screen
 * Plan your day with morning routine, goals, and reflection
 */

import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Moon,
  Save,
  Smile,
  Sun,
  Sunrise,
} from 'lucide-react-native';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import { DailyPlan } from '@/lib/database.types';
import { createOrUpdateDailyPlan, getDailyPlan } from '@/lib/activity.service';

const MOOD_OPTIONS = [
  { value: 1, emoji: '😔', label: 'Low' },
  { value: 2, emoji: '😐', label: 'Okay' },
  { value: 3, emoji: '🙂', label: 'Good' },
  { value: 4, emoji: '😊', label: 'Great' },
  { value: 5, emoji: '🤩', label: 'Amazing' },
];

export default function DailyPlanScreen() {
  const { colors, zenith } = useTheme();
  const router = useRouter();

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // Form state
  const [morningRoutine, setMorningRoutine] = useState('');
  const [afternoonGoals, setAfternoonGoals] = useState('');
  const [eveningReflection, setEveningReflection] = useState('');
  const [priorities, setPriorities] = useState<string[]>(['', '', '']);
  const [notes, setNotes] = useState('');
  const [moodStart, setMoodStart] = useState<number | null>(null);
  const [moodEnd, setMoodEnd] = useState<number | null>(null);

  const dateString = selectedDate.toISOString().split('T')[0];
  const isToday = dateString === new Date().toISOString().split('T')[0];

  const loadPlan = useCallback(async () => {
    try {
      setIsLoading(true);
      const plan = await getDailyPlan(dateString);
      if (plan) {
        setMorningRoutine(plan.morning_routine || '');
        setAfternoonGoals(plan.afternoon_goals || '');
        setEveningReflection(plan.evening_reflection || '');
        setPriorities(plan.priorities || ['', '', '']);
        setNotes(plan.notes || '');
        setMoodStart(plan.mood_start || null);
        setMoodEnd(plan.mood_end || null);
      } else {
        // Reset for new day
        setMorningRoutine('');
        setAfternoonGoals('');
        setEveningReflection('');
        setPriorities(['', '', '']);
        setNotes('');
        setMoodStart(null);
        setMoodEnd(null);
      }
      setHasChanges(false);
    } catch (error) {
      console.error('Error loading daily plan:', error);
    } finally {
      setIsLoading(false);
    }
  }, [dateString]);

  useEffect(() => {
    loadPlan();
  }, [loadPlan]);

  const handleSave = async () => {
    try {
      setIsSaving(true);

      const planData = {
        date: dateString,
        morning_routine: morningRoutine.trim() || undefined,
        afternoon_goals: afternoonGoals.trim() || undefined,
        evening_reflection: eveningReflection.trim() || undefined,
        priorities: priorities.filter((p) => p.trim()).length > 0
          ? priorities.filter((p) => p.trim())
          : undefined,
        notes: notes.trim() || undefined,
        mood_start: moodStart || undefined,
        mood_end: moodEnd || undefined,
      };

      await createOrUpdateDailyPlan(planData);
      setHasChanges(false);
      Alert.alert('Saved', 'Your daily plan has been saved!');
    } catch (error) {
      console.error('Error saving daily plan:', error);
      Alert.alert('Error', 'Failed to save daily plan');
    } finally {
      setIsSaving(false);
    }
  };

  const navigateDate = (direction: 'prev' | 'next') => {
    const newDate = new Date(selectedDate);
    if (direction === 'prev') {
      newDate.setDate(newDate.getDate() - 1);
    } else {
      newDate.setDate(newDate.getDate() + 1);
    }
    setSelectedDate(newDate);
  };

  const updatePriority = (index: number, value: string) => {
    const newPriorities = [...priorities];
    newPriorities[index] = value;
    setPriorities(newPriorities);
    setHasChanges(true);
  };

  const MoodSelector = ({
    label,
    icon: Icon,
    value,
    onChange,
    iconColor,
  }: {
    label: string;
    icon: any;
    value: number | null;
    onChange: (val: number) => void;
    iconColor: string;
  }) => (
    <View style={[styles.moodSection, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={styles.moodHeader}>
        <Icon size={18} color={iconColor} />
        <Text style={[styles.moodLabel, { color: colors.text }]}>{label}</Text>
      </View>
      <View style={styles.moodOptions}>
        {MOOD_OPTIONS.map((mood) => (
          <TouchableOpacity
            key={mood.value}
            style={[
              styles.moodOption,
              value === mood.value && { backgroundColor: `${zenith.modules.activity.primary}20` },
            ]}
            onPress={() => {
              onChange(mood.value);
              setHasChanges(true);
            }}
          >
            <Text style={styles.moodEmoji}>{mood.emoji}</Text>
          </TouchableOpacity>
        ))}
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
        <Text style={[styles.headerTitle, { color: colors.text }]}>Daily Plan</Text>
        <TouchableOpacity
          onPress={handleSave}
          disabled={isSaving || !hasChanges}
          style={[
            styles.saveButton,
            { backgroundColor: hasChanges ? zenith.modules.activity.primary : colors.iconBg },
          ]}
        >
          {isSaving ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Save size={20} color={hasChanges ? '#FFFFFF' : colors.textTertiary} />
          )}
        </TouchableOpacity>
      </View>

      {/* Date Navigator */}
      <View style={[styles.dateNavigator, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <TouchableOpacity onPress={() => navigateDate('prev')} style={styles.dateNavButton}>
          <ChevronLeft size={24} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.dateDisplay}>
          <Text style={[styles.dateText, { color: colors.text }]}>
            {selectedDate.toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
          </Text>
          {isToday && (
            <View style={[styles.todayBadge, { backgroundColor: zenith.modules.activity.light }]}>
              <Text style={[styles.todayText, { color: zenith.modules.activity.primary }]}>Today</Text>
            </View>
          )}
        </View>
        <TouchableOpacity onPress={() => navigateDate('next')} style={styles.dateNavButton}>
          <ChevronRight size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={zenith.modules.activity.primary} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Morning Mood */}
          <MoodSelector
            label="Morning Mood"
            icon={Sunrise}
            value={moodStart}
            onChange={setMoodStart}
            iconColor="#F59E0B"
          />

          {/* Morning Routine */}
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.sectionHeader}>
              <Sunrise size={20} color="#F59E0B" />
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Morning Routine</Text>
            </View>
            <TextInput
              style={[styles.textArea, { color: colors.text }]}
              placeholder="What will you do this morning?"
              placeholderTextColor={colors.textTertiary}
              value={morningRoutine}
              onChangeText={(text) => {
                setMorningRoutine(text);
                setHasChanges(true);
              }}
              multiline
              textAlignVertical="top"
            />
          </View>

          {/* Top 3 Priorities */}
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.sectionHeader}>
              <Check size={20} color="#10B981" />
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Top 3 Priorities</Text>
            </View>
            {[0, 1, 2].map((index) => (
              <View key={index} style={styles.priorityRow}>
                <View style={[styles.priorityNumber, { backgroundColor: `${zenith.modules.activity.primary}15` }]}>
                  <Text style={[styles.priorityNumberText, { color: zenith.modules.activity.primary }]}>
                    {index + 1}
                  </Text>
                </View>
                <TextInput
                  style={[styles.priorityInput, { color: colors.text, borderColor: colors.border }]}
                  placeholder={`Priority ${index + 1}`}
                  placeholderTextColor={colors.textTertiary}
                  value={priorities[index]}
                  onChangeText={(text) => updatePriority(index, text)}
                />
              </View>
            ))}
          </View>

          {/* Afternoon Goals */}
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.sectionHeader}>
              <Sun size={20} color="#3B82F6" />
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Afternoon Goals</Text>
            </View>
            <TextInput
              style={[styles.textArea, { color: colors.text }]}
              placeholder="What do you want to accomplish?"
              placeholderTextColor={colors.textTertiary}
              value={afternoonGoals}
              onChangeText={(text) => {
                setAfternoonGoals(text);
                setHasChanges(true);
              }}
              multiline
              textAlignVertical="top"
            />
          </View>

          {/* Evening Reflection */}
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.sectionHeader}>
              <Moon size={20} color="#8B5CF6" />
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Evening Reflection</Text>
            </View>
            <TextInput
              style={[styles.textArea, { color: colors.text }]}
              placeholder="How did your day go? What are you grateful for?"
              placeholderTextColor={colors.textTertiary}
              value={eveningReflection}
              onChangeText={(text) => {
                setEveningReflection(text);
                setHasChanges(true);
              }}
              multiline
              textAlignVertical="top"
            />
          </View>

          {/* Evening Mood */}
          <MoodSelector
            label="Evening Mood"
            icon={Moon}
            value={moodEnd}
            onChange={setMoodEnd}
            iconColor="#8B5CF6"
          />

          {/* Notes */}
          <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.sectionHeader}>
              <Smile size={20} color={colors.textSecondary} />
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Additional Notes</Text>
            </View>
            <TextInput
              style={[styles.textArea, { color: colors.text }]}
              placeholder="Anything else on your mind..."
              placeholderTextColor={colors.textTertiary}
              value={notes}
              onChangeText={(text) => {
                setNotes(text);
                setHasChanges(true);
              }}
              multiline
              textAlignVertical="top"
            />
          </View>

          {/* Save Button */}
          {hasChanges && (
            <TouchableOpacity
              style={[styles.saveMainButton, { backgroundColor: zenith.modules.activity.primary }]}
              onPress={handleSave}
              disabled={isSaving}
            >
              {isSaving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Save size={20} color="#FFFFFF" />
                  <Text style={styles.saveMainButtonText}>Save Daily Plan</Text>
                </>
              )}
            </TouchableOpacity>
          )}
        </ScrollView>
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
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
  },
  saveButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateNavigator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 16,
  },
  dateNavButton: {
    padding: 8,
  },
  dateDisplay: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  dateText: {
    fontSize: 16,
    fontWeight: '600',
  },
  todayBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
  },
  todayText: {
    fontSize: 12,
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: 20,
    paddingTop: 4,
    paddingBottom: 40,
    gap: 16,
  },
  section: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  textArea: {
    fontSize: 15,
    lineHeight: 22,
    minHeight: 80,
  },
  priorityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  priorityNumber: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  priorityNumberText: {
    fontSize: 14,
    fontWeight: '700',
  },
  priorityInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 10,
  },
  moodSection: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
  },
  moodHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  moodLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  moodOptions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  moodOption: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moodEmoji: {
    fontSize: 28,
  },
  saveMainButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 14,
    gap: 10,
    marginTop: 8,
  },
  saveMainButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
