/**
 * ZENITH - Mind Journal Screen
 * Personal journal for thoughts and reflections
 */

import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  BookOpen,
  Calendar,
  Check,
  PenLine,
  Plus,
  Search,
  X,
} from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Modal,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import { useJournalEntries } from '@/hooks/useMind';
import { JournalEntry } from '@/lib/database.types';

export default function JournalScreen() {
  const { colors, zenith } = useTheme();
  const router = useRouter();

  const { entries, isLoading, refresh, create, remove } = useJournalEntries({ limit: 50 });

  const [showEditor, setShowEditor] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);

  // Editor state
  const [entryTitle, setEntryTitle] = useState('');
  const [entryContent, setEntryContent] = useState('');

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }, [refresh]);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  const resetEditor = () => {
    setEntryTitle('');
    setEntryContent('');
    setShowEditor(false);
  };

  const handleSave = async () => {
    if (!entryContent.trim()) {
      Alert.alert('Empty Entry', 'Please write something before saving.');
      return;
    }

    setSaving(true);
    try {
      const today = new Date().toISOString().split('T')[0];

      const result = await create({
        date: today,
        title: entryTitle.trim() || undefined,
        content: entryContent.trim(),
        is_favorite: false,
      });

      if (result) {
        Alert.alert('Saved!', 'Your journal entry has been saved.', [
          { text: 'OK', onPress: resetEditor }
        ]);
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to save journal entry.');
    } finally {
      setSaving(false);
    }
  };

  // Apply search filter
  const filteredEntries = searchQuery.trim()
    ? entries.filter((entry: JournalEntry) =>
        entry.content?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        entry.title?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : entries;

  const handleDeleteEntry = (entry: JournalEntry) => {
    Alert.alert(
      'Delete Entry',
      'Are you sure you want to delete this journal entry?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => remove(entry.id),
        },
      ]
    );
  };

  const renderEntry = ({ item: entry }: { item: JournalEntry }) => {
    return (
      <TouchableOpacity
        style={[styles.entryCard, { backgroundColor: colors.card, borderColor: colors.border }]}
        activeOpacity={0.7}
        onLongPress={() => handleDeleteEntry(entry)}
        onPress={() => setSelectedEntry(entry)}
      >
        <View style={styles.entryHeader}>
          <View style={[styles.entryIcon, { backgroundColor: `${zenith.modules.mind.primary}15` }]}>
            <PenLine size={16} color={zenith.modules.mind.primary} />
          </View>
          <View style={styles.entryMeta}>
            <Text style={[styles.entryDate, { color: colors.text }]}>
              {new Date(entry.date).toLocaleDateString('en-US', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
              })}
            </Text>
            {entry.word_count && (
              <Text style={[styles.moodBadge, { color: colors.textSecondary }]}>
                {entry.word_count} words
              </Text>
            )}
          </View>
        </View>
        {entry.title && (
          <Text style={[styles.entryTitle, { color: colors.text }]} numberOfLines={1}>
            {entry.title}
          </Text>
        )}
        <Text style={[styles.entryPreview, { color: colors.textSecondary }]} numberOfLines={3}>
          {entry.content}
        </Text>
      </TouchableOpacity>
    );
  };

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
          <Text style={[styles.headerTitle, { color: colors.text }]}>Journal</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            {entries.length} entries
          </Text>
        </View>
        {!showEditor && (
          <TouchableOpacity
            onPress={() => setShowEditor(true)}
            style={[styles.addButton, { backgroundColor: zenith.modules.mind.primary }]}
          >
            <Plus size={22} color="#FFFFFF" />
          </TouchableOpacity>
        )}
      </View>

      {showEditor ? (
        /* Editor View */
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={[styles.editorContainer, { backgroundColor: colors.card }]}>
            {/* Editor Header */}
            <View style={styles.editorHeader}>
              <TouchableOpacity onPress={resetEditor}>
                <X size={24} color={colors.textSecondary} />
              </TouchableOpacity>
              <Text style={[styles.editorTitle, { color: colors.text }]}>New Entry</Text>
              <TouchableOpacity
                onPress={handleSave}
                disabled={saving || !entryContent.trim()}
                style={[
                  styles.saveBtn,
                  {
                    backgroundColor: entryContent.trim() ? zenith.modules.mind.primary : colors.iconBg,
                  }
                ]}
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Check size={20} color={entryContent.trim() ? '#FFFFFF' : colors.textSecondary} />
                )}
              </TouchableOpacity>
            </View>

            {/* Date Badge */}
            <View style={styles.dateBadge}>
              <Calendar size={14} color={colors.textSecondary} />
              <Text style={[styles.dateText, { color: colors.textSecondary }]}>
                {new Date().toLocaleDateString('en-US', {
                  weekday: 'long',
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </Text>
            </View>

            {/* Title Input */}
            <TextInput
              style={[styles.titleInput, { color: colors.text }]}
              value={entryTitle}
              onChangeText={setEntryTitle}
              placeholder="Title (optional)"
              placeholderTextColor={colors.textSecondary}
            />

            {/* Content Input */}
            <TextInput
              style={[styles.contentInput, { color: colors.text }]}
              value={entryContent}
              onChangeText={setEntryContent}
              placeholder="What's on your mind today? Write freely..."
              placeholderTextColor={colors.textSecondary}
              multiline
              textAlignVertical="top"
              autoFocus
            />
          </View>
        </KeyboardAvoidingView>
      ) : (
        /* List View */
        <>
          {/* Search Bar */}
          <View style={[styles.searchBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Search size={18} color={colors.textSecondary} />
            <TextInput
              style={[styles.searchInput, { color: colors.text }]}
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search entries..."
              placeholderTextColor={colors.textSecondary}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <X size={18} color={colors.textSecondary} />
              </TouchableOpacity>
            )}
          </View>

          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={zenith.modules.mind.primary} />
            </View>
          ) : filteredEntries.length === 0 ? (
            <View style={styles.emptyContainer}>
              <LinearGradient
                colors={zenith.modules.mind.gradient as [string, string]}
                style={styles.emptyIcon}
              >
                <BookOpen size={32} color="#FFFFFF" />
              </LinearGradient>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                {searchQuery ? 'No matching entries' : 'Start Your Journal'}
              </Text>
              <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                {searchQuery
                  ? 'Try a different search term'
                  : 'Capture your thoughts, feelings, and daily reflections'}
              </Text>
              {!searchQuery && (
                <TouchableOpacity
                  onPress={() => setShowEditor(true)}
                  style={[styles.emptyBtn, { backgroundColor: zenith.modules.mind.primary }]}
                >
                  <Plus size={18} color="#FFFFFF" />
                  <Text style={styles.emptyBtnText}>Write First Entry</Text>
                </TouchableOpacity>
              )}
            </View>
          ) : (
            <FlatList
              data={filteredEntries}
              renderItem={renderEntry}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
              refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.tint} />
              }
            />
          )}
        </>
      )}

      {selectedEntry && (
        <Modal
          animationType="fade"
          transparent={true}
          visible={selectedEntry !== null}
          onRequestClose={() => setSelectedEntry(null)}
        >
          <View style={styles.modalBackdrop}>
            <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
              <TouchableOpacity onPress={() => setSelectedEntry(null)} style={styles.closeButton}>
                <X size={24} color={colors.text} />
              </TouchableOpacity>
              <ScrollView>
                <Text style={[styles.modalTitle, { color: colors.text }]}>{selectedEntry.title}</Text>
                <Text style={[styles.modalDate, { color: colors.textSecondary }]}>
                  {new Date(selectedEntry.date).toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </Text>
                <Text style={[styles.modalBody, { color: colors.text }]}>{selectedEntry.content}</Text>
              </ScrollView>
            </View>
          </View>
        </Modal>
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
  headerTitleContainer: { flex: 1 },
  headerTitle: { fontSize: 24, fontWeight: '700' },
  headerSubtitle: { fontSize: 13 },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Search
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
  },
  // Loading
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // List
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  // Entry Card
  entryCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
  },
  entryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  entryIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  entryMeta: { flex: 1 },
  entryDate: { fontSize: 13, fontWeight: '600' },
  moodBadge: { fontSize: 11 },
  entryTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 6,
  },
  entryPreview: {
    fontSize: 14,
    lineHeight: 20,
  },
  // Empty
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 24,
  },
  emptyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
  },
  emptyBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  // Editor
  editorContainer: {
    flex: 1,
    padding: 20,
  },
  editorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  editorTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  saveBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 20,
  },
  dateText: {
    fontSize: 13,
  },
  titleInput: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 16,
  },
  contentInput: {
    flex: 1,
    fontSize: 16,
    lineHeight: 26,
  },
  // Modal
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '90%',
    maxHeight: '80%',
    borderRadius: 20,
    padding: 20,
  },
  closeButton: {
    alignSelf: 'flex-end',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
  },
  modalDate: {
    fontSize: 13,
    marginBottom: 16,
  },
  modalBody: {
    fontSize: 16,
    lineHeight: 24,
  },
});
