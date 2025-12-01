/**
 * ZENITH - Medical Records Screen
 * Store and manage medical documents, prescriptions, and doctor contacts
 */

import { useFocusEffect } from '@react-navigation/native';
import * as DocumentPicker from 'expo-document-picker';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Calendar,
  File,
  FileHeart,
  FileText,
  Filter,
  FlaskConical,
  Image,
  Phone,
  Pill,
  Plus,
  Stethoscope,
  Syringe,
  Trash2,
  User,
} from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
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
  DOCTOR_SPECIALTIES,
  DoctorSpecialty,
  MEDICAL_RECORD_TYPES,
  MedicalRecordType,
} from '@/lib/database.types';
import { useDoctorContacts, useMedicalRecords } from '@/hooks/useHealth';

const RECORD_TYPE_CONFIG: Record<MedicalRecordType, { icon: any; color: string; label: string }> = {
  prescription: { icon: Pill, color: '#10B981', label: 'Prescription' },
  lab_result: { icon: FlaskConical, color: '#8B5CF6', label: 'Lab Result' },
  imaging: { icon: Image, color: '#3B82F6', label: 'Imaging' },
  consultation: { icon: Stethoscope, color: '#F59E0B', label: 'Consultation' },
  vaccination: { icon: Syringe, color: '#EC4899', label: 'Vaccination' },
  other: { icon: FileText, color: '#6B7280', label: 'Other' },
};

export default function MedicalRecordsScreen() {
  const { colors } = useTheme();
  const router = useRouter();

  const { records, isLoading: recordsLoading, refresh: refreshRecords, create: createRecord, remove: removeRecord } = useMedicalRecords();
  const { contacts, isLoading: contactsLoading, refresh: refreshContacts, create: createContact, remove: removeContact } = useDoctorContacts();

  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'records' | 'doctors'>('records');
  const [filterType, setFilterType] = useState<MedicalRecordType | null>(null);

  // Record Modal
  const [showRecordModal, setShowRecordModal] = useState(false);
  const [recordSaving, setRecordSaving] = useState(false);
  const [recordTitle, setRecordTitle] = useState('');
  const [recordType, setRecordType] = useState<MedicalRecordType>('prescription');
  const [recordDate, setRecordDate] = useState('');
  const [recordDoctor, setRecordDoctor] = useState('');
  const [recordNotes, setRecordNotes] = useState('');

  // Doctor Modal
  const [showDoctorModal, setShowDoctorModal] = useState(false);
  const [doctorSaving, setDoctorSaving] = useState(false);
  const [doctorName, setDoctorName] = useState('');
  const [doctorSpecialty, setDoctorSpecialty] = useState<DoctorSpecialty>('general');
  const [doctorPhone, setDoctorPhone] = useState('');
  const [doctorEmail, setDoctorEmail] = useState('');
  const [doctorAddress, setDoctorAddress] = useState('');
  const [doctorNotes, setDoctorNotes] = useState('');

  useFocusEffect(
    useCallback(() => {
      refreshRecords();
      refreshContacts();
    }, [refreshRecords, refreshContacts])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refreshRecords(), refreshContacts()]);
    setRefreshing(false);
  }, [refreshRecords, refreshContacts]);

  const resetRecordForm = () => {
    setRecordTitle('');
    setRecordType('prescription');
    setRecordDate(new Date().toISOString().split('T')[0]);
    setRecordDoctor('');
    setRecordNotes('');
  };

  const resetDoctorForm = () => {
    setDoctorName('');
    setDoctorSpecialty('general');
    setDoctorPhone('');
    setDoctorEmail('');
    setDoctorAddress('');
    setDoctorNotes('');
  };

  const handleAddRecord = async () => {
    if (!recordTitle.trim()) {
      Alert.alert('Required', 'Please enter a title.');
      return;
    }

    setRecordSaving(true);
    try {
      await createRecord({
        title: recordTitle.trim(),
        type: recordType,
        date: recordDate || new Date().toISOString().split('T')[0],
        doctor_name: recordDoctor.trim() || undefined,
        notes: recordNotes.trim() || undefined,
      });
      setShowRecordModal(false);
      resetRecordForm();
    } catch (err) {
      Alert.alert('Error', 'Failed to save record.');
    } finally {
      setRecordSaving(false);
    }
  };

  const handleAddDoctor = async () => {
    if (!doctorName.trim()) {
      Alert.alert('Required', 'Please enter doctor name.');
      return;
    }

    setDoctorSaving(true);
    try {
      await createContact({
        name: doctorName.trim(),
        specialty: doctorSpecialty,
        phone: doctorPhone.trim() || undefined,
        email: doctorEmail.trim() || undefined,
        address: doctorAddress.trim() || undefined,
        notes: doctorNotes.trim() || undefined,
        is_primary: false,
      });
      setShowDoctorModal(false);
      resetDoctorForm();
    } catch (err) {
      Alert.alert('Error', 'Failed to save doctor contact.');
    } finally {
      setDoctorSaving(false);
    }
  };

  const handleDeleteRecord = (id: string, title: string) => {
    Alert.alert(
      'Delete Record',
      `Delete "${title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => removeRecord(id) },
      ]
    );
  };

  const handleDeleteDoctor = (id: string, name: string) => {
    Alert.alert(
      'Delete Contact',
      `Delete Dr. ${name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => removeContact(id) },
      ]
    );
  };

  const handleCallDoctor = (phone: string) => {
    Linking.openURL(`tel:${phone}`);
  };

  const handleEmailDoctor = (email: string) => {
    Linking.openURL(`mailto:${email}`);
  };

  const filteredRecords = filterType
    ? records.filter(r => r.type === filterType)
    : records;

  const isLoading = recordsLoading || contactsLoading;

  const getSpecialtyLabel = (specialty: DoctorSpecialty) => {
    return specialty.charAt(0).toUpperCase() + specialty.slice(1).replace('_', ' ');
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
          <Text style={[styles.headerTitle, { color: colors.text }]}>Medical Records</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            Documents & doctor contacts
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => activeTab === 'records' ? setShowRecordModal(true) : setShowDoctorModal(true)}
          style={[styles.addButton, { backgroundColor: '#EF4444' }]}
        >
          <Plus size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* Tab Bar */}
      <View style={[styles.tabBar, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <TouchableOpacity
          onPress={() => setActiveTab('records')}
          style={[
            styles.tab,
            activeTab === 'records' && styles.activeTab,
            activeTab === 'records' && { backgroundColor: '#EF444415' },
          ]}
        >
          <FileHeart size={18} color={activeTab === 'records' ? '#EF4444' : colors.textSecondary} />
          <Text
            style={[
              styles.tabText,
              { color: activeTab === 'records' ? '#EF4444' : colors.textSecondary },
            ]}
          >
            Records
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setActiveTab('doctors')}
          style={[
            styles.tab,
            activeTab === 'doctors' && styles.activeTab,
            activeTab === 'doctors' && { backgroundColor: '#3B82F615' },
          ]}
        >
          <Stethoscope size={18} color={activeTab === 'doctors' ? '#3B82F6' : colors.textSecondary} />
          <Text
            style={[
              styles.tabText,
              { color: activeTab === 'doctors' ? '#3B82F6' : colors.textSecondary },
            ]}
          >
            Doctors
          </Text>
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
            <ActivityIndicator size="large" color="#EF4444" />
          </View>
        ) : activeTab === 'records' ? (
          <>
            {/* Filter Chips */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterRow}
            >
              <TouchableOpacity
                onPress={() => setFilterType(null)}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: filterType === null ? '#EF444415' : colors.card,
                    borderColor: filterType === null ? '#EF4444' : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    { color: filterType === null ? '#EF4444' : colors.textSecondary },
                  ]}
                >
                  All
                </Text>
              </TouchableOpacity>
              {MEDICAL_RECORD_TYPES.map((type) => {
                const config = RECORD_TYPE_CONFIG[type];
                return (
                  <TouchableOpacity
                    key={type}
                    onPress={() => setFilterType(type)}
                    style={[
                      styles.filterChip,
                      {
                        backgroundColor: filterType === type ? `${config.color}15` : colors.card,
                        borderColor: filterType === type ? config.color : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterChipText,
                        { color: filterType === type ? config.color : colors.textSecondary },
                      ]}
                    >
                      {config.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Records List */}
            {filteredRecords.length === 0 ? (
              <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <FileHeart size={48} color={colors.textSecondary} />
                <Text style={[styles.emptyTitle, { color: colors.text }]}>No Records</Text>
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                  Store your medical documents, prescriptions, and reports
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    resetRecordForm();
                    setShowRecordModal(true);
                  }}
                  style={[styles.emptyBtn, { backgroundColor: '#EF4444' }]}
                >
                  <Plus size={18} color="#FFFFFF" />
                  <Text style={styles.emptyBtnText}>Add Record</Text>
                </TouchableOpacity>
              </View>
            ) : (
              filteredRecords.map((record) => {
                const config = RECORD_TYPE_CONFIG[record.type];
                const Icon = config.icon;
                return (
                  <View
                    key={record.id}
                    style={[styles.recordCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                  >
                    <View style={[styles.recordIcon, { backgroundColor: `${config.color}15` }]}>
                      <Icon size={22} color={config.color} />
                    </View>
                    <View style={styles.recordContent}>
                      <View style={styles.recordHeader}>
                        <Text style={[styles.recordTitle, { color: colors.text }]} numberOfLines={1}>
                          {record.title}
                        </Text>
                        <View style={[styles.typeBadge, { backgroundColor: `${config.color}15` }]}>
                          <Text style={[styles.typeText, { color: config.color }]}>
                            {config.label}
                          </Text>
                        </View>
                      </View>
                      <View style={styles.recordMeta}>
                        <Calendar size={12} color={colors.textSecondary} />
                        <Text style={[styles.recordDate, { color: colors.textSecondary }]}>
                          {new Date(record.date).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </Text>
                        {record.doctor_name && (
                          <>
                            <Text style={[styles.recordDivider, { color: colors.textSecondary }]}>•</Text>
                            <User size={12} color={colors.textSecondary} />
                            <Text style={[styles.recordDoctor, { color: colors.textSecondary }]}>
                              {record.doctor_name}
                            </Text>
                          </>
                        )}
                      </View>
                      {record.notes && (
                        <Text style={[styles.recordNotes, { color: colors.textSecondary }]} numberOfLines={2}>
                          {record.notes}
                        </Text>
                      )}
                    </View>
                    <TouchableOpacity
                      onPress={() => handleDeleteRecord(record.id, record.title)}
                      style={[styles.deleteBtn, { backgroundColor: '#FEE2E2' }]}
                    >
                      <Trash2 size={16} color="#EF4444" />
                    </TouchableOpacity>
                  </View>
                );
              })
            )}
          </>
        ) : (
          <>
            {/* Doctors List */}
            {contacts.length === 0 ? (
              <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Stethoscope size={48} color={colors.textSecondary} />
                <Text style={[styles.emptyTitle, { color: colors.text }]}>No Doctors</Text>
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                  Save your healthcare providers&apos; contact information
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    resetDoctorForm();
                    setShowDoctorModal(true);
                  }}
                  style={[styles.emptyBtn, { backgroundColor: '#3B82F6' }]}
                >
                  <Plus size={18} color="#FFFFFF" />
                  <Text style={styles.emptyBtnText}>Add Doctor</Text>
                </TouchableOpacity>
              </View>
            ) : (
              contacts.map((doctor) => (
                <View
                  key={doctor.id}
                  style={[styles.doctorCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                >
                  <View style={[styles.doctorIcon, { backgroundColor: '#3B82F615' }]}>
                    <User size={22} color="#3B82F6" />
                  </View>
                  <View style={styles.doctorContent}>
                    <Text style={[styles.doctorName, { color: colors.text }]}>
                      Dr. {doctor.name}
                    </Text>
                    <Text style={[styles.doctorSpecialty, { color: colors.textSecondary }]}>
                      {getSpecialtyLabel(doctor.specialty)}
                    </Text>
                    {doctor.phone && (
                      <TouchableOpacity
                        onPress={() => handleCallDoctor(doctor.phone!)}
                        style={styles.doctorContactRow}
                      >
                        <Phone size={12} color="#10B981" />
                        <Text style={[styles.doctorContactText, { color: '#10B981' }]}>
                          {doctor.phone}
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                  <View style={styles.doctorActions}>
                    {doctor.phone && (
                      <TouchableOpacity
                        onPress={() => handleCallDoctor(doctor.phone!)}
                        style={[styles.actionBtn, { backgroundColor: '#10B98115' }]}
                      >
                        <Phone size={16} color="#10B981" />
                      </TouchableOpacity>
                    )}
                    <TouchableOpacity
                      onPress={() => handleDeleteDoctor(doctor.id, doctor.name)}
                      style={[styles.deleteBtn, { backgroundColor: '#FEE2E2' }]}
                    >
                      <Trash2 size={16} color="#EF4444" />
                    </TouchableOpacity>
                  </View>
                </View>
              ))
            )}
          </>
        )}
      </ScrollView>

      {/* Add Record Modal */}
      <Modal
        visible={showRecordModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowRecordModal(false)}
      >
        <SafeAreaView style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowRecordModal(false)}>
              <Text style={[styles.modalCancel, { color: colors.textSecondary }]}>Cancel</Text>
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Add Record</Text>
            <TouchableOpacity onPress={handleAddRecord} disabled={recordSaving}>
              {recordSaving ? (
                <ActivityIndicator size="small" color="#EF4444" />
              ) : (
                <Text style={[styles.modalSave, { color: '#EF4444' }]}>Save</Text>
              )}
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.modalContent}>
            <Text style={[styles.modalLabel, { color: colors.text }]}>Title *</Text>
            <View style={[styles.modalInput, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <TextInput
                style={[styles.modalInputText, { color: colors.text }]}
                value={recordTitle}
                onChangeText={setRecordTitle}
                placeholder="e.g., Blood Test Results"
                placeholderTextColor={colors.textSecondary}
              />
            </View>

            <Text style={[styles.modalLabel, { color: colors.text }]}>Type</Text>
            <View style={styles.typeGrid}>
              {MEDICAL_RECORD_TYPES.map((type) => {
                const config = RECORD_TYPE_CONFIG[type];
                const Icon = config.icon;
                return (
                  <TouchableOpacity
                    key={type}
                    onPress={() => setRecordType(type)}
                    style={[
                      styles.typeOption,
                      {
                        backgroundColor: recordType === type ? `${config.color}15` : colors.card,
                        borderColor: recordType === type ? config.color : colors.border,
                      },
                    ]}
                  >
                    <Icon size={18} color={recordType === type ? config.color : colors.textSecondary} />
                    <Text
                      style={[
                        styles.typeOptionText,
                        { color: recordType === type ? config.color : colors.textSecondary },
                      ]}
                    >
                      {config.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={[styles.modalLabel, { color: colors.text }]}>Date</Text>
            <View style={[styles.modalInput, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <TextInput
                style={[styles.modalInputText, { color: colors.text }]}
                value={recordDate}
                onChangeText={setRecordDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={colors.textSecondary}
              />
            </View>

            <Text style={[styles.modalLabel, { color: colors.text }]}>Doctor</Text>
            <View style={[styles.modalInput, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <TextInput
                style={[styles.modalInputText, { color: colors.text }]}
                value={recordDoctor}
                onChangeText={setRecordDoctor}
                placeholder="Doctor's name"
                placeholderTextColor={colors.textSecondary}
              />
            </View>

            <Text style={[styles.modalLabel, { color: colors.text }]}>Notes</Text>
            <View style={[styles.modalTextArea, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <TextInput
                style={[styles.modalTextAreaInput, { color: colors.text }]}
                value={recordNotes}
                onChangeText={setRecordNotes}
                placeholder="Additional details..."
                placeholderTextColor={colors.textSecondary}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>

      {/* Add Doctor Modal */}
      <Modal
        visible={showDoctorModal}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowDoctorModal(false)}
      >
        <SafeAreaView style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowDoctorModal(false)}>
              <Text style={[styles.modalCancel, { color: colors.textSecondary }]}>Cancel</Text>
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Add Doctor</Text>
            <TouchableOpacity onPress={handleAddDoctor} disabled={doctorSaving}>
              {doctorSaving ? (
                <ActivityIndicator size="small" color="#3B82F6" />
              ) : (
                <Text style={[styles.modalSave, { color: '#3B82F6' }]}>Save</Text>
              )}
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.modalContent}>
            <Text style={[styles.modalLabel, { color: colors.text }]}>Name *</Text>
            <View style={[styles.modalInput, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <TextInput
                style={[styles.modalInputText, { color: colors.text }]}
                value={doctorName}
                onChangeText={setDoctorName}
                placeholder="Doctor's name"
                placeholderTextColor={colors.textSecondary}
              />
            </View>

            <Text style={[styles.modalLabel, { color: colors.text }]}>Specialty</Text>
            <View style={styles.specialtyGrid}>
              {DOCTOR_SPECIALTIES.map((specialty) => (
                <TouchableOpacity
                  key={specialty}
                  onPress={() => setDoctorSpecialty(specialty)}
                  style={[
                    styles.specialtyOption,
                    {
                      backgroundColor: doctorSpecialty === specialty ? '#3B82F615' : colors.card,
                      borderColor: doctorSpecialty === specialty ? '#3B82F6' : colors.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.specialtyOptionText,
                      { color: doctorSpecialty === specialty ? '#3B82F6' : colors.textSecondary },
                    ]}
                  >
                    {getSpecialtyLabel(specialty)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.modalLabel, { color: colors.text }]}>Phone</Text>
            <View style={[styles.modalInput, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <TextInput
                style={[styles.modalInputText, { color: colors.text }]}
                value={doctorPhone}
                onChangeText={setDoctorPhone}
                placeholder="Phone number"
                placeholderTextColor={colors.textSecondary}
                keyboardType="phone-pad"
              />
            </View>

            <Text style={[styles.modalLabel, { color: colors.text }]}>Email</Text>
            <View style={[styles.modalInput, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <TextInput
                style={[styles.modalInputText, { color: colors.text }]}
                value={doctorEmail}
                onChangeText={setDoctorEmail}
                placeholder="Email address"
                placeholderTextColor={colors.textSecondary}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <Text style={[styles.modalLabel, { color: colors.text }]}>Address</Text>
            <View style={[styles.modalTextArea, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <TextInput
                style={[styles.modalTextAreaInput, { color: colors.text }]}
                value={doctorAddress}
                onChangeText={setDoctorAddress}
                placeholder="Clinic/hospital address"
                placeholderTextColor={colors.textSecondary}
                multiline
                numberOfLines={2}
                textAlignVertical="top"
              />
            </View>

            <Text style={[styles.modalLabel, { color: colors.text }]}>Notes</Text>
            <View style={[styles.modalTextArea, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <TextInput
                style={[styles.modalTextAreaInput, { color: colors.text }]}
                value={doctorNotes}
                onChangeText={setDoctorNotes}
                placeholder="Additional notes..."
                placeholderTextColor={colors.textSecondary}
                multiline
                numberOfLines={3}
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
  // Tab Bar
  tabBar: {
    flexDirection: 'row',
    marginHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1,
    padding: 4,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    gap: 8,
  },
  activeTab: {},
  tabText: {
    fontSize: 14,
    fontWeight: '600',
  },
  content: { padding: 20, paddingBottom: 40 },
  loadingContainer: {
    padding: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Filter Row
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '500',
  },
  // Empty State
  emptyCard: {
    padding: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    marginTop: 20,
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
  // Record Card
  recordCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
    gap: 12,
  },
  recordIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordContent: {
    flex: 1,
  },
  recordHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  recordTitle: {
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
  },
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  typeText: {
    fontSize: 10,
    fontWeight: '600',
  },
  recordMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  recordDate: {
    fontSize: 12,
  },
  recordDivider: {
    fontSize: 12,
  },
  recordDoctor: {
    fontSize: 12,
  },
  recordNotes: {
    fontSize: 13,
    marginTop: 8,
    fontStyle: 'italic',
  },
  deleteBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Doctor Card
  doctorCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
    gap: 12,
  },
  doctorIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doctorContent: {
    flex: 1,
  },
  doctorName: {
    fontSize: 16,
    fontWeight: '600',
  },
  doctorSpecialty: {
    fontSize: 13,
    marginTop: 2,
  },
  doctorContactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
  },
  doctorContactText: {
    fontSize: 13,
    fontWeight: '500',
  },
  doctorActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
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
    minHeight: 60,
  },
  // Type Grid
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    gap: 8,
  },
  typeOptionText: {
    fontSize: 13,
    fontWeight: '500',
  },
  // Specialty Grid
  specialtyGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  specialtyOption: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  specialtyOptionText: {
    fontSize: 13,
    fontWeight: '500',
  },
});
