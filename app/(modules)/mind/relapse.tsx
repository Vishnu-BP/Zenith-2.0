/**
 * ZENITH - Relapse/Urge Tracking Screen
 * Log urges and relapses with triggers and intensity
 */

import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  Flame,
  Plus,
  Shield,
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
import { useRecoveryEntries } from '@/hooks/useHealth';
import { RecoveryEntry, RECOVERY_TRIGGERS } from '@/lib/database.types';

const ENTRY_TYPES = [
  { id: 'urge', label: 'Urge', icon: AlertTriangle, color: '#F59E0B', description: 'Felt an urge but resisted' },
  { id: 'relapse', label: 'Relapse', icon: Flame, color: '#EF4444', description: 'Had a setback' },
];

export default function RelapseScreen() {
  const { colors, zenith } = useTheme();
  const router = useRouter();

  const { entries, streak, isLoading, refresh, create, remove } = useRecoveryEntries({ limit: 20 });

  const [showForm, setShowForm] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form state
  const [entryType, setEntryType] = useState<'urge' | 'relapse'>('urge');
  const [selectedTriggers, setSelectedTriggers] = useState<string[]>([]);
  const [intensity, setIntensity] = useState<number>(5);
  const [notes, setNotes] = useState('');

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

  const toggleTrigger = (trigger: string) => {
    setSelectedTriggers(prev =>
      prev.includes(trigger)
        ? prev.filter(t => t !== trigger)
        : [...prev, trigger]
    );
  };

  const resetForm = () => {
    setEntryType('urge');
    setSelectedTriggers([]);
    setIntensity(5);
    setNotes('');
    setShowForm(false);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const today = new Date().toISOString().split('T')[0];
      const now = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });

      const result = await create({
        date: today,
        time: now,
        entry_type: entryType,
        triggers: selectedTriggers.length > 0 ? selectedTriggers : undefined,
        intensity: intensity,
        notes: notes || undefined,
        resisted: entryType === 'urge',
      });

      if (result) {
        Alert.alert(
          entryType === 'urge' ? 'Great job!' : 'Entry Logged',
          entryType === 'urge'
            ? 'You resisted the urge. That takes strength!'
            : 'Remember, setbacks are part of recovery. Be kind to yourself.',
          [{ text: 'OK', onPress: resetForm }]
        );
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to save entry.');
    } finally {
      setSaving(false);
    }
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
          <Text style={[styles.headerTitle, { color: colors.text }]}>Recovery Log</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            Track urges and progress
          </Text>
        </View>
        {!showForm && (
          <TouchableOpacity
            onPress={() => setShowForm(true)}
            style={[styles.addButton, { backgroundColor: zenith.modules.mind.primary }]}
          >
            <Plus size={22} color="#FFFFFF" />
          </TouchableOpacity>
        )}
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
          {/* Streak Card */}
          <LinearGradient
            colors={zenith.modules.mind.gradient as [string, string]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.streakCard}
          >
            <View style={styles.streakIcon}>
              <Shield size={28} color="#FFFFFF" />
            </View>
            <View style={styles.streakContent}>
              <Text style={styles.streakLabel}>Recovery Streak</Text>
              <Text style={styles.streakValue}>{streak} days</Text>
            </View>
            <View style={styles.streakBadge}>
              <Flame size={16} color="#F59E0B" />
            </View>
          </LinearGradient>

          {/* New Entry Form */}
          {showForm && (
            <View style={[styles.formCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.formHeader}>
                <Text style={[styles.formTitle, { color: colors.text }]}>New Entry</Text>
                <TouchableOpacity onPress={resetForm}>
                  <Text style={[styles.cancelText, { color: colors.textSecondary }]}>Cancel</Text>
                </TouchableOpacity>
              </View>

              {/* Entry Type */}
              <Text style={[styles.fieldLabel, { color: colors.text }]}>What happened?</Text>
              <View style={styles.typeGrid}>
                {ENTRY_TYPES.map((type) => (
                  <TouchableOpacity
                    key={type.id}
                    onPress={() => setEntryType(type.id as 'urge' | 'relapse')}
                    style={[
                      styles.typeOption,
                      {
                        backgroundColor: entryType === type.id ? `${type.color}15` : colors.iconBg,
                        borderColor: entryType === type.id ? type.color : 'transparent',
                      },
                    ]}
                  >
                    <type.icon size={24} color={entryType === type.id ? type.color : colors.textSecondary} />
                    <Text style={[styles.typeLabel, { color: entryType === type.id ? type.color : colors.text }]}>
                      {type.label}
                    </Text>
                    <Text style={[styles.typeDesc, { color: colors.textSecondary }]}>
                      {type.description}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Triggers */}
              <Text style={[styles.fieldLabel, { color: colors.text }]}>Triggers</Text>
              <View style={styles.triggersGrid}>
                {RECOVERY_TRIGGERS.map((trigger: string) => (
                  <TouchableOpacity
                    key={trigger}
                    onPress={() => toggleTrigger(trigger)}
                    style={[
                      styles.triggerChip,
                      {
                        backgroundColor: selectedTriggers.includes(trigger)
                          ? zenith.modules.mind.primary
                          : colors.iconBg,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.triggerText,
                        {
                          color: selectedTriggers.includes(trigger) ? '#FFFFFF' : colors.textSecondary,
                        },
                      ]}
                    >
                      {trigger}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Intensity */}
              <Text style={[styles.fieldLabel, { color: colors.text }]}>
                Intensity: {intensity}/10
              </Text>
              <View style={styles.intensityRow}>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                  <TouchableOpacity
                    key={num}
                    onPress={() => setIntensity(num)}
                    style={[
                      styles.intensityBtn,
                      {
                        backgroundColor: intensity >= num
                          ? num <= 3 ? '#22C55E' : num <= 6 ? '#F59E0B' : '#EF4444'
                          : colors.iconBg,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.intensityText,
                        { color: intensity >= num ? '#FFFFFF' : colors.textSecondary },
                      ]}
                    >
                      {num}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Notes */}
              <Text style={[styles.fieldLabel, { color: colors.text }]}>Notes</Text>
              <TextInput
                style={[styles.notesInput, { color: colors.text, backgroundColor: colors.iconBg }]}
                value={notes}
                onChangeText={setNotes}
                placeholder="What were you doing? How did you cope?"
                placeholderTextColor={colors.textSecondary}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />

              {/* Save Button */}
              <TouchableOpacity
                onPress={handleSave}
                disabled={saving}
                style={[styles.saveBtn, { backgroundColor: zenith.modules.mind.primary }]}
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Check size={20} color="#FFFFFF" />
                    <Text style={styles.saveBtnText}>Save Entry</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          )}

          {/* History */}
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent Entries</Text>

          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={zenith.modules.mind.primary} />
            </View>
          ) : entries.length === 0 ? (
            <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Shield size={40} color={colors.textSecondary} />
              <Text style={[styles.emptyTitle, { color: colors.text }]}>No entries yet</Text>
              <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                Start tracking your recovery journey
              </Text>
            </View>
          ) : (
            entries.map((entry: RecoveryEntry) => {
              const entryTypeInfo = entry.entry_type === 'relapse' ? ENTRY_TYPES[1] : ENTRY_TYPES[0];

              return (
                <TouchableOpacity
                  key={entry.id}
                  style={[styles.historyCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                  onLongPress={() => {
                    Alert.alert(
                      'Delete Entry',
                      'Are you sure you want to delete this entry?',
                      [
                        { text: 'Cancel', style: 'cancel' },
                        { text: 'Delete', style: 'destructive', onPress: () => remove(entry.id) },
                      ]
                    );
                  }}
                >
                  <View style={styles.historyHeader}>
                    <View style={[styles.historyIcon, { backgroundColor: `${entryTypeInfo.color}15` }]}>
                      <entryTypeInfo.icon size={18} color={entryTypeInfo.color} />
                    </View>
                    <View style={styles.historyMeta}>
                      <Text style={[styles.historyDate, { color: colors.text }]}>
                        {new Date(entry.date).toLocaleDateString('en-US', {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </Text>
                      <Text style={[styles.historyType, { color: entryTypeInfo.color }]}>
                        {entryTypeInfo.label}
                      </Text>
                    </View>
                    <View style={styles.historyIntensity}>
                      <Text style={[styles.intensityLabel, { color: colors.textSecondary }]}>
                        {entry.intensity}/10
                      </Text>
                    </View>
                  </View>
                  {entry.triggers && entry.triggers.length > 0 && (
                    <View style={styles.historyTriggers}>
                      {entry.triggers.slice(0, 3).map((trigger: string, idx: number) => (
                        <View key={idx} style={[styles.miniChip, { backgroundColor: colors.iconBg }]}>
                          <Text style={[styles.miniChipText, { color: colors.textSecondary }]}>
                            {trigger}
                          </Text>
                        </View>
                      ))}
                      {entry.triggers.length > 3 && (
                        <Text style={[styles.moreText, { color: colors.textSecondary }]}>
                          +{entry.triggers.length - 3} more
                        </Text>
                      )}
                    </View>
                  )}
                  {entry.notes && (
                    <Text
                      style={[styles.historyNotes, { color: colors.textSecondary }]}
                      numberOfLines={2}
                    >
                      {entry.notes}
                    </Text>
                  )}
                </TouchableOpacity>
              );
            })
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
  addButton: {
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
    padding: 20,
    borderRadius: 20,
    marginBottom: 20,
    gap: 16,
  },
  streakIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  streakContent: { flex: 1 },
  streakLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  streakValue: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  streakBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Form
  formCard: {
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 24,
  },
  formHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  formTitle: { fontSize: 18, fontWeight: '700' },
  cancelText: { fontSize: 14, fontWeight: '500' },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 10,
    marginTop: 16,
  },
  typeGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  typeOption: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    borderRadius: 14,
    borderWidth: 2,
  },
  typeLabel: {
    fontSize: 15,
    fontWeight: '600',
    marginTop: 8,
  },
  typeDesc: {
    fontSize: 11,
    textAlign: 'center',
    marginTop: 4,
  },
  triggersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  triggerChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  triggerText: {
    fontSize: 13,
    fontWeight: '500',
  },
  intensityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  intensityBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  intensityText: {
    fontSize: 12,
    fontWeight: '600',
  },
  notesInput: {
    padding: 14,
    borderRadius: 12,
    fontSize: 15,
    minHeight: 80,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 14,
    marginTop: 20,
    gap: 8,
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  // Section
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  // Empty
  emptyCard: {
    padding: 40,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 12,
  },
  emptySubtitle: {
    fontSize: 14,
    marginTop: 4,
  },
  // History
  historyCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  historyIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyMeta: { flex: 1 },
  historyDate: { fontSize: 14, fontWeight: '600' },
  historyType: { fontSize: 12 },
  historyIntensity: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  intensityLabel: { fontSize: 12, fontWeight: '600' },
  historyTriggers: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 10,
  },
  miniChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  miniChipText: { fontSize: 11, fontWeight: '500' },
  moreText: { fontSize: 11, alignSelf: 'center' },
  historyNotes: {
    fontSize: 13,
    marginTop: 10,
    lineHeight: 18,
  },
});
