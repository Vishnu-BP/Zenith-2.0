/**
 * ZENITH - Mood Check-in Screen
 * Quick mood logging with emoji selector
 */

import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Check,
  Sparkles,
} from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import { useMoodEntries } from '@/hooks/useHealth';

const MOOD_OPTIONS = [
  { emoji: '😢', label: 'Struggling', value: 1, color: '#EF4444' },
  { emoji: '😔', label: 'Low', value: 3, color: '#F97316' },
  { emoji: '😐', label: 'Okay', value: 5, color: '#EAB308' },
  { emoji: '🙂', label: 'Good', value: 7, color: '#22C55E' },
  { emoji: '😊', label: 'Great', value: 9, color: '#10B981' },
];

export default function MoodCheckinScreen() {
  const { colors, zenith } = useTheme();
  const router = useRouter();
  const { todayEntry, create, isLoading, refresh } = useMoodEntries({ limit: 1 });

  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  // Load existing data
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [])
  );

  // Set mood from today's entry when loaded
  useFocusEffect(
    useCallback(() => {
      if (todayEntry) {
        setSelectedMood(todayEntry.mood_score);
        setNotes(todayEntry.note || '');
      }
    }, [todayEntry])
  );

  const handleSave = async () => {
    if (!selectedMood) {
      Alert.alert('Select Mood', 'Please select how you\'re feeling today.');
      return;
    }

    setSaving(true);
    try {
      const today = new Date().toISOString().split('T')[0];
      const now = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });

      const result = await create({
        date: today,
        time: now,
        mood_score: selectedMood,
        note: notes || undefined,
      });

      if (result) {
        Alert.alert('Saved!', 'Your mood has been logged.', [
          { text: 'OK', onPress: () => router.back() }
        ]);
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to save mood check-in.');
    } finally {
      setSaving(false);
    }
  };

  const selectedMoodOption = MOOD_OPTIONS.find(m => m.value === selectedMood);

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
          <Text style={[styles.headerTitle, { color: colors.text }]}>Mood Check-in</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            How are you feeling?
          </Text>
        </View>
        <TouchableOpacity
          onPress={handleSave}
          disabled={saving || !selectedMood}
          style={[
            styles.saveButton,
            {
              backgroundColor: selectedMood ? zenith.modules.mind.primary : colors.iconBg,
              opacity: selectedMood ? 1 : 0.5,
            }
          ]}
        >
          {saving ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Check size={20} color={selectedMood ? '#FFFFFF' : colors.textSecondary} />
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
        >
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={zenith.modules.mind.primary} />
            </View>
          ) : (
            <>
              {/* Selected Mood Display */}
              {selectedMoodOption && (
                <LinearGradient
                  colors={zenith.modules.mind.gradient as [string, string]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.selectedCard}
                >
                  <Text style={styles.selectedEmoji}>{selectedMoodOption.emoji}</Text>
                  <View>
                    <Text style={styles.selectedLabel}>You&apos;re feeling</Text>
                    <Text style={styles.selectedMood}>{selectedMoodOption.label}</Text>
                  </View>
                  <Sparkles size={24} color="rgba(255,255,255,0.6)" />
                </LinearGradient>
              )}

              {/* Mood Selection */}
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Select your mood
              </Text>

              <View style={styles.moodGrid}>
                {MOOD_OPTIONS.map((option) => (
                  <TouchableOpacity
                    key={option.value}
                    onPress={() => setSelectedMood(option.value)}
                    style={[
                      styles.moodOption,
                      {
                        backgroundColor:
                          selectedMood === option.value ? `${option.color}15` : colors.card,
                        borderColor:
                          selectedMood === option.value ? option.color : colors.border,
                      },
                    ]}
                  >
                    <Text style={styles.moodEmoji}>{option.emoji}</Text>
                    <Text
                      style={[
                        styles.moodLabel,
                        {
                          color:
                            selectedMood === option.value ? option.color : colors.textSecondary,
                        },
                      ]}
                    >
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Notes */}
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Add a note (optional)
              </Text>

              <View style={[styles.notesCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <TextInput
                  style={[styles.notesInput, { color: colors.text }]}
                  value={notes}
                  onChangeText={setNotes}
                  placeholder="What's on your mind? Any thoughts or feelings you want to capture..."
                  placeholderTextColor={colors.textSecondary}
                  multiline
                  numberOfLines={5}
                  textAlignVertical="top"
                />
              </View>

              {/* Tips */}
              <View style={[styles.tipCard, { backgroundColor: `${zenith.modules.mind.primary}10` }]}>
                <Text style={[styles.tipTitle, { color: zenith.modules.mind.primary }]}>
                  Tip
                </Text>
                <Text style={[styles.tipText, { color: colors.textSecondary }]}>
                  Regular mood tracking helps you identify patterns and triggers. Try to check in at the same time each day.
                </Text>
              </View>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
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
  headerTitleContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: 13,
  },
  saveButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  loadingContainer: {
    padding: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    borderRadius: 20,
    marginBottom: 24,
    gap: 16,
  },
  selectedEmoji: {
    fontSize: 48,
  },
  selectedLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  selectedMood: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 12,
  },
  moodGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  moodOption: {
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 2,
    width: '18%',
  },
  moodEmoji: {
    fontSize: 32,
    marginBottom: 6,
  },
  moodLabel: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
  notesCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 24,
  },
  notesInput: {
    fontSize: 15,
    minHeight: 120,
    lineHeight: 22,
  },
  tipCard: {
    padding: 16,
    borderRadius: 14,
  },
  tipTitle: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 4,
  },
  tipText: {
    fontSize: 13,
    lineHeight: 20,
  },
});
