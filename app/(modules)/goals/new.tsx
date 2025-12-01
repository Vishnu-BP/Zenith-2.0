/**
 * ZENITH - New Goal Screen
 */

import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import { ArrowLeft, Calendar, Save, X } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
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
import { GOAL_CATEGORIES, GOAL_PRIORITIES, GoalCategory, GoalPriority } from '@/lib/database.types';
import { useGoals } from '@/hooks/useGoals';

const CATEGORY_CONFIG: Record<GoalCategory, { color: string; emoji: string; label: string }> = {
  career: { color: '#3B82F6', emoji: '💼', label: 'Career' },
  health: { color: '#10B981', emoji: '💪', label: 'Health' },
  finance: { color: '#F59E0B', emoji: '💰', label: 'Finance' },
  education: { color: '#8B5CF6', emoji: '📚', label: 'Education' },
  relationships: { color: '#EC4899', emoji: '❤️', label: 'Relationships' },
  personal: { color: '#6366F1', emoji: '🌟', label: 'Personal' },
  creative: { color: '#F97316', emoji: '🎨', label: 'Creative' },
  fitness: { color: '#14B8A6', emoji: '🏃', label: 'Fitness' },
  other: { color: '#6B7280', emoji: '📌', label: 'Other' },
};

const PRIORITY_CONFIG: Record<GoalPriority, { color: string; label: string }> = {
  low: { color: '#10B981', label: 'Low' },
  medium: { color: '#3B82F6', label: 'Medium' },
  high: { color: '#F59E0B', label: 'High' },
  critical: { color: '#EF4444', label: 'Critical' },
};

export default function NewGoalScreen() {
  const { colors, zenith } = useTheme();
  const router = useRouter();
  const { create } = useGoals();

  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<GoalCategory>('personal');
  const [priority, setPriority] = useState<GoalPriority>('medium');
  const [targetDate, setTargetDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [motivation, setMotivation] = useState('');

  const handleDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    if (selectedDate) {
      setTargetDate(selectedDate);
    }
  };

  const formatDisplayDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const clearDate = () => {
    setTargetDate(null);
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Required', 'Please enter a goal title.');
      return;
    }

    setSaving(true);
    try {
      const result = await create({
        title: title.trim(),
        description: description.trim() || undefined,
        category,
        status: 'not_started',
        priority,
        target_date: targetDate ? targetDate.toISOString().split('T')[0] : undefined,
        start_date: new Date().toISOString().split('T')[0],
        progress: 0,
        motivation: motivation.trim() || undefined,
      });

      if (result) {
        router.back();
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to create goal.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={[styles.backButton, { backgroundColor: colors.iconBg }]}
        >
          <ArrowLeft size={22} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>New Goal</Text>
        </View>
        <TouchableOpacity
          onPress={handleSave}
          disabled={saving}
          style={[styles.saveButton, { backgroundColor: zenith.modules.goals.primary }]}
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
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {/* Title */}
          <Text style={[styles.label, { color: colors.text }]}>Goal Title *</Text>
          <View style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <TextInput
              style={[styles.inputText, { color: colors.text }]}
              value={title}
              onChangeText={setTitle}
              placeholder="What do you want to achieve?"
              placeholderTextColor={colors.textSecondary}
            />
          </View>

          {/* Category */}
          <Text style={[styles.label, { color: colors.text }]}>Category</Text>
          <View style={styles.categoryGrid}>
            {GOAL_CATEGORIES.map((cat) => {
              const config = CATEGORY_CONFIG[cat];
              return (
                <TouchableOpacity
                  key={cat}
                  onPress={() => setCategory(cat)}
                  style={[
                    styles.categoryOption,
                    {
                      backgroundColor: category === cat ? `${config.color}15` : colors.card,
                      borderColor: category === cat ? config.color : colors.border,
                    },
                  ]}
                >
                  <Text style={styles.categoryEmoji}>{config.emoji}</Text>
                  <Text
                    style={[
                      styles.categoryLabel,
                      { color: category === cat ? config.color : colors.textSecondary },
                    ]}
                  >
                    {config.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Priority */}
          <Text style={[styles.label, { color: colors.text }]}>Priority</Text>
          <View style={styles.priorityRow}>
            {GOAL_PRIORITIES.map((pri) => {
              const config = PRIORITY_CONFIG[pri];
              return (
                <TouchableOpacity
                  key={pri}
                  onPress={() => setPriority(pri)}
                  style={[
                    styles.priorityOption,
                    {
                      backgroundColor: priority === pri ? `${config.color}15` : colors.card,
                      borderColor: priority === pri ? config.color : colors.border,
                    },
                  ]}
                >
                  <View style={[styles.priorityDot, { backgroundColor: config.color }]} />
                  <Text
                    style={[
                      styles.priorityLabel,
                      { color: priority === pri ? config.color : colors.textSecondary },
                    ]}
                  >
                    {config.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Target Date */}
          <Text style={[styles.label, { color: colors.text }]}>Target Date</Text>
          <TouchableOpacity
            style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => setShowDatePicker(true)}
            activeOpacity={0.7}
          >
            <Calendar size={18} color={zenith.modules.goals.primary} />
            <Text style={[styles.inputText, { color: targetDate ? colors.text : colors.textSecondary, flex: 1 }]}>
              {targetDate ? formatDisplayDate(targetDate) : 'Select target date'}
            </Text>
            {targetDate && (
              <TouchableOpacity onPress={clearDate} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <X size={18} color={colors.textSecondary} />
              </TouchableOpacity>
            )}
          </TouchableOpacity>

          {/* Date Picker Modal for iOS */}
          {Platform.OS === 'ios' && showDatePicker && (
            <Modal transparent animationType="slide" visible={showDatePicker}>
              <View style={styles.modalOverlay}>
                <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
                  <View style={styles.modalHeader}>
                    <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                      <Text style={[styles.modalButton, { color: colors.textSecondary }]}>Cancel</Text>
                    </TouchableOpacity>
                    <Text style={[styles.modalTitle, { color: colors.text }]}>Select Date</Text>
                    <TouchableOpacity onPress={() => setShowDatePicker(false)}>
                      <Text style={[styles.modalButton, { color: zenith.modules.goals.primary }]}>Done</Text>
                    </TouchableOpacity>
                  </View>
                  <DateTimePicker
                    value={targetDate || new Date()}
                    mode="date"
                    display="spinner"
                    onChange={handleDateChange}
                    minimumDate={new Date()}
                    textColor={colors.text}
                  />
                </View>
              </View>
            </Modal>
          )}

          {/* Date Picker for Android */}
          {Platform.OS === 'android' && showDatePicker && (
            <DateTimePicker
              value={targetDate || new Date()}
              mode="date"
              display="default"
              onChange={handleDateChange}
              minimumDate={new Date()}
            />
          )}

          {/* Description */}
          <Text style={[styles.label, { color: colors.text }]}>Description</Text>
          <View style={[styles.textArea, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <TextInput
              style={[styles.textAreaInput, { color: colors.text }]}
              value={description}
              onChangeText={setDescription}
              placeholder="Describe your goal in detail..."
              placeholderTextColor={colors.textSecondary}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          {/* Motivation */}
          <Text style={[styles.label, { color: colors.text }]}>Why is this important?</Text>
          <View style={[styles.textArea, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <TextInput
              style={[styles.textAreaInput, { color: colors.text }]}
              value={motivation}
              onChangeText={setMotivation}
              placeholder="What motivates you to achieve this goal?"
              placeholderTextColor={colors.textSecondary}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>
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
  headerTitle: { fontSize: 22, fontWeight: '700' },
  saveButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { padding: 20, paddingBottom: 40 },
  label: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 10,
    marginTop: 16,
  },
  input: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  inputText: {
    fontSize: 15,
    flex: 1,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    gap: 6,
  },
  categoryEmoji: {
    fontSize: 16,
  },
  categoryLabel: {
    fontSize: 13,
    fontWeight: '500',
  },
  priorityRow: {
    flexDirection: 'row',
    gap: 8,
  },
  priorityOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    gap: 6,
  },
  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  priorityLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  textArea: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  textAreaInput: {
    fontSize: 15,
    minHeight: 80,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '600',
  },
  modalButton: {
    fontSize: 16,
    fontWeight: '500',
  },
});
