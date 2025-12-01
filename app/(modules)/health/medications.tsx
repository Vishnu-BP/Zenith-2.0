/**
 * ZENITH - Medications Management Screen
 * Add, edit, and manage asthma medications
 */

import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Check,
  Clock,
  Pill,
  Plus,
  Trash2,
  X,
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
import { MEDICATION_TYPES, MedicationType } from '@/lib/database.types';
import { useAsthmaMedications } from '@/hooks/useHealth';

const FREQUENCY_OPTIONS = [
  'As needed',
  'Once daily',
  'Twice daily',
  '3 times daily',
  '4 times daily',
  'Weekly',
  'Monthly',
];

export default function MedicationsScreen() {
  const { colors } = useTheme();
  const router = useRouter();

  const { medications, isLoading, refresh, create, update, remove } = useAsthmaMedications(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [medicationType, setMedicationType] = useState<MedicationType>('rescue');
  const [frequency, setFrequency] = useState('As needed');
  const [instructions, setInstructions] = useState('');
  const [isActive, setIsActive] = useState(true);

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

  const resetForm = () => {
    setName('');
    setDosage('');
    setMedicationType('rescue');
    setFrequency('As needed');
    setInstructions('');
    setIsActive(true);
    setEditingId(null);
  };

  const openAddModal = () => {
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (med: typeof medications[0]) => {
    setEditingId(med.id);
    setName(med.name);
    setDosage(med.dosage);
    setMedicationType(med.type);
    setFrequency(med.frequency);
    setInstructions(med.instructions || '');
    setIsActive(med.is_active);
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Required', 'Please enter medication name.');
      return;
    }
    if (!dosage.trim()) {
      Alert.alert('Required', 'Please enter dosage.');
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await update(editingId, {
          name: name.trim(),
          dosage: dosage.trim(),
          type: medicationType,
          frequency,
          instructions: instructions.trim() || undefined,
          is_active: isActive,
        });
      } else {
        await create({
          name: name.trim(),
          dosage: dosage.trim(),
          type: medicationType,
          frequency,
          instructions: instructions.trim() || undefined,
          is_active: isActive,
        });
      }
      setShowModal(false);
      resetForm();
    } catch (err) {
      Alert.alert('Error', 'Failed to save medication.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (id: string, medName: string) => {
    Alert.alert(
      'Delete Medication',
      `Are you sure you want to delete "${medName}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => remove(id),
        },
      ]
    );
  };

  const handleToggleActive = async (id: string, currentActive: boolean) => {
    await update(id, { is_active: !currentActive });
  };

  const getTypeColor = (type: MedicationType) => {
    switch (type) {
      case 'rescue': return '#EF4444';
      case 'controller': return '#3B82F6';
      case 'combination': return '#8B5CF6';
      case 'biologic': return '#EC4899';
      case 'other': return '#6B7280';
      default: return '#6B7280';
    }
  };

  const getTypeLabel = (type: MedicationType) => {
    return type.charAt(0).toUpperCase() + type.slice(1);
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
          <Text style={[styles.headerTitle, { color: colors.text }]}>Medications</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            Manage your asthma medications
          </Text>
        </View>
        <TouchableOpacity
          onPress={openAddModal}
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
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#3B82F6" />
          </View>
        ) : medications.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Pill size={48} color={colors.textSecondary} />
            <Text style={[styles.emptyTitle, { color: colors.text }]}>No Medications</Text>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              Add your asthma medications to track doses and stay on schedule
            </Text>
            <TouchableOpacity
              onPress={openAddModal}
              style={[styles.emptyBtn, { backgroundColor: '#3B82F6' }]}
            >
              <Plus size={18} color="#FFFFFF" />
              <Text style={styles.emptyBtnText}>Add Medication</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {/* Active Medications */}
            {medications.filter(m => m.is_active).length > 0 && (
              <>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Active</Text>
                {medications
                  .filter(m => m.is_active)
                  .map((med) => (
                    <TouchableOpacity
                      key={med.id}
                      onPress={() => openEditModal(med)}
                      style={[styles.medCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                    >
                      <View style={[styles.medIcon, { backgroundColor: `${getTypeColor(med.type)}15` }]}>
                        <Pill size={20} color={getTypeColor(med.type)} />
                      </View>
                      <View style={styles.medContent}>
                        <View style={styles.medHeader}>
                          <Text style={[styles.medName, { color: colors.text }]}>{med.name}</Text>
                          <View style={[styles.typeBadge, { backgroundColor: `${getTypeColor(med.type)}15` }]}>
                            <Text style={[styles.typeText, { color: getTypeColor(med.type) }]}>
                              {getTypeLabel(med.type)}
                            </Text>
                          </View>
                        </View>
                        <Text style={[styles.medDosage, { color: colors.textSecondary }]}>
                          {med.dosage}
                        </Text>
                        <View style={styles.medFrequency}>
                          <Clock size={12} color={colors.textSecondary} />
                          <Text style={[styles.frequencyText, { color: colors.textSecondary }]}>
                            {med.frequency}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.medActions}>
                        <TouchableOpacity
                          onPress={() => handleToggleActive(med.id, med.is_active)}
                          style={[styles.toggleBtn, { backgroundColor: '#10B98115' }]}
                        >
                          <Check size={16} color="#10B981" />
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => handleDelete(med.id, med.name)}
                          style={[styles.deleteBtn, { backgroundColor: '#FEE2E2' }]}
                        >
                          <Trash2 size={16} color="#EF4444" />
                        </TouchableOpacity>
                      </View>
                    </TouchableOpacity>
                  ))}
              </>
            )}

            {/* Inactive Medications */}
            {medications.filter(m => !m.is_active).length > 0 && (
              <>
                <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 24 }]}>
                  Inactive
                </Text>
                {medications
                  .filter(m => !m.is_active)
                  .map((med) => (
                    <TouchableOpacity
                      key={med.id}
                      onPress={() => openEditModal(med)}
                      style={[
                        styles.medCard,
                        { backgroundColor: colors.card, borderColor: colors.border, opacity: 0.6 },
                      ]}
                    >
                      <View style={[styles.medIcon, { backgroundColor: colors.iconBg }]}>
                        <Pill size={20} color={colors.textSecondary} />
                      </View>
                      <View style={styles.medContent}>
                        <Text style={[styles.medName, { color: colors.text }]}>{med.name}</Text>
                        <Text style={[styles.medDosage, { color: colors.textSecondary }]}>
                          {med.dosage}
                        </Text>
                      </View>
                      <View style={styles.medActions}>
                        <TouchableOpacity
                          onPress={() => handleToggleActive(med.id, med.is_active)}
                          style={[styles.toggleBtn, { backgroundColor: colors.iconBg }]}
                        >
                          <X size={16} color={colors.textSecondary} />
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => handleDelete(med.id, med.name)}
                          style={[styles.deleteBtn, { backgroundColor: '#FEE2E2' }]}
                        >
                          <Trash2 size={16} color="#EF4444" />
                        </TouchableOpacity>
                      </View>
                    </TouchableOpacity>
                  ))}
              </>
            )}
          </>
        )}
      </ScrollView>

      {/* Add/Edit Modal */}
      <Modal
        visible={showModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowModal(false)}
      >
        <SafeAreaView style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowModal(false)}>
              <Text style={[styles.modalCancel, { color: colors.textSecondary }]}>Cancel</Text>
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              {editingId ? 'Edit Medication' : 'Add Medication'}
            </Text>
            <TouchableOpacity onPress={handleSave} disabled={saving}>
              {saving ? (
                <ActivityIndicator size="small" color="#3B82F6" />
              ) : (
                <Text style={[styles.modalSave, { color: '#3B82F6' }]}>Save</Text>
              )}
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.modalContent}>
            {/* Name */}
            <Text style={[styles.modalLabel, { color: colors.text }]}>Medication Name *</Text>
            <View style={[styles.modalInput, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <TextInput
                style={[styles.modalInputText, { color: colors.text }]}
                value={name}
                onChangeText={setName}
                placeholder="e.g., Ventolin, Symbicort"
                placeholderTextColor={colors.textSecondary}
              />
            </View>

            {/* Dosage */}
            <Text style={[styles.modalLabel, { color: colors.text }]}>Dosage *</Text>
            <View style={[styles.modalInput, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <TextInput
                style={[styles.modalInputText, { color: colors.text }]}
                value={dosage}
                onChangeText={setDosage}
                placeholder="e.g., 100mcg, 2 puffs"
                placeholderTextColor={colors.textSecondary}
              />
            </View>

            {/* Type */}
            <Text style={[styles.modalLabel, { color: colors.text }]}>Type</Text>
            <View style={styles.typeGrid}>
              {MEDICATION_TYPES.map((type) => (
                <TouchableOpacity
                  key={type}
                  onPress={() => setMedicationType(type)}
                  style={[
                    styles.typeOption,
                    {
                      backgroundColor:
                        medicationType === type ? `${getTypeColor(type)}15` : colors.card,
                      borderColor: medicationType === type ? getTypeColor(type) : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.typeOptionText,
                      { color: medicationType === type ? getTypeColor(type) : colors.textSecondary },
                    ]}
                  >
                    {getTypeLabel(type)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Frequency */}
            <Text style={[styles.modalLabel, { color: colors.text }]}>Frequency</Text>
            <View style={styles.frequencyGrid}>
              {FREQUENCY_OPTIONS.map((freq) => (
                <TouchableOpacity
                  key={freq}
                  onPress={() => setFrequency(freq)}
                  style={[
                    styles.frequencyOption,
                    {
                      backgroundColor: frequency === freq ? '#3B82F615' : colors.card,
                      borderColor: frequency === freq ? '#3B82F6' : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.frequencyOptionText,
                      { color: frequency === freq ? '#3B82F6' : colors.textSecondary },
                    ]}
                  >
                    {freq}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Instructions */}
            <Text style={[styles.modalLabel, { color: colors.text }]}>Instructions</Text>
            <View style={[styles.modalTextArea, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <TextInput
                style={[styles.modalTextAreaInput, { color: colors.text }]}
                value={instructions}
                onChangeText={setInstructions}
                placeholder="Special instructions or notes..."
                placeholderTextColor={colors.textSecondary}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>

            {/* Active Toggle */}
            <TouchableOpacity
              onPress={() => setIsActive(!isActive)}
              style={[styles.activeToggle, { backgroundColor: colors.card, borderColor: colors.border }]}
            >
              <View style={styles.activeToggleContent}>
                <Text style={[styles.activeToggleLabel, { color: colors.text }]}>Active Medication</Text>
                <Text style={[styles.activeToggleDesc, { color: colors.textSecondary }]}>
                  Show in quick log options
                </Text>
              </View>
              <View
                style={[
                  styles.toggleSwitch,
                  { backgroundColor: isActive ? '#10B981' : colors.iconBg },
                ]}
              >
                <View
                  style={[
                    styles.toggleKnob,
                    { transform: [{ translateX: isActive ? 20 : 2 }] },
                  ]}
                />
              </View>
            </TouchableOpacity>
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
  // Empty State
  emptyCard: {
    padding: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 16,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 24,
    lineHeight: 20,
  },
  emptyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  emptyBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  // Section Title
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 12,
  },
  // Medication Card
  medCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
    gap: 12,
  },
  medIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  medContent: {
    flex: 1,
  },
  medHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  medName: {
    fontSize: 16,
    fontWeight: '600',
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  typeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  medDosage: {
    fontSize: 14,
    marginBottom: 4,
  },
  medFrequency: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  frequencyText: {
    fontSize: 12,
  },
  medActions: {
    flexDirection: 'row',
    gap: 8,
  },
  toggleBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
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
    minHeight: 80,
  },
  // Type Grid
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeOption: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  typeOptionText: {
    fontSize: 14,
    fontWeight: '500',
  },
  // Frequency Grid
  frequencyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  frequencyOption: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  frequencyOptionText: {
    fontSize: 13,
    fontWeight: '500',
  },
  // Active Toggle
  activeToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 24,
  },
  activeToggleContent: {
    flex: 1,
  },
  activeToggleLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
  activeToggleDesc: {
    fontSize: 13,
    marginTop: 2,
  },
  toggleSwitch: {
    width: 50,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
  },
  toggleKnob: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },
});
