/**
 * ZENITH - New Task Screen
 * Create or edit a task
 */

import DateTimePicker from '@react-native-community/datetimepicker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ArrowLeft,
  Briefcase,
  Calendar,
  Check,
  Clock,
  GraduationCap,
  Heart,
  MoreHorizontal,
  ShoppingCart,
  Trash2,
  User,
  Users,
  Wallet,
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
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
import {
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  TaskCategory,
  TaskPriority,
} from '@/lib/database.types';
import { createTask, deleteTask, getTask, updateTask } from '@/lib/activity.service';

const CategoryIcons: Record<string, any> = {
  User,
  Briefcase,
  Heart,
  Wallet,
  GraduationCap,
  Users,
  ShoppingCart,
  MoreHorizontal,
};

export default function NewTaskScreen() {
  const { colors, zenith } = useTheme();
  const router = useRouter();
  const { id: taskId } = useLocalSearchParams<{ id?: string }>();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<TaskCategory>('personal');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [dueTime, setDueTime] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const isEditing = !!taskId;

  useEffect(() => {
    if (taskId) {
      loadTask();
    }
  }, [taskId]);

  const loadTask = async () => {
    try {
      setIsLoading(true);
      if (taskId) {
        const task = await getTask(taskId);
        if (task) {
          setTitle(task.title);
          setDescription(task.description || '');
          setCategory(task.category);
          setPriority(task.priority);
          if (task.due_date) {
            setDueDate(new Date(task.due_date));
          }
          if (task.due_time) {
            const [hours, minutes] = task.due_time.split(':');
            const time = new Date();
            time.setHours(parseInt(hours), parseInt(minutes));
            setDueTime(time);
          }
        }
      }
    } catch (error) {
      console.error('Error loading task:', error);
      Alert.alert('Error', 'Failed to load task');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a task title');
      return;
    }

    try {
      setIsSaving(true);

      const taskData = {
        title: title.trim(),
        description: description.trim() || undefined,
        category,
        priority,
        status: 'pending' as const,
        due_date: dueDate ? dueDate.toISOString().split('T')[0] : undefined,
        due_time: dueTime
          ? `${dueTime.getHours().toString().padStart(2, '0')}:${dueTime.getMinutes().toString().padStart(2, '0')}`
          : undefined,
        is_recurring: false,
      };

      if (isEditing && taskId) {
        await updateTask(taskId, taskData);
      } else {
        await createTask(taskData);
      }

      router.back();
    } catch (error) {
      console.error('Error saving task:', error);
      Alert.alert('Error', 'Failed to save task');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      setDueDate(selectedDate);
    }
  };

  const handleTimeChange = (event: any, selectedTime?: Date) => {
    setShowTimePicker(Platform.OS === 'ios');
    if (selectedTime) {
      setDueTime(selectedTime);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              if (taskId) {
                await deleteTask(taskId);
                router.back();
              }
            } catch (error) {
              console.error('Error deleting task:', error);
              Alert.alert('Error', 'Failed to delete task');
            }
          },
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={zenith.modules.activity.primary} />
        </View>
      </SafeAreaView>
    );
  }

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
        <Text style={[styles.headerTitle, { color: colors.text }]}>
          {isEditing ? 'Edit Task' : 'New Task'}
        </Text>
        <TouchableOpacity
          onPress={handleSave}
          disabled={isSaving}
          style={[styles.saveButton, { backgroundColor: zenith.modules.activity.primary }]}
        >
          {isSaving ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <Check size={22} color="#FFFFFF" />
          )}
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Title Input */}
        <Text style={[styles.inputLabel, { color: colors.text }]}>Title *</Text>
        <TextInput
          style={[styles.textInput, { backgroundColor: colors.card, borderColor: colors.border, color: colors.text }]}
          placeholder="What do you need to do?"
          placeholderTextColor={colors.textTertiary}
          value={title}
          onChangeText={setTitle}
          autoFocus={!isEditing}
        />

        {/* Description Input */}
        <Text style={[styles.inputLabel, { color: colors.text }]}>Description</Text>
        <TextInput
          style={[styles.textArea, { backgroundColor: colors.card, borderColor: colors.border, color: colors.text }]}
          placeholder="Add details..."
          placeholderTextColor={colors.textTertiary}
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
        />

        {/* Due Date */}
        <Text style={[styles.inputLabel, { color: colors.text }]}>Due Date</Text>
        <View style={styles.dateTimeRow}>
          <TouchableOpacity
            style={[styles.dateButton, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => setShowDatePicker(true)}
          >
            <Calendar size={18} color={colors.textSecondary} />
            <Text style={[styles.dateButtonText, { color: dueDate ? colors.text : colors.textTertiary }]}>
              {dueDate ? dueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Select date'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.timeButton, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => setShowTimePicker(true)}
          >
            <Clock size={18} color={colors.textSecondary} />
            <Text style={[styles.dateButtonText, { color: dueTime ? colors.text : colors.textTertiary }]}>
              {dueTime ? dueTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : 'Time'}
            </Text>
          </TouchableOpacity>
        </View>
        {dueDate && (
          <TouchableOpacity onPress={() => { setDueDate(null); setDueTime(null); }}>
            <Text style={[styles.clearDate, { color: '#EF4444' }]}>Clear date</Text>
          </TouchableOpacity>
        )}

        {showDatePicker && (
          <DateTimePicker
            value={dueDate || new Date()}
            mode="date"
            display="default"
            onChange={handleDateChange}
            minimumDate={new Date()}
          />
        )}
        {showTimePicker && (
          <DateTimePicker
            value={dueTime || new Date()}
            mode="time"
            display="default"
            onChange={handleTimeChange}
          />
        )}

        {/* Priority */}
        <Text style={[styles.inputLabel, { color: colors.text }]}>Priority</Text>
        <View style={styles.priorityRow}>
          {TASK_PRIORITIES.map((p) => (
            <TouchableOpacity
              key={p.id}
              style={[
                styles.priorityChip,
                { borderColor: colors.border },
                priority === p.id && { borderColor: p.color, backgroundColor: `${p.color}15` },
              ]}
              onPress={() => setPriority(p.id)}
            >
              <View style={[styles.priorityDot, { backgroundColor: p.color }]} />
              <Text
                style={[
                  styles.priorityChipText,
                  { color: priority === p.id ? p.color : colors.text },
                ]}
              >
                {p.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Category */}
        <Text style={[styles.inputLabel, { color: colors.text }]}>Category</Text>
        <View style={styles.categoryGrid}>
          {TASK_CATEGORIES.map((cat) => {
            const IconComponent = CategoryIcons[cat.icon];
            const isSelected = category === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.categoryChip,
                  { borderColor: colors.border },
                  isSelected && { borderColor: cat.color, backgroundColor: `${cat.color}15` },
                ]}
                onPress={() => setCategory(cat.id)}
              >
                <IconComponent
                  size={16}
                  color={isSelected ? cat.color : colors.textSecondary}
                />
                <Text
                  style={[
                    styles.categoryChipText,
                    { color: isSelected ? cat.color : colors.text },
                  ]}
                >
                  {cat.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Delete Button - only show when editing */}
        {isEditing && (
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={handleDelete}
          >
            <Trash2 size={18} color="#EF4444" />
            <Text style={styles.deleteButtonText}>Delete Task</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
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
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  inputLabel: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    marginBottom: 20,
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    marginBottom: 20,
    minHeight: 80,
  },
  dateTimeRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 8,
  },
  dateButton: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  timeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  dateButtonText: {
    fontSize: 15,
  },
  clearDate: {
    fontSize: 13,
    marginBottom: 20,
  },
  priorityRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  priorityChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    gap: 6,
  },
  priorityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  priorityChipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    gap: 6,
  },
  categoryChipText: {
    fontSize: 13,
    fontWeight: '500',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    marginTop: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FEE2E2',
    backgroundColor: '#FEF2F2',
    gap: 8,
  },
  deleteButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#EF4444',
  },
});
