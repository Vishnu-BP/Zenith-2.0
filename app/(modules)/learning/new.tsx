/**
 * ZENITH - New Learning Item Screen
 */

import { useRouter } from 'expo-router';
import { ArrowLeft, Link as LinkIcon, Save, User } from 'lucide-react-native';
import React, { useState } from 'react';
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
import { useLearningItems } from '@/hooks/useLearning';
import { LEARNING_TYPES, LearningType } from '@/lib/database.types';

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

export default function NewLearningItemScreen() {
  const { colors, zenith } = useTheme();
  const router = useRouter();
  const { create } = useLearningItems();

  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState('');
  const [type, setType] = useState<LearningType>('book');
  const [author, setAuthor] = useState('');
  const [source, setSource] = useState('');
  const [description, setDescription] = useState('');
  const [totalItems, setTotalItems] = useState('');
  const [whyLearning, setWhyLearning] = useState('');

  const moduleColor = zenith.modules.learning?.primary || '#8B5CF6';

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Required', 'Please enter a title.');
      return;
    }

    setSaving(true);
    try {
      const result = await create({
        title: title.trim(),
        type,
        author: author.trim() || undefined,
        source: source.trim() || undefined,
        description: description.trim() || undefined,
        status: 'want_to_start',
        progress: 0,
        completed_items: 0,
        total_items: totalItems ? parseInt(totalItems) : undefined,
        priority: 'medium',
        review: whyLearning.trim() || undefined,
      });

      if (result) {
        router.back();
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to create learning item.');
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
          <Text style={[styles.headerTitle, { color: colors.text }]}>Add Learning</Text>
        </View>
        <TouchableOpacity
          onPress={handleSave}
          disabled={saving}
          style={[styles.saveButton, { backgroundColor: moduleColor }]}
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
          <Text style={[styles.label, { color: colors.text }]}>Title *</Text>
          <View style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <TextInput
              style={[styles.inputText, { color: colors.text }]}
              value={title}
              onChangeText={setTitle}
              placeholder="What are you learning?"
              placeholderTextColor={colors.textSecondary}
            />
          </View>

          {/* Type */}
          <Text style={[styles.label, { color: colors.text }]}>Type</Text>
          <View style={styles.typeGrid}>
            {LEARNING_TYPES.map((t) => {
              const config = LEARNING_TYPE_CONFIG[t];
              return (
                <TouchableOpacity
                  key={t}
                  onPress={() => setType(t)}
                  style={[
                    styles.typeOption,
                    {
                      backgroundColor: type === t ? `${config.color}15` : colors.card,
                      borderColor: type === t ? config.color : colors.border,
                    },
                  ]}
                >
                  <Text style={styles.typeEmoji}>{config.emoji}</Text>
                  <Text
                    style={[
                      styles.typeLabel,
                      { color: type === t ? config.color : colors.textSecondary },
                    ]}
                  >
                    {config.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Author */}
          <Text style={[styles.label, { color: colors.text }]}>Author / Instructor</Text>
          <View style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <User size={18} color={colors.textSecondary} />
            <TextInput
              style={[styles.inputText, { color: colors.text }]}
              value={author}
              onChangeText={setAuthor}
              placeholder="Who created it?"
              placeholderTextColor={colors.textSecondary}
            />
          </View>

          {/* Source */}
          <Text style={[styles.label, { color: colors.text }]}>Source / URL</Text>
          <View style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <LinkIcon size={18} color={colors.textSecondary} />
            <TextInput
              style={[styles.inputText, { color: colors.text }]}
              value={source}
              onChangeText={setSource}
              placeholder="Where can you find it?"
              placeholderTextColor={colors.textSecondary}
              autoCapitalize="none"
            />
          </View>

          {/* Total Items (chapters, lessons, etc.) */}
          <Text style={[styles.label, { color: colors.text }]}>Total Chapters/Lessons</Text>
          <View style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <TextInput
              style={[styles.inputText, { color: colors.text }]}
              value={totalItems}
              onChangeText={setTotalItems}
              placeholder="Number of chapters or lessons"
              placeholderTextColor={colors.textSecondary}
              keyboardType="number-pad"
            />
          </View>

          {/* Description */}
          <Text style={[styles.label, { color: colors.text }]}>Description</Text>
          <View style={[styles.textArea, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <TextInput
              style={[styles.textAreaInput, { color: colors.text }]}
              value={description}
              onChangeText={setDescription}
              placeholder="What is it about?"
              placeholderTextColor={colors.textSecondary}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>

          {/* Why Learning */}
          <Text style={[styles.label, { color: colors.text }]}>Why are you learning this?</Text>
          <View style={[styles.textArea, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <TextInput
              style={[styles.textAreaInput, { color: colors.text }]}
              value={whyLearning}
              onChangeText={setWhyLearning}
              placeholder="Your motivation for learning this..."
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
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    gap: 6,
  },
  typeEmoji: { fontSize: 16 },
  typeLabel: { fontSize: 13, fontWeight: '500' },
  textArea: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  textAreaInput: {
    fontSize: 15,
    minHeight: 80,
  },
});
