/**
 * ZENITH - Goal Detail Screen
 */

import { useFocusEffect } from '@react-navigation/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
    ArrowLeft,
    Calendar,
    CheckCircle2,
    Circle,
    Flag,
    Plus,
    Target,
    Trash2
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
import { useGoal, useMilestones } from '@/hooks/useGoals';
import { GOAL_STATUSES, GoalCategory, GoalStatus } from '@/lib/database.types';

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

export default function GoalDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, zenith } = useTheme();
  const router = useRouter();

  const { goal, isLoading, refresh, update, remove } = useGoal(id);
  const { milestones, create: createMilestone, toggle: toggleMilestone, remove: removeMilestone } = useMilestones(id);

  const [refreshing, setRefreshing] = useState(false);
  const [showMilestoneModal, setShowMilestoneModal] = useState(false);
  const [newMilestoneTitle, setNewMilestoneTitle] = useState('');
  const [showStatusModal, setShowStatusModal] = useState(false);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }, [refresh]);

  const handleAddMilestone = async () => {
    if (!newMilestoneTitle.trim()) return;

    await createMilestone({
      goal_id: id,
      title: newMilestoneTitle.trim(),
      is_completed: false,
      order_index: milestones.length,
    });
    setNewMilestoneTitle('');
    setShowMilestoneModal(false);
  };

  const handleToggleMilestone = async (milestoneId: string, isCompleted: boolean) => {
    await toggleMilestone(milestoneId, !isCompleted);
    // Update goal progress based on milestones
    const completedCount = milestones.filter(m =>
      m.id === milestoneId ? !isCompleted : m.is_completed
    ).length;
    const progress = milestones.length > 0
      ? Math.round((completedCount / milestones.length) * 100)
      : 0;
    await update({ progress });
  };

  const handleUpdateStatus = async (status: GoalStatus) => {
    await update({
      status,
      completed_date: status === 'completed' ? new Date().toISOString().split('T')[0] : undefined,
    });
    setShowStatusModal(false);
  };

  const handleDeleteGoal = () => {
    Alert.alert(
      'Delete Goal',
      'Are you sure you want to delete this goal? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await remove();
            router.back();
          },
        },
      ]
    );
  };

  if (isLoading || !goal) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={zenith.modules.goals.primary} />
        </View>
      </SafeAreaView>
    );
  }

  const categoryConfig = CATEGORY_CONFIG[goal.category] || CATEGORY_CONFIG.other;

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
          <Text style={[styles.headerTitle, { color: colors.text }]} numberOfLines={1}>
            {goal.title}
          </Text>
        </View>
        <TouchableOpacity
          onPress={handleDeleteGoal}
          style={[styles.deleteButton, { backgroundColor: '#FEE2E2' }]}
        >
          <Trash2 size={20} color="#EF4444" />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.tint} />
        }
      >
        {/* Hero Section */}
        <View style={[styles.heroCard, { backgroundColor: `${categoryConfig.color}15` }]}>
          <Text style={styles.heroEmoji}>{categoryConfig.emoji}</Text>
          <Text style={[styles.heroTitle, { color: colors.text }]}>{goal.title}</Text>
          {goal.description && (
            <Text style={[styles.heroDescription, { color: colors.textSecondary }]}>
              {goal.description}
            </Text>
          )}

          {/* Progress */}
          <View style={styles.progressSection}>
            <View style={styles.progressHeader}>
              <Text style={[styles.progressLabel, { color: colors.textSecondary }]}>Progress</Text>
              <Text style={[styles.progressValue, { color: categoryConfig.color }]}>
                {goal.progress}%
              </Text>
            </View>
            <View style={[styles.progressBar, { backgroundColor: colors.iconBg }]}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${goal.progress}%`, backgroundColor: categoryConfig.color },
                ]}
              />
            </View>
          </View>
        </View>

        {/* Status */}
        <TouchableOpacity
          onPress={() => setShowStatusModal(true)}
          style={[styles.statusCard, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <View style={styles.statusInfo}>
            <Flag size={18} color={categoryConfig.color} />
            <Text style={[styles.statusLabel, { color: colors.text }]}>Status</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: `${categoryConfig.color}15` }]}>
            <Text style={[styles.statusText, { color: categoryConfig.color }]}>
              {goal.status.replace('_', ' ')}
            </Text>
          </View>
        </TouchableOpacity>

        {/* Info Cards */}
        <View style={styles.infoGrid}>
          {goal.target_date && (
            <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Calendar size={16} color={colors.textSecondary} />
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Target</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>
                {new Date(goal.target_date).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </Text>
            </View>
          )}
          <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Target size={16} color={colors.textSecondary} />
            <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>Priority</Text>
            <Text style={[styles.infoValue, { color: colors.text, textTransform: 'capitalize' }]}>
              {goal.priority}
            </Text>
          </View>
        </View>

        {/* Milestones */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Milestones</Text>
          <TouchableOpacity
            onPress={() => setShowMilestoneModal(true)}
            style={[styles.addMilestoneBtn, { backgroundColor: categoryConfig.color }]}
          >
            <Plus size={16} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {milestones.length === 0 ? (
          <View style={[styles.emptyMilestones, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              No milestones yet. Add milestones to track your progress.
            </Text>
          </View>
        ) : (
          milestones.map((milestone) => (
            <TouchableOpacity
              key={milestone.id}
              onPress={() => handleToggleMilestone(milestone.id, milestone.is_completed)}
              style={[styles.milestoneCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              {milestone.is_completed ? (
                <CheckCircle2 size={22} color="#10B981" />
              ) : (
                <Circle size={22} color={colors.textSecondary} />
              )}
              <Text
                style={[
                  styles.milestoneTitle,
                  {
                    color: milestone.is_completed ? colors.textSecondary : colors.text,
                    textDecorationLine: milestone.is_completed ? 'line-through' : 'none',
                  },
                ]}
              >
                {milestone.title}
              </Text>
            </TouchableOpacity>
          ))
        )}

        {/* Motivation */}
        {goal.motivation && (
          <>
            <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 24 }]}>
              Motivation
            </Text>
            <View style={[styles.motivationCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.motivationText, { color: colors.text }]}>
                &quot;{goal.motivation}&quot;
              </Text>
            </View>
          </>
        )}
      </ScrollView>

      {/* Add Milestone Modal */}
      <Modal
        visible={showMilestoneModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowMilestoneModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Add Milestone</Text>
            <TextInput
              style={[styles.modalInput, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
              value={newMilestoneTitle}
              onChangeText={setNewMilestoneTitle}
              placeholder="Milestone title"
              placeholderTextColor={colors.textSecondary}
              autoFocus
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                onPress={() => setShowMilestoneModal(false)}
                style={[styles.modalBtn, { backgroundColor: colors.iconBg }]}
              >
                <Text style={[styles.modalBtnText, { color: colors.text }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleAddMilestone}
                style={[styles.modalBtn, { backgroundColor: categoryConfig.color }]}
              >
                <Text style={[styles.modalBtnText, { color: '#FFFFFF' }]}>Add</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Status Modal */}
      <Modal
        visible={showStatusModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowStatusModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowStatusModal(false)}
        >
          <View style={[styles.statusModalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Update Status</Text>
            {GOAL_STATUSES.map((status) => (
              <TouchableOpacity
                key={status}
                onPress={() => handleUpdateStatus(status)}
                style={[
                  styles.statusOption,
                  {
                    backgroundColor: goal.status === status ? `${categoryConfig.color}15` : 'transparent',
                  },
                ]}
              >
                <Text
                  style={[
                    styles.statusOptionText,
                    {
                      color: goal.status === status ? categoryConfig.color : colors.text,
                    },
                  ]}
                >
                  {status.replace('_', ' ')}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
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
  headerTitleContainer: { flex: 1 },
  headerTitle: { fontSize: 20, fontWeight: '700' },
  deleteButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { padding: 20, paddingBottom: 40 },
  heroCard: {
    padding: 24,
    borderRadius: 20,
    alignItems: 'center',
    marginBottom: 16,
  },
  heroEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  heroDescription: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  progressSection: {
    width: '100%',
    marginTop: 20,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 13,
  },
  progressValue: {
    fontSize: 15,
    fontWeight: '700',
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  statusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 16,
  },
  statusInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  statusLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  infoGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  infoCard: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    gap: 4,
  },
  infoLabel: {
    fontSize: 11,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  addMilestoneBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyMilestones: {
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
  },
  milestoneCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
    gap: 12,
  },
  milestoneTitle: {
    fontSize: 15,
    flex: 1,
  },
  motivationCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  motivationText: {
    fontSize: 15,
    fontStyle: 'italic',
    lineHeight: 22,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    padding: 20,
    borderRadius: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  modalInput: {
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    fontSize: 15,
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  modalBtn: {
    flex: 1,
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  modalBtnText: {
    fontSize: 15,
    fontWeight: '600',
  },
  statusModalContent: {
    width: '100%',
    padding: 20,
    borderRadius: 16,
  },
  statusOption: {
    padding: 14,
    borderRadius: 10,
    marginBottom: 4,
  },
  statusOptionText: {
    fontSize: 15,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
});
