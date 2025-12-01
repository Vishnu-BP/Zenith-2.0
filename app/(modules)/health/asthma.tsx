/**
 * ZENITH - Asthma Management Screen
 * Track symptoms, triggers, medications, and peak flow
 */

import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  ChevronRight,
  Clock,
  Pill,
  Plus,
  Trash2,
  TrendingUp,
  Wind,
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
import {
  ASTHMA_SYMPTOMS,
  AsthmaSeverity,
  COMMON_TRIGGERS,
} from '@/lib/database.types';
import {
  useAsthmaLogs,
  useAsthmaMedications,
  useAsthmaStats,
  useMedicationDoses,
} from '@/hooks/useHealth';

const SEVERITY_OPTIONS: { value: AsthmaSeverity; label: string; color: string }[] = [
  { value: 'mild', label: 'Mild', color: '#10B981' },
  { value: 'moderate', label: 'Moderate', color: '#F59E0B' },
  { value: 'severe', label: 'Severe', color: '#EF4444' },
];

export default function AsthmaScreen() {
  const { colors, zenith } = useTheme();
  const router = useRouter();

  const { logs, isLoading: logsLoading, refresh: refreshLogs, create: createLog, remove: removeLog } = useAsthmaLogs({ limit: 10 });
  const { medications, isLoading: medsLoading, refresh: refreshMeds } = useAsthmaMedications(true);
  const { stats, isLoading: statsLoading, refresh: refreshStats } = useAsthmaStats(30);
  const { logDose } = useMedicationDoses();

  const [refreshing, setRefreshing] = useState(false);
  const [showNewLogModal, setShowNewLogModal] = useState(false);
  const [saving, setSaving] = useState(false);

  // New log form state
  const [severity, setSeverity] = useState<AsthmaSeverity>('mild');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [selectedTriggers, setSelectedTriggers] = useState<string[]>([]);
  const [peakFlow, setPeakFlow] = useState('');
  const [rescuePuffs, setRescuePuffs] = useState('');
  const [notes, setNotes] = useState('');

  useFocusEffect(
    useCallback(() => {
      refreshLogs();
      refreshMeds();
      refreshStats();
    }, [refreshLogs, refreshMeds, refreshStats])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refreshLogs(), refreshMeds(), refreshStats()]);
    setRefreshing(false);
  }, [refreshLogs, refreshMeds, refreshStats]);

  const resetForm = () => {
    setSeverity('mild');
    setSelectedSymptoms([]);
    setSelectedTriggers([]);
    setPeakFlow('');
    setRescuePuffs('');
    setNotes('');
  };

  const handleCreateLog = async () => {
    if (selectedSymptoms.length === 0) {
      Alert.alert('Required', 'Please select at least one symptom.');
      return;
    }

    setSaving(true);
    try {
      const now = new Date();
      const result = await createLog({
        date: now.toISOString().split('T')[0],
        time: now.toTimeString().split(' ')[0].substring(0, 5),
        severity,
        symptoms: selectedSymptoms,
        triggers: selectedTriggers.length > 0 ? selectedTriggers : undefined,
        peak_flow: peakFlow ? parseInt(peakFlow) : undefined,
        rescue_inhaler_puffs: rescuePuffs ? parseInt(rescuePuffs) : undefined,
        notes: notes || undefined,
      });

      if (result) {
        setShowNewLogModal(false);
        resetForm();
        refreshStats();
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to create asthma log.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogDose = async (medicationId: string, medicationName: string) => {
    Alert.alert(
      'Log Dose',
      `Log a dose of ${medicationName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Log',
          onPress: async () => {
            const now = new Date();
            await logDose({
              medication_id: medicationId,
              taken_at: now.toISOString(),
              notes: undefined,
            });
            Alert.alert('Logged', 'Medication dose has been logged.');
          },
        },
      ]
    );
  };

  const handleDeleteLog = (id: string) => {
    Alert.alert(
      'Delete Log',
      'Are you sure you want to delete this log?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            removeLog(id);
            refreshStats();
          },
        },
      ]
    );
  };

  const toggleSymptom = (symptom: string) => {
    setSelectedSymptoms(prev =>
      prev.includes(symptom)
        ? prev.filter(s => s !== symptom)
        : [...prev, symptom]
    );
  };

  const toggleTrigger = (trigger: string) => {
    setSelectedTriggers(prev =>
      prev.includes(trigger)
        ? prev.filter(t => t !== trigger)
        : [...prev, trigger]
    );
  };

  const isLoading = logsLoading || medsLoading || statsLoading;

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
          <Text style={[styles.headerTitle, { color: colors.text }]}>Asthma Management</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            Track symptoms & medications
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => setShowNewLogModal(true)}
          style={[styles.addButton, { backgroundColor: '#3B82F6' }]}
        >
          <Plus size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.tint} />
        }
      >
        {isLoading && !stats ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#3B82F6" />
          </View>
        ) : (
          <>
            {/* Stats Card */}
            <LinearGradient
              colors={['#3B82F6', '#1D4ED8']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.statsCard}
            >
              <View style={styles.statsHeader}>
                <Wind size={20} color="#FFFFFF" />
                <Text style={styles.statsTitle}>Last 30 Days</Text>
              </View>
              <View style={styles.statsGrid}>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{stats?.totalLogs || 0}</Text>
                  <Text style={styles.statLabel}>Episodes</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={[styles.statValue, { color: '#FEE2E2' }]}>
                    {stats?.severityBreakdown.severe || 0}
                  </Text>
                  <Text style={styles.statLabel}>Severe</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>
                    {stats?.avgRescueInhalerPuffs.toFixed(1) || '0.0'}
                  </Text>
                  <Text style={styles.statLabel}>Avg Puffs</Text>
                </View>
              </View>
              {stats?.topTriggers && stats.topTriggers.length > 0 && (
                <View style={styles.topTriggers}>
                  <Text style={styles.topTriggersLabel}>Top Triggers:</Text>
                  <Text style={styles.topTriggersValue}>
                    {stats.topTriggers.slice(0, 3).join(', ')}
                  </Text>
                </View>
              )}
            </LinearGradient>

            {/* Active Medications */}
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Active Medications</Text>
              <TouchableOpacity onPress={() => router.push('/(modules)/health/medications')}>
                <Text style={[styles.sectionAction, { color: '#3B82F6' }]}>Manage</Text>
              </TouchableOpacity>
            </View>

            {medications.length === 0 ? (
              <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Pill size={32} color={colors.textSecondary} />
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                  No active medications
                </Text>
                <TouchableOpacity
                  onPress={() => router.push('/(modules)/health/medications')}
                  style={[styles.emptyBtn, { backgroundColor: '#3B82F615' }]}
                >
                  <Text style={[styles.emptyBtnText, { color: '#3B82F6' }]}>Add Medication</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={[styles.medsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                {medications.map((med, index) => (
                  <TouchableOpacity
                    key={med.id}
                    onPress={() => handleLogDose(med.id, med.name)}
                    style={[
                      styles.medItem,
                      index < medications.length - 1 && {
                        borderBottomWidth: 1,
                        borderBottomColor: colors.border,
                      },
                    ]}
                  >
                    <View style={[styles.medIcon, { backgroundColor: '#DBEAFE' }]}>
                      <Pill size={16} color="#3B82F6" />
                    </View>
                    <View style={styles.medInfo}>
                      <Text style={[styles.medName, { color: colors.text }]}>{med.name}</Text>
                      <Text style={[styles.medDosage, { color: colors.textSecondary }]}>
                        {med.dosage} • {med.frequency}
                      </Text>
                    </View>
                    <View style={[styles.logDoseBtn, { backgroundColor: '#10B98115' }]}>
                      <Plus size={16} color="#10B981" />
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* Recent Logs */}
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent Episodes</Text>
            </View>

            {logs.length === 0 ? (
              <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <TrendingUp size={32} color={colors.textSecondary} />
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                  No asthma logs yet
                </Text>
                <TouchableOpacity
                  onPress={() => setShowNewLogModal(true)}
                  style={[styles.emptyBtn, { backgroundColor: '#3B82F615' }]}
                >
                  <Text style={[styles.emptyBtnText, { color: '#3B82F6' }]}>Log First Episode</Text>
                </TouchableOpacity>
              </View>
            ) : (
              logs.map((log) => {
                const severityOption = SEVERITY_OPTIONS.find(s => s.value === log.severity);
                return (
                  <View
                    key={log.id}
                    style={[styles.logCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                  >
                    <View style={styles.logHeader}>
                      <View style={styles.logDateTime}>
                        <View style={styles.logDateRow}>
                          <Calendar size={14} color={colors.textSecondary} />
                          <Text style={[styles.logDate, { color: colors.text }]}>
                            {new Date(log.date).toLocaleDateString('en-US', {
                              weekday: 'short',
                              month: 'short',
                              day: 'numeric',
                            })}
                          </Text>
                        </View>
                        <View style={styles.logDateRow}>
                          <Clock size={14} color={colors.textSecondary} />
                          <Text style={[styles.logTime, { color: colors.textSecondary }]}>
                            {log.time}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.logActions}>
                        <View
                          style={[
                            styles.severityBadge,
                            { backgroundColor: `${severityOption?.color}15` },
                          ]}
                        >
                          <View
                            style={[
                              styles.severityDot,
                              { backgroundColor: severityOption?.color },
                            ]}
                          />
                          <Text style={[styles.severityText, { color: severityOption?.color }]}>
                            {severityOption?.label}
                          </Text>
                        </View>
                        <TouchableOpacity
                          onPress={() => handleDeleteLog(log.id)}
                          style={[styles.deleteBtn, { backgroundColor: '#FEE2E2' }]}
                        >
                          <Trash2 size={14} color="#EF4444" />
                        </TouchableOpacity>
                      </View>
                    </View>

                    <View style={styles.logSymptoms}>
                      {log.symptoms.map((symptom) => (
                        <View
                          key={symptom}
                          style={[styles.symptomTag, { backgroundColor: colors.iconBg }]}
                        >
                          <Text style={[styles.symptomText, { color: colors.textSecondary }]}>
                            {symptom}
                          </Text>
                        </View>
                      ))}
                    </View>

                    {(log.peak_flow || log.rescue_inhaler_puffs) && (
                      <View style={styles.logStats}>
                        {log.peak_flow && (
                          <View style={styles.logStat}>
                            <Wind size={14} color="#3B82F6" />
                            <Text style={[styles.logStatText, { color: colors.text }]}>
                              {log.peak_flow} L/min
                            </Text>
                          </View>
                        )}
                        {log.rescue_inhaler_puffs && (
                          <View style={styles.logStat}>
                            <Pill size={14} color="#10B981" />
                            <Text style={[styles.logStatText, { color: colors.text }]}>
                              {log.rescue_inhaler_puffs} puffs
                            </Text>
                          </View>
                        )}
                      </View>
                    )}

                    {log.notes && (
                      <Text style={[styles.logNotes, { color: colors.textSecondary }]}>
                        {log.notes}
                      </Text>
                    )}
                  </View>
                );
              })
            )}
          </>
        )}
      </ScrollView>

      {/* New Log Modal */}
      <Modal
        visible={showNewLogModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowNewLogModal(false)}
      >
        <SafeAreaView style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowNewLogModal(false)}>
              <Text style={[styles.modalCancel, { color: colors.textSecondary }]}>Cancel</Text>
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Log Episode</Text>
            <TouchableOpacity onPress={handleCreateLog} disabled={saving}>
              {saving ? (
                <ActivityIndicator size="small" color="#3B82F6" />
              ) : (
                <Text style={[styles.modalSave, { color: '#3B82F6' }]}>Save</Text>
              )}
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.modalContent}>
            {/* Severity */}
            <Text style={[styles.modalLabel, { color: colors.text }]}>Severity</Text>
            <View style={styles.severityGrid}>
              {SEVERITY_OPTIONS.map((option) => (
                <TouchableOpacity
                  key={option.value}
                  onPress={() => setSeverity(option.value)}
                  style={[
                    styles.severityOption,
                    {
                      backgroundColor:
                        severity === option.value ? `${option.color}15` : colors.card,
                      borderColor: severity === option.value ? option.color : colors.border,
                    },
                  ]}
                >
                  <View style={[styles.severityOptionDot, { backgroundColor: option.color }]} />
                  <Text
                    style={[
                      styles.severityOptionText,
                      { color: severity === option.value ? option.color : colors.text },
                    ]}
                  >
                    {option.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Symptoms */}
            <Text style={[styles.modalLabel, { color: colors.text }]}>Symptoms *</Text>
            <View style={styles.chipsGrid}>
              {ASTHMA_SYMPTOMS.map((symptom) => (
                <TouchableOpacity
                  key={symptom}
                  onPress={() => toggleSymptom(symptom)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: selectedSymptoms.includes(symptom)
                        ? '#3B82F6'
                        : colors.card,
                      borderColor: selectedSymptoms.includes(symptom)
                        ? '#3B82F6'
                        : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      {
                        color: selectedSymptoms.includes(symptom)
                          ? '#FFFFFF'
                          : colors.textSecondary,
                      },
                    ]}
                  >
                    {symptom}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Triggers */}
            <Text style={[styles.modalLabel, { color: colors.text }]}>Triggers</Text>
            <View style={styles.chipsGrid}>
              {COMMON_TRIGGERS.map((trigger) => (
                <TouchableOpacity
                  key={trigger}
                  onPress={() => toggleTrigger(trigger)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: selectedTriggers.includes(trigger)
                        ? '#F59E0B'
                        : colors.card,
                      borderColor: selectedTriggers.includes(trigger)
                        ? '#F59E0B'
                        : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      {
                        color: selectedTriggers.includes(trigger)
                          ? '#FFFFFF'
                          : colors.textSecondary,
                      },
                    ]}
                  >
                    {trigger}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Peak Flow */}
            <Text style={[styles.modalLabel, { color: colors.text }]}>Peak Flow (L/min)</Text>
            <View style={[styles.modalInput, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <TextInput
                style={[styles.modalInputText, { color: colors.text }]}
                value={peakFlow}
                onChangeText={setPeakFlow}
                placeholder="Enter peak flow reading"
                placeholderTextColor={colors.textSecondary}
                keyboardType="numeric"
              />
            </View>

            {/* Rescue Inhaler Puffs */}
            <Text style={[styles.modalLabel, { color: colors.text }]}>Rescue Inhaler Puffs</Text>
            <View style={[styles.modalInput, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <TextInput
                style={[styles.modalInputText, { color: colors.text }]}
                value={rescuePuffs}
                onChangeText={setRescuePuffs}
                placeholder="Number of puffs taken"
                placeholderTextColor={colors.textSecondary}
                keyboardType="numeric"
              />
            </View>

            {/* Notes */}
            <Text style={[styles.modalLabel, { color: colors.text }]}>Notes</Text>
            <View style={[styles.modalTextArea, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <TextInput
                style={[styles.modalTextAreaInput, { color: colors.text }]}
                value={notes}
                onChangeText={setNotes}
                placeholder="Any additional notes..."
                placeholderTextColor={colors.textSecondary}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>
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
  // Stats Card
  statsCard: {
    borderRadius: 18,
    padding: 20,
    marginBottom: 24,
  },
  statsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  statsTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  topTriggers: {
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
  },
  topTriggersLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 4,
  },
  topTriggersValue: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  // Section Header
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
  sectionAction: {
    fontSize: 14,
    fontWeight: '600',
  },
  // Empty State
  emptyCard: {
    padding: 32,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    marginBottom: 20,
  },
  emptyText: {
    fontSize: 15,
    marginTop: 12,
    marginBottom: 16,
  },
  emptyBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  emptyBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
  // Medications Card
  medsCard: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 20,
  },
  medItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  medIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  medInfo: {
    flex: 1,
  },
  medName: {
    fontSize: 15,
    fontWeight: '600',
  },
  medDosage: {
    fontSize: 13,
    marginTop: 2,
  },
  logDoseBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Log Card
  logCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 12,
  },
  logHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  logDateTime: {
    gap: 4,
  },
  logDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  logDate: {
    fontSize: 14,
    fontWeight: '600',
  },
  logTime: {
    fontSize: 13,
  },
  logActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  severityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    gap: 6,
  },
  severityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  severityText: {
    fontSize: 12,
    fontWeight: '600',
  },
  deleteBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logSymptoms: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  symptomTag: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  symptomText: {
    fontSize: 12,
    fontWeight: '500',
  },
  logStats: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 8,
  },
  logStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  logStatText: {
    fontSize: 13,
    fontWeight: '500',
  },
  logNotes: {
    fontSize: 13,
    fontStyle: 'italic',
    marginTop: 4,
  },
  // Modal
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  modalCancel: {
    fontSize: 16,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  modalSave: {
    fontSize: 16,
    fontWeight: '600',
  },
  modalContent: {
    padding: 20,
    paddingBottom: 40,
  },
  modalLabel: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 10,
    marginTop: 16,
  },
  // Severity Options
  severityGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  severityOption: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 2,
    gap: 8,
  },
  severityOptionDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  severityOptionText: {
    fontSize: 14,
    fontWeight: '600',
  },
  // Chips
  chipsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '500',
  },
  // Modal Input
  modalInput: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
  },
  modalInputText: {
    fontSize: 15,
  },
  modalTextArea: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
  },
  modalTextAreaInput: {
    fontSize: 15,
    minHeight: 100,
  },
});
