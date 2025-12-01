/**
 * ZENITH - Learning Item Detail Screen
 */

import { useFocusEffect } from '@react-navigation/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle,
  Clock,
  Edit3,
  ExternalLink,
  Minus,
  Plus,
  Star,
  Trash2,
} from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import { useLearningItem, useLearningNotes, useLearningSessions } from '@/hooks/useLearning';
import { LEARNING_STATUSES, LEARNING_TYPES, LearningStatus, LearningType } from '@/lib/database.types';

const LEARNING_TYPE_CONFIG: Record<LearningType, { color: string; emoji: string; label: string }> = {
  book: { color: '#8B5CF6', emoji: '📚', label: 'Book' },
  course: { color: '#3B82F6', emoji: '🎓', label: 'Course' },
  video: { color: '#EF4444', emoji: '🎬', label: 'Video' },
  podcast: { color: '#10B981', emoji: '🎧', label: 'Podcast' },
  article: { color: '#F59E0B', emoji: '📰', label: 'Article' },
  skill: { color: '#EC4899', emoji: '🛠️', label: 'Skill' },
  certification: { color: '#6366F1', emoji: '🏆', label: 'Certification' },
  workshop: { color: '#14B8A6', emoji: '👥', label: 'Workshop' },
  other: { color: '#6B7280', emoji: '📌', label: 'Other' },
};

const STATUS_CONFIG: Record<LearningStatus, { color: string; label: string }> = {
  want_to_start: { color: '#6B7280', label: 'Want to Start' },
  in_progress: { color: '#3B82F6', label: 'In Progress' },
  completed: { color: '#10B981', label: 'Completed' },
  paused: { color: '#F59E0B', label: 'Paused' },
  abandoned: { color: '#EF4444', label: 'Abandoned' },
};

export default function LearningDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, zenith } = useTheme();
  const router = useRouter();

  const { item, isLoading, refresh, update, remove } = useLearningItem(id);
  const { notes, refresh: refreshNotes, create: createNote } = useLearningNotes(id);
  const { sessions, refresh: refreshSessions, create: createSession } = useLearningSessions({
    learningItemId: id,
    limit: 10,
  });

  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showSessionModal, setShowSessionModal] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const [sessionMinutes, setSessionMinutes] = useState('30');
  const [noteContent, setNoteContent] = useState('');
  const [saving, setSaving] = useState(false);

  // Edit form state
  const [editTitle, setEditTitle] = useState('');
  const [editAuthor, setEditAuthor] = useState('');
  const [editSource, setEditSource] = useState('');
  const [editType, setEditType] = useState<LearningType>('book');
  const [editTotalItems, setEditTotalItems] = useState('');
  const [editDescription, setEditDescription] = useState('');

  const moduleColor = zenith.modules.learning?.primary || '#8B5CF6';

  useFocusEffect(
    useCallback(() => {
      refresh();
      refreshNotes();
      refreshSessions();
    }, [refresh, refreshNotes, refreshSessions])
  );

  const handleStatusChange = async (newStatus: LearningStatus) => {
    if (!item) return;
    await update({ status: newStatus });
    setShowStatusModal(false);
  };

  const handleUpdateProgress = async (delta: number) => {
    if (!item) return;
    const newCompleted = Math.max(0, (item.completed_items || 0) + delta);
    const total = item.total_items || 0;
    if (total > 0 && newCompleted > total) return;

    await update({
      completed_items: newCompleted,
      progress: total > 0 ? Math.round((newCompleted / total) * 100) : 0,
      status: newCompleted === total && total > 0 ? 'completed' : item.status,
    });
  };

  const handleAddSession = async () => {
    if (!item) return;
    const minutes = parseInt(sessionMinutes) || 30;

    setSaving(true);
    try {
      await createSession({
        learning_item_id: item.id,
        date: new Date().toISOString().split('T')[0],
        duration_minutes: minutes,
      });
      setShowSessionModal(false);
      setSessionMinutes('30');
      refreshSessions();
    } catch (err) {
      Alert.alert('Error', 'Failed to log session.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddNote = async () => {
    if (!item || !noteContent.trim()) return;

    setSaving(true);
    try {
      await createNote({
        learning_item_id: item.id,
        content: noteContent.trim(),
        is_highlight: false,
      });
      setShowNoteModal(false);
      setNoteContent('');
      refreshNotes();
    } catch (err) {
      Alert.alert('Error', 'Failed to add note.');
    } finally {
      setSaving(false);
    }
  };

  const openSource = () => {
    if (item?.source) {
      Linking.openURL(item.source).catch(() => {
        Alert.alert('Error', 'Could not open link.');
      });
    }
  };

  const handleOpenEditModal = () => {
    if (item) {
      setEditTitle(item.title);
      setEditAuthor(item.author || '');
      setEditSource(item.source || '');
      setEditType(item.type);
      setEditTotalItems(item.total_items?.toString() || '');
      setEditDescription(item.description || '');
      setShowEditModal(true);
    }
  };

  const handleSaveEdit = async () => {
    if (!editTitle.trim()) {
      Alert.alert('Required', 'Please enter a title.');
      return;
    }

    setSaving(true);
    try {
      await update({
        title: editTitle.trim(),
        author: editAuthor.trim() || undefined,
        source: editSource.trim() || undefined,
        type: editType,
        total_items: editTotalItems ? parseInt(editTotalItems) : undefined,
        description: editDescription.trim() || undefined,
      });
      setShowEditModal(false);
    } catch (err) {
      Alert.alert('Error', 'Failed to update learning item.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Learning Item',
      `Are you sure you want to delete "${item?.title}"? This will also delete all notes and sessions.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const success = await remove();
            if (success) {
              router.back();
            } else {
              Alert.alert('Error', 'Failed to delete learning item.');
            }
          },
        },
      ]
    );
  };

  if (isLoading || !item) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={moduleColor} />
        </View>
      </SafeAreaView>
    );
  }

  const typeConfig = LEARNING_TYPE_CONFIG[item.type];
  const statusConfig = STATUS_CONFIG[item.status];
  const progress = item.total_items ? Math.round((item.completed_items || 0) / item.total_items * 100) : item.progress || 0;

  const totalMinutes = sessions.reduce((sum, s) => sum + s.duration_minutes, 0);
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;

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
        <View style={{ flex: 1 }} />
        <TouchableOpacity
          onPress={handleOpenEditModal}
          style={[styles.headerButton, { backgroundColor: colors.iconBg }]}
        >
          <Edit3 size={20} color={colors.text} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleDelete}
          style={[styles.headerButton, { backgroundColor: '#FEE2E2' }]}
        >
          <Trash2 size={20} color="#EF4444" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Type Badge & Title */}
        <View style={styles.titleSection}>
          <View style={[styles.typeIcon, { backgroundColor: `${typeConfig.color}15` }]}>
            <Text style={styles.typeEmoji}>{typeConfig.emoji}</Text>
          </View>
          <Text style={[styles.title, { color: colors.text }]}>{item.title}</Text>
          {item.author && (
            <Text style={[styles.author, { color: colors.textSecondary }]}>by {item.author}</Text>
          )}
          <TouchableOpacity
            onPress={() => setShowStatusModal(true)}
            style={[styles.statusBadge, { backgroundColor: `${statusConfig.color}15` }]}
          >
            <View style={[styles.statusDot, { backgroundColor: statusConfig.color }]} />
            <Text style={[styles.statusLabel, { color: statusConfig.color }]}>
              {statusConfig.label}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Progress Section */}
        {item.total_items && item.total_items > 0 && (
          <View
            style={[styles.progressCard, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <View style={styles.progressHeader}>
              <Text style={[styles.progressTitle, { color: colors.text }]}>Progress</Text>
              <Text style={[styles.progressValue, { color: moduleColor }]}>
                {item.completed_items || 0} / {item.total_items}
              </Text>
            </View>
            <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
              <View
                style={[styles.progressFill, { backgroundColor: moduleColor, width: `${progress}%` }]}
              />
            </View>
            <View style={styles.progressActions}>
              <TouchableOpacity
                onPress={() => handleUpdateProgress(-1)}
                style={[styles.progressButton, { backgroundColor: colors.iconBg }]}
              >
                <Minus size={18} color={colors.text} />
              </TouchableOpacity>
              <Text style={[styles.progressPercent, { color: colors.text }]}>{progress}%</Text>
              <TouchableOpacity
                onPress={() => handleUpdateProgress(1)}
                style={[styles.progressButton, { backgroundColor: moduleColor }]}
              >
                <Plus size={18} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            onPress={() => setShowSessionModal(true)}
            style={[styles.actionButton, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <Clock size={18} color={moduleColor} />
            <Text style={[styles.actionLabel, { color: colors.text }]}>Log Time</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setShowNoteModal(true)}
            style={[styles.actionButton, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <Edit3 size={18} color={moduleColor} />
            <Text style={[styles.actionLabel, { color: colors.text }]}>Add Note</Text>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Clock size={20} color={moduleColor} />
            <Text style={[styles.statValue, { color: colors.text }]}>
              {hours > 0 ? `${hours}h ${mins}m` : `${mins}m`}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Total Time</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <BookOpen size={20} color={moduleColor} />
            <Text style={[styles.statValue, { color: colors.text }]}>{sessions.length}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Sessions</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Star size={20} color={moduleColor} />
            <Text style={[styles.statValue, { color: colors.text }]}>{notes.length}</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Notes</Text>
          </View>
        </View>

        {/* Source Link */}
        {item.source && (
          <TouchableOpacity
            onPress={openSource}
            style={[styles.sourceCard, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <ExternalLink size={18} color={moduleColor} />
            <Text style={[styles.sourceText, { color: moduleColor }]} numberOfLines={1}>
              {item.source}
            </Text>
          </TouchableOpacity>
        )}

        {/* Why Learning */}
        {item.review && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Why Learning</Text>
            <View style={[styles.noteCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.noteText, { color: colors.text }]}>{item.review}</Text>
            </View>
          </View>
        )}

        {/* Notes */}
        {notes.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Notes</Text>
            {notes.map((note) => (
              <View
                key={note.id}
                style={[styles.noteCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <Text style={[styles.noteText, { color: colors.text }]}>{note.content}</Text>
                {note.page_or_chapter && (
                  <Text style={[styles.noteMeta, { color: colors.textSecondary }]}>
                    {note.page_or_chapter}
                  </Text>
                )}
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Status Modal */}
      <Modal visible={showStatusModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Update Status</Text>
            {LEARNING_STATUSES.map((status) => {
              const config = STATUS_CONFIG[status];
              return (
                <TouchableOpacity
                  key={status}
                  onPress={() => handleStatusChange(status)}
                  style={[
                    styles.statusOption,
                    {
                      backgroundColor: item.status === status ? `${config.color}15` : colors.background,
                      borderColor: item.status === status ? config.color : colors.border,
                    },
                  ]}
                >
                  <View style={[styles.statusDot, { backgroundColor: config.color }]} />
                  <Text
                    style={[
                      styles.statusOptionLabel,
                      { color: item.status === status ? config.color : colors.text },
                    ]}
                  >
                    {config.label}
                  </Text>
                  {item.status === status && <CheckCircle size={18} color={config.color} />}
                </TouchableOpacity>
              );
            })}
            <TouchableOpacity
              onPress={() => setShowStatusModal(false)}
              style={[styles.cancelButton, { backgroundColor: colors.background }]}
            >
              <Text style={[styles.cancelText, { color: colors.textSecondary }]}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Session Modal */}
      <Modal visible={showSessionModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Log Study Session</Text>
            <Text style={[styles.modalLabel, { color: colors.text }]}>Duration (minutes)</Text>
            <TextInput
              style={[
                styles.modalInput,
                { backgroundColor: colors.background, color: colors.text, borderColor: colors.border },
              ]}
              value={sessionMinutes}
              onChangeText={setSessionMinutes}
              keyboardType="number-pad"
              placeholder="30"
              placeholderTextColor={colors.textSecondary}
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                onPress={() => setShowSessionModal(false)}
                style={[styles.modalButton, { backgroundColor: colors.background }]}
              >
                <Text style={[styles.modalButtonText, { color: colors.text }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleAddSession}
                disabled={saving}
                style={[styles.modalButton, { backgroundColor: moduleColor }]}
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={[styles.modalButtonText, { color: '#FFFFFF' }]}>Save</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Note Modal */}
      <Modal visible={showNoteModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Add Note</Text>
            <TextInput
              style={[
                styles.modalTextArea,
                { backgroundColor: colors.background, color: colors.text, borderColor: colors.border },
              ]}
              value={noteContent}
              onChangeText={setNoteContent}
              placeholder="What did you learn?"
              placeholderTextColor={colors.textSecondary}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                onPress={() => setShowNoteModal(false)}
                style={[styles.modalButton, { backgroundColor: colors.background }]}
              >
                <Text style={[styles.modalButtonText, { color: colors.text }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleAddNote}
                disabled={saving || !noteContent.trim()}
                style={[styles.modalButton, { backgroundColor: moduleColor }]}
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={[styles.modalButtonText, { color: '#FFFFFF' }]}>Save</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Edit Modal */}
      <Modal visible={showEditModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Edit Learning Item</Text>

            <ScrollView style={styles.editModalScroll} showsVerticalScrollIndicator={false}>
              <Text style={[styles.modalLabel, { color: colors.text }]}>Title *</Text>
              <TextInput
                style={[
                  styles.modalInput,
                  { backgroundColor: colors.background, color: colors.text, borderColor: colors.border },
                ]}
                value={editTitle}
                onChangeText={setEditTitle}
                placeholder="What are you learning?"
                placeholderTextColor={colors.textSecondary}
              />

              <Text style={[styles.modalLabel, { color: colors.text }]}>Type</Text>
              <View style={styles.editTypeGrid}>
                {LEARNING_TYPES.map((type) => {
                  const typeConfig = LEARNING_TYPE_CONFIG[type];
                  return (
                    <TouchableOpacity
                      key={type}
                      onPress={() => setEditType(type)}
                      style={[
                        styles.editTypeOption,
                        {
                          backgroundColor: editType === type ? `${typeConfig.color}15` : colors.background,
                          borderColor: editType === type ? typeConfig.color : colors.border,
                        },
                      ]}
                    >
                      <Text style={styles.editTypeEmoji}>{typeConfig.emoji}</Text>
                      <Text
                        style={[
                          styles.editTypeLabel,
                          { color: editType === type ? typeConfig.color : colors.textSecondary },
                        ]}
                      >
                        {typeConfig.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={[styles.modalLabel, { color: colors.text }]}>Author / Instructor</Text>
              <TextInput
                style={[
                  styles.modalInput,
                  { backgroundColor: colors.background, color: colors.text, borderColor: colors.border },
                ]}
                value={editAuthor}
                onChangeText={setEditAuthor}
                placeholder="Author or instructor name"
                placeholderTextColor={colors.textSecondary}
              />

              <Text style={[styles.modalLabel, { color: colors.text }]}>Source / URL</Text>
              <TextInput
                style={[
                  styles.modalInput,
                  { backgroundColor: colors.background, color: colors.text, borderColor: colors.border },
                ]}
                value={editSource}
                onChangeText={setEditSource}
                placeholder="Link or source"
                placeholderTextColor={colors.textSecondary}
                autoCapitalize="none"
              />

              <Text style={[styles.modalLabel, { color: colors.text }]}>Total Chapters/Lessons</Text>
              <TextInput
                style={[
                  styles.modalInput,
                  { backgroundColor: colors.background, color: colors.text, borderColor: colors.border },
                ]}
                value={editTotalItems}
                onChangeText={setEditTotalItems}
                placeholder="Number of chapters/lessons"
                placeholderTextColor={colors.textSecondary}
                keyboardType="number-pad"
              />

              <Text style={[styles.modalLabel, { color: colors.text }]}>Description</Text>
              <TextInput
                style={[
                  styles.modalTextArea,
                  { backgroundColor: colors.background, color: colors.text, borderColor: colors.border },
                ]}
                value={editDescription}
                onChangeText={setEditDescription}
                placeholder="Brief description"
                placeholderTextColor={colors.textSecondary}
                multiline
                numberOfLines={3}
              />
            </ScrollView>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                onPress={() => setShowEditModal(false)}
                style={[styles.modalButton, { backgroundColor: colors.background }]}
              >
                <Text style={[styles.modalButtonText, { color: colors.text }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleSaveEdit}
                disabled={saving}
                style={[styles.modalButton, { backgroundColor: moduleColor }]}
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={[styles.modalButtonText, { color: '#FFFFFF' }]}>Save</Text>
                )}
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
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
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
  content: { padding: 20, paddingBottom: 40 },
  titleSection: { alignItems: 'center', marginBottom: 24 },
  typeIcon: {
    width: 72,
    height: 72,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  typeEmoji: { fontSize: 32 },
  title: { fontSize: 24, fontWeight: '700', textAlign: 'center', marginBottom: 6 },
  author: { fontSize: 15, marginBottom: 12 },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 8,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusLabel: { fontSize: 14, fontWeight: '600' },
  progressCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 16,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressTitle: { fontSize: 16, fontWeight: '600' },
  progressValue: { fontSize: 16, fontWeight: '700' },
  progressBar: { height: 8, borderRadius: 4, marginBottom: 12 },
  progressFill: { height: '100%', borderRadius: 4 },
  progressActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
  },
  progressButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressPercent: { fontSize: 20, fontWeight: '700', width: 60, textAlign: 'center' },
  quickActions: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  actionLabel: { fontSize: 14, fontWeight: '600' },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  statValue: { fontSize: 18, fontWeight: '700', marginTop: 6 },
  statLabel: { fontSize: 11, marginTop: 2 },
  sourceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
    marginBottom: 16,
  },
  sourceText: { fontSize: 14, flex: 1 },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 17, fontWeight: '600', marginBottom: 12 },
  noteCard: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  noteText: { fontSize: 15, lineHeight: 22 },
  noteMeta: { fontSize: 12, marginTop: 8 },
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
  modalTitle: { fontSize: 20, fontWeight: '700', marginBottom: 20 },
  modalLabel: { fontSize: 15, fontWeight: '600', marginBottom: 10 },
  modalInput: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    fontSize: 16,
    marginBottom: 20,
  },
  modalTextArea: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    fontSize: 15,
    minHeight: 120,
    textAlignVertical: 'top',
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalButtonText: { fontSize: 15, fontWeight: '600' },
  statusOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
    gap: 10,
  },
  statusOptionLabel: { fontSize: 15, fontWeight: '500', flex: 1 },
  cancelButton: {
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  cancelText: { fontSize: 15, fontWeight: '600' },
  // Header button
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Edit modal styles
  editModalScroll: {
    maxHeight: 400,
  },
  editTypeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  editTypeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    gap: 6,
  },
  editTypeEmoji: {
    fontSize: 14,
  },
  editTypeLabel: {
    fontSize: 12,
    fontWeight: '500',
  },
});
