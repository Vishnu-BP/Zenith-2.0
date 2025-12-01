/**
 * ZENITH - Activity Module Dashboard
 * Tasks, notes, and daily planning
 */

import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  Calendar,
  CheckCircle2,
  CheckSquare,
  Circle,
  Clock,
  FileText,
  GraduationCap,
  Heart,
  Lightbulb,
  List,
  ListTodo,
  MoreHorizontal,
  Pin,
  Plus,
  ShoppingCart,
  StickyNote,
  User,
  Users,
  Wallet,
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
import {
  getTaskCategoryConfig,
  getTaskPriorityConfig,
  getNoteCategoryConfig,
  Note,
  Task,
} from '@/lib/database.types';
import { useActivitySummary } from '@/hooks/useActivity';
import { toggleTaskStatus } from '@/lib/activity.service';

type TabType = 'tasks' | 'notes';

const TaskCategoryIcons: Record<string, any> = {
  User,
  Briefcase,
  Heart,
  Wallet,
  GraduationCap,
  Users,
  ShoppingCart,
  MoreHorizontal,
};

const NoteCategoryIcons: Record<string, any> = {
  FileText,
  Lightbulb,
  Briefcase,
  User,
  BookOpen,
  List,
  MoreHorizontal,
};

export default function ActivityDashboard() {
  const { colors, zenith } = useTheme();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>('tasks');
  const [refreshing, setRefreshing] = useState(false);

  const { summary, isLoading, refresh } = useActivitySummary();

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const handleToggleTask = async (task: Task) => {
    try {
      await toggleTaskStatus(task.id, task.status);
      refresh();
    } catch (error) {
      console.error('Error toggling task:', error);
    }
  };

  const TaskItem = ({ task }: { task: Task }) => {
    const categoryConfig = getTaskCategoryConfig(task.category);
    const priorityConfig = getTaskPriorityConfig(task.priority);
    const isCompleted = task.status === 'completed';
    const IconComponent = TaskCategoryIcons[categoryConfig.icon];

    return (
      <TouchableOpacity
        style={[styles.taskItem, { borderBottomColor: colors.border }]}
        activeOpacity={0.7}
        onPress={() => router.push({
          pathname: '/(modules)/activity/new-task',
          params: { id: task.id },
        })}
      >
        <TouchableOpacity
          onPress={() => handleToggleTask(task)}
          style={styles.checkButton}
        >
          {isCompleted ? (
            <CheckCircle2 size={24} color="#10B981" />
          ) : (
            <Circle size={24} color={colors.textTertiary} />
          )}
        </TouchableOpacity>
        <View style={styles.taskInfo}>
          <Text
            style={[
              styles.taskTitle,
              { color: isCompleted ? colors.textTertiary : colors.text },
              isCompleted && styles.taskTitleCompleted,
            ]}
            numberOfLines={1}
          >
            {task.title}
          </Text>
          <View style={styles.taskMeta}>
            <View style={[styles.priorityBadge, { backgroundColor: `${priorityConfig.color}15` }]}>
              <View style={[styles.priorityDot, { backgroundColor: priorityConfig.color }]} />
              <Text style={[styles.priorityText, { color: priorityConfig.color }]}>
                {priorityConfig.label}
              </Text>
            </View>
            {task.due_date && (
              <View style={styles.dueDate}>
                <Clock size={12} color={colors.textTertiary} />
                <Text style={[styles.dueDateText, { color: colors.textTertiary }]}>
                  {new Date(task.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </Text>
              </View>
            )}
          </View>
        </View>
        <View style={[styles.categoryBadge, { backgroundColor: `${categoryConfig.color}15` }]}>
          <IconComponent size={14} color={categoryConfig.color} />
        </View>
      </TouchableOpacity>
    );
  };

  const NoteItem = ({ note }: { note: Note }) => {
    const categoryConfig = getNoteCategoryConfig(note.category);
    const IconComponent = NoteCategoryIcons[categoryConfig.icon];

    return (
      <TouchableOpacity
        style={[
          styles.noteItem,
          { backgroundColor: colors.card, borderColor: note.color || colors.border },
          note.color && { borderLeftColor: note.color, borderLeftWidth: 4 },
        ]}
        activeOpacity={0.7}
        onPress={() => router.push({
          pathname: '/(modules)/activity/new-note',
          params: { id: note.id },
        })}
      >
        <View style={styles.noteHeader}>
          <Text style={[styles.noteTitle, { color: colors.text }]} numberOfLines={1}>
            {note.title}
          </Text>
          {note.is_pinned && <Pin size={14} color="#F59E0B" fill="#F59E0B" />}
        </View>
        {note.content && (
          <Text style={[styles.noteContent, { color: colors.textSecondary }]} numberOfLines={2}>
            {note.content}
          </Text>
        )}
        <View style={styles.noteMeta}>
          <View style={[styles.noteCategoryBadge, { backgroundColor: `${categoryConfig.color}15` }]}>
            <IconComponent size={12} color={categoryConfig.color} />
            <Text style={[styles.noteCategoryText, { color: categoryConfig.color }]}>
              {categoryConfig.label}
            </Text>
          </View>
          <Text style={[styles.noteDate, { color: colors.textTertiary }]}>
            {new Date(note.updated_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const taskStats = summary?.taskStats || { total: 0, completed: 0, pending: 0, todayCount: 0 };
  const noteStats = summary?.noteStats || { total: 0, pinned: 0 };
  const todaysTasks = summary?.todaysTasks || [];
  const recentNotes = summary?.recentNotes || [];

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
          <Text style={[styles.headerTitle, { color: colors.text }]}>Activity</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            {taskStats.pending} tasks pending
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => router.push('/(modules)/activity/daily-plan')}
          style={[styles.calendarButton, { backgroundColor: colors.iconBg }]}
        >
          <Calendar size={22} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {/* Today's Overview */}
        <LinearGradient
          colors={zenith.modules.activity.gradient as [string, string]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.overviewCard}
        >
          <View style={styles.overviewHeader}>
            <Text style={styles.overviewDate}>
              {new Date().toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
              })}
            </Text>
          </View>
          <View style={styles.overviewStats}>
            <View style={styles.overviewStat}>
              <Text style={styles.overviewStatValue}>{taskStats.pending}</Text>
              <Text style={styles.overviewStatLabel}>Pending</Text>
            </View>
            <View style={styles.overviewStatDivider} />
            <View style={styles.overviewStat}>
              <Text style={styles.overviewStatValue}>{taskStats.completed}</Text>
              <Text style={styles.overviewStatLabel}>Done</Text>
            </View>
            <View style={styles.overviewStatDivider} />
            <View style={styles.overviewStat}>
              <Text style={styles.overviewStatValue}>{noteStats.total}</Text>
              <Text style={styles.overviewStatLabel}>Notes</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Tab Switcher */}
        <View style={[styles.tabSwitcher, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'tasks' && { backgroundColor: zenith.modules.activity.primary },
            ]}
            onPress={() => setActiveTab('tasks')}
          >
            <CheckSquare
              size={18}
              color={activeTab === 'tasks' ? '#FFFFFF' : colors.textSecondary}
            />
            <Text
              style={[
                styles.tabText,
                { color: activeTab === 'tasks' ? '#FFFFFF' : colors.textSecondary },
              ]}
            >
              Tasks
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'notes' && { backgroundColor: zenith.modules.activity.primary },
            ]}
            onPress={() => setActiveTab('notes')}
          >
            <StickyNote
              size={18}
              color={activeTab === 'notes' ? '#FFFFFF' : colors.textSecondary}
            />
            <Text
              style={[
                styles.tabText,
                { color: activeTab === 'notes' ? '#FFFFFF' : colors.textSecondary },
              ]}
            >
              Notes
            </Text>
          </TouchableOpacity>
        </View>

        {/* Content based on active tab */}
        {activeTab === 'tasks' ? (
          <>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>All Tasks</Text>
              <TouchableOpacity
                onPress={() => router.push('/(modules)/activity/new-task')}
                style={[styles.addSmallButton, { backgroundColor: zenith.modules.activity.light }]}
              >
                <Plus size={16} color={zenith.modules.activity.primary} />
                <Text style={[styles.addSmallButtonText, { color: zenith.modules.activity.primary }]}>
                  Add
                </Text>
              </TouchableOpacity>
            </View>

            {isLoading ? (
              <View style={[styles.loadingCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <ActivityIndicator color={zenith.modules.activity.primary} />
                <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
                  Loading tasks...
                </Text>
              </View>
            ) : todaysTasks.length === 0 ? (
              <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <ListTodo size={40} color={colors.textTertiary} />
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                  No tasks yet
                </Text>
                <Text style={[styles.emptySubtext, { color: colors.textTertiary }]}>
                  Add tasks to stay organized
                </Text>
                <TouchableOpacity
                  style={[styles.emptyButton, { backgroundColor: zenith.modules.activity.light }]}
                  onPress={() => router.push('/(modules)/activity/new-task')}
                >
                  <Plus size={18} color={zenith.modules.activity.primary} />
                  <Text style={[styles.emptyButtonText, { color: zenith.modules.activity.primary }]}>
                    Add Task
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={[styles.tasksCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                {todaysTasks.map((task) => (
                  <TaskItem key={task.id} task={task} />
                ))}
              </View>
            )}
          </>
        ) : (
          <>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Quick Notes</Text>
              <TouchableOpacity
                onPress={() => router.push('/(modules)/activity/new-note')}
                style={[styles.addSmallButton, { backgroundColor: zenith.modules.activity.light }]}
              >
                <Plus size={16} color={zenith.modules.activity.primary} />
                <Text style={[styles.addSmallButtonText, { color: zenith.modules.activity.primary }]}>
                  Add
                </Text>
              </TouchableOpacity>
            </View>

            {isLoading ? (
              <View style={[styles.loadingCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <ActivityIndicator color={zenith.modules.activity.primary} />
                <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
                  Loading notes...
                </Text>
              </View>
            ) : recentNotes.length === 0 ? (
              <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <FileText size={40} color={colors.textTertiary} />
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                  No notes yet
                </Text>
                <Text style={[styles.emptySubtext, { color: colors.textTertiary }]}>
                  Capture your thoughts and ideas
                </Text>
                <TouchableOpacity
                  style={[styles.emptyButton, { backgroundColor: zenith.modules.activity.light }]}
                  onPress={() => router.push('/(modules)/activity/new-note')}
                >
                  <Plus size={18} color={zenith.modules.activity.primary} />
                  <Text style={[styles.emptyButtonText, { color: zenith.modules.activity.primary }]}>
                    Add Note
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.notesGrid}>
                {recentNotes.map((note) => (
                  <NoteItem key={note.id} note={note} />
                ))}
              </View>
            )}
          </>
        )}

        {/* Productivity Tip */}
        <View style={[styles.tipCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Clock size={24} color={zenith.modules.activity.primary} />
          <View style={styles.tipContent}>
            <Text style={[styles.tipTitle, { color: colors.text }]}>Focus Tip</Text>
            <Text style={[styles.tipText, { color: colors.textSecondary }]}>
              {taskStats.pending > 5
                ? 'You have many tasks! Focus on the top 3 priorities first.'
                : 'Break tasks into smaller chunks. You\'re more likely to complete them!'}
            </Text>
          </View>
        </View>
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
  calendarButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { padding: 20, paddingBottom: 40 },
  overviewCard: {
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
  },
  overviewHeader: {
    marginBottom: 20,
  },
  overviewDate: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  overviewStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  overviewStat: {
    flex: 1,
    alignItems: 'center',
  },
  overviewStatValue: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  overviewStatLabel: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 2,
  },
  overviewStatDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  tabSwitcher: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 20,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 6,
  },
  tabText: {
    fontSize: 15,
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  addSmallButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  addSmallButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  loadingCard: {
    padding: 40,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  loadingText: {
    fontSize: 14,
  },
  emptyCard: {
    padding: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 8,
  },
  emptySubtext: {
    fontSize: 14,
    textAlign: 'center',
  },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
    marginTop: 12,
  },
  emptyButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  tasksCard: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 20,
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    gap: 12,
  },
  checkButton: {
    padding: 2,
  },
  taskInfo: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  taskTitleCompleted: {
    textDecorationLine: 'line-through',
  },
  taskMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  priorityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    gap: 4,
  },
  priorityDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  priorityText: {
    fontSize: 11,
    fontWeight: '600',
  },
  dueDate: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dueDateText: {
    fontSize: 12,
  },
  categoryBadge: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notesGrid: {
    gap: 12,
    marginBottom: 20,
  },
  noteItem: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  noteHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  noteTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
  },
  noteContent: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 10,
  },
  noteMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  noteCategoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  noteCategoryText: {
    fontSize: 11,
    fontWeight: '600',
  },
  noteDate: {
    fontSize: 12,
  },
  tipCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
    alignItems: 'center',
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
