/**
 * ZENITH - Important Dates Screen
 * Manage birthdays, anniversaries, and other important dates with notifications
 */

import DateTimePicker from '@react-native-community/datetimepicker';
import { useFocusEffect } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Cake,
  Calendar,
  CalendarDays,
  ChevronRight,
  Gift,
  Heart,
  PartyPopper,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react-native';
import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import { useImportantDates, useContacts } from '@/hooks/useRelationships';
import { ImportantDate, ImportantDateType, IMPORTANT_DATE_TYPES, Contact } from '@/lib/database.types';
import { scheduleImportantDateReminder, cancelNotification } from '@/lib/notifications.service';

// Date type configuration
const DATE_TYPE_CONFIG: Record<ImportantDateType, { icon: any; color: string; label: string }> = {
  birthday: { icon: Cake, color: '#EC4899', label: 'Birthday' },
  anniversary: { icon: Heart, color: '#EF4444', label: 'Anniversary' },
  holiday: { icon: PartyPopper, color: '#F59E0B', label: 'Holiday' },
  milestone: { icon: Star, color: '#8B5CF6', label: 'Milestone' },
  reminder: { icon: CalendarDays, color: '#3B82F6', label: 'Reminder' },
  other: { icon: Gift, color: '#6B7280', label: 'Other' },
};

interface DateSection {
  title: string;
  data: ImportantDate[];
}

export default function ImportantDatesScreen() {
  const { colors, zenith } = useTheme();
  const router = useRouter();

  // Hooks
  const { dates, isLoading, refresh, create: addDate, remove: removeDate } = useImportantDates();
  const { contacts } = useContacts();

  // Modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Form state
  const [title, setTitle] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedType, setSelectedType] = useState<ImportantDateType>('birthday');
  const [selectedContactId, setSelectedContactId] = useState<string | null>(null);
  const [isRecurring, setIsRecurring] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const moduleColor = zenith.modules.relationships?.primary || '#EC4899';

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  // Group dates by month
  const groupedDates = useMemo((): DateSection[] => {
    const today = new Date();
    const groups: Record<string, ImportantDate[]> = {};

    // Calculate next occurrence for recurring dates
    const datesWithNextOccurrence = dates.map((d) => {
      const eventDate = new Date(d.date);
      let nextOccurrence = new Date(d.date);

      if (d.is_recurring) {
        nextOccurrence = new Date(today.getFullYear(), eventDate.getMonth(), eventDate.getDate());
        if (nextOccurrence < today) {
          nextOccurrence.setFullYear(today.getFullYear() + 1);
        }
      }

      return { ...d, nextOccurrence };
    });

    // Sort by next occurrence
    datesWithNextOccurrence.sort((a, b) => a.nextOccurrence.getTime() - b.nextOccurrence.getTime());

    // Group by month
    datesWithNextOccurrence.forEach((d) => {
      const monthKey = d.nextOccurrence.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
      if (!groups[monthKey]) {
        groups[monthKey] = [];
      }
      groups[monthKey].push(d);
    });

    return Object.entries(groups).map(([title, data]) => ({ title, data }));
  }, [dates]);

  // Calculate days until date
  const getDaysUntil = (dateStr: string, isRecurring: boolean): number => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const eventDate = new Date(dateStr);
    let nextOccurrence = new Date(eventDate);

    if (isRecurring) {
      nextOccurrence = new Date(today.getFullYear(), eventDate.getMonth(), eventDate.getDate());
      if (nextOccurrence < today) {
        nextOccurrence.setFullYear(today.getFullYear() + 1);
      }
    }

    const diffTime = nextOccurrence.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  // Get contact name by ID
  const getContactName = (contactId?: string): string | undefined => {
    if (!contactId) return undefined;
    const contact = contacts.find((c) => c.id === contactId);
    return contact?.name;
  };

  // Reset form
  const resetForm = () => {
    setTitle('');
    setSelectedDate(new Date());
    setSelectedType('birthday');
    setSelectedContactId(null);
    setIsRecurring(true);
  };

  // Handle save
  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a title for this date.');
      return;
    }

    setIsSaving(true);
    try {
      const newDate = await addDate({
        title: title.trim(),
        date: selectedDate.toISOString().split('T')[0],
        type: selectedType,
        contact_id: selectedContactId || undefined,
        is_recurring: isRecurring,
        reminder_days_before: 1,
      });

      if (newDate) {
        // Schedule notification
        const contactName = getContactName(selectedContactId || undefined);
        await scheduleImportantDateReminder(newDate, contactName);

        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setShowAddModal(false);
        resetForm();
        refresh();
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to save date. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  // Handle delete
  const handleDelete = async (date: ImportantDate) => {
    Alert.alert(
      'Delete Date',
      `Are you sure you want to delete "${date.title}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await removeDate(date.id);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ]
    );
  };

  // Date picker handler
  const onDateChange = (event: any, date?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    if (date) {
      setSelectedDate(date);
    }
  };

  // Render date item
  const renderDateItem = (item: ImportantDate) => {
    const config = DATE_TYPE_CONFIG[item.type];
    const Icon = config.icon;
    const daysUntil = getDaysUntil(item.date, item.is_recurring);
    const contactName = getContactName(item.contact_id);

    const eventDate = new Date(item.date);
    const formattedDate = eventDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });

    let daysLabel = '';
    if (daysUntil === 0) {
      daysLabel = 'Today!';
    } else if (daysUntil === 1) {
      daysLabel = 'Tomorrow';
    } else {
      daysLabel = `${daysUntil} days`;
    }

    return (
      <View
        key={item.id}
        style={[styles.dateItem, { backgroundColor: colors.card, borderColor: colors.border }]}
      >
        <View style={[styles.dateIcon, { backgroundColor: `${config.color}15` }]}>
          <Icon size={22} color={config.color} />
        </View>
        <View style={styles.dateInfo}>
          <Text style={[styles.dateTitle, { color: colors.text }]}>{item.title}</Text>
          <View style={styles.dateMeta}>
            <Text style={[styles.dateMetaText, { color: colors.textSecondary }]}>
              {formattedDate}
            </Text>
            {item.is_recurring && (
              <View style={[styles.recurringBadge, { backgroundColor: `${config.color}15` }]}>
                <Text style={[styles.recurringText, { color: config.color }]}>Yearly</Text>
              </View>
            )}
            {contactName && (
              <Text style={[styles.contactName, { color: colors.textSecondary }]}>
                {contactName}
              </Text>
            )}
          </View>
        </View>
        <View style={styles.dateRight}>
          <Text
            style={[
              styles.daysUntil,
              {
                color: daysUntil <= 7 ? '#EF4444' : daysUntil <= 30 ? '#F59E0B' : colors.textSecondary,
              },
            ]}
          >
            {daysLabel}
          </Text>
          <TouchableOpacity
            onPress={() => handleDelete(item)}
            style={styles.deleteButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Trash2 size={16} color={colors.textTertiary} />
          </TouchableOpacity>
        </View>
      </View>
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
          <Text style={[styles.headerTitle, { color: colors.text }]}>Important Dates</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            {dates.length} dates tracked
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => setShowAddModal(true)}
          style={[styles.addButton, { backgroundColor: moduleColor }]}
        >
          <Plus size={22} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={moduleColor} />
        </View>
      ) : dates.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Calendar size={64} color={colors.textTertiary} />
          <Text style={[styles.emptyTitle, { color: colors.text }]}>No dates yet</Text>
          <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
            Add birthdays, anniversaries, and other important dates to get reminded
          </Text>
          <TouchableOpacity
            style={[styles.emptyButton, { backgroundColor: moduleColor }]}
            onPress={() => setShowAddModal(true)}
          >
            <Plus size={18} color="#FFFFFF" />
            <Text style={styles.emptyButtonText}>Add Date</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
        >
          {/* Upcoming reminder card */}
          {groupedDates.length > 0 && groupedDates[0].data.length > 0 && (
            <View style={[styles.upcomingCard, { backgroundColor: `${moduleColor}15`, borderColor: moduleColor }]}>
              <Calendar size={20} color={moduleColor} />
              <Text style={[styles.upcomingText, { color: colors.text }]}>
                Next: {groupedDates[0].data[0].title} in {getDaysUntil(groupedDates[0].data[0].date, groupedDates[0].data[0].is_recurring)} days
              </Text>
            </View>
          )}

          {/* Grouped dates */}
          {groupedDates.map((section) => (
            <View key={section.title} style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.textSecondary }]}>
                {section.title}
              </Text>
              {section.data.map(renderDateItem)}
            </View>
          ))}
        </ScrollView>
      )}

      {/* Add Date Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setShowAddModal(false)}
      >
        <SafeAreaView style={[styles.modalContainer, { backgroundColor: colors.background }]}>
          {/* Modal Header */}
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowAddModal(false)}>
              <X size={24} color={colors.text} />
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Add Important Date</Text>
            <View style={{ width: 24 }} />
          </View>

          <ScrollView contentContainerStyle={styles.modalContent}>
            {/* Title Input */}
            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.text }]}>Title *</Text>
              <TextInput
                style={[styles.textInput, { backgroundColor: colors.card, borderColor: colors.border, color: colors.text }]}
                value={title}
                onChangeText={setTitle}
                placeholder="e.g., Mom's Birthday"
                placeholderTextColor={colors.textTertiary}
              />
            </View>

            {/* Date Type */}
            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.text }]}>Type</Text>
              <View style={styles.typeGrid}>
                {IMPORTANT_DATE_TYPES.map((type) => {
                  const config = DATE_TYPE_CONFIG[type];
                  const Icon = config.icon;
                  const isSelected = selectedType === type;
                  return (
                    <TouchableOpacity
                      key={type}
                      style={[
                        styles.typeButton,
                        {
                          backgroundColor: isSelected ? config.color : colors.card,
                          borderColor: isSelected ? config.color : colors.border,
                        },
                      ]}
                      onPress={() => setSelectedType(type)}
                    >
                      <Icon size={18} color={isSelected ? '#FFFFFF' : config.color} />
                      <Text style={[styles.typeButtonText, { color: isSelected ? '#FFFFFF' : colors.text }]}>
                        {config.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* Date Picker */}
            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.text }]}>Date</Text>
              <TouchableOpacity
                style={[styles.datePickerButton, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={() => setShowDatePicker(true)}
              >
                <Calendar size={20} color={moduleColor} />
                <Text style={[styles.datePickerText, { color: colors.text }]}>
                  {selectedDate.toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </Text>
                <ChevronRight size={18} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            {(showDatePicker || Platform.OS === 'ios') && (
              <View style={styles.datePickerContainer}>
                <DateTimePicker
                  value={selectedDate}
                  mode="date"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={onDateChange}
                  style={styles.datePicker}
                />
                {Platform.OS === 'ios' && (
                  <TouchableOpacity
                    style={[styles.datePickerDone, { backgroundColor: moduleColor }]}
                    onPress={() => setShowDatePicker(false)}
                  >
                    <Text style={styles.datePickerDoneText}>Done</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}

            {/* Link to Contact (Optional) */}
            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.text }]}>Link to Contact (Optional)</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.contactsScroll}>
                <TouchableOpacity
                  style={[
                    styles.contactChip,
                    {
                      backgroundColor: !selectedContactId ? moduleColor : colors.card,
                      borderColor: !selectedContactId ? moduleColor : colors.border,
                    },
                  ]}
                  onPress={() => setSelectedContactId(null)}
                >
                  <Text style={[styles.contactChipText, { color: !selectedContactId ? '#FFFFFF' : colors.text }]}>
                    None
                  </Text>
                </TouchableOpacity>
                {contacts.slice(0, 10).map((contact) => (
                  <TouchableOpacity
                    key={contact.id}
                    style={[
                      styles.contactChip,
                      {
                        backgroundColor: selectedContactId === contact.id ? moduleColor : colors.card,
                        borderColor: selectedContactId === contact.id ? moduleColor : colors.border,
                      },
                    ]}
                    onPress={() => setSelectedContactId(contact.id)}
                  >
                    <Text
                      style={[
                        styles.contactChipText,
                        { color: selectedContactId === contact.id ? '#FFFFFF' : colors.text },
                      ]}
                      numberOfLines={1}
                    >
                      {contact.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Recurring Toggle */}
            <View style={[styles.toggleRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View>
                <Text style={[styles.toggleLabel, { color: colors.text }]}>Repeat Yearly</Text>
                <Text style={[styles.toggleHint, { color: colors.textSecondary }]}>
                  Get reminded every year
                </Text>
              </View>
              <Switch
                value={isRecurring}
                onValueChange={setIsRecurring}
                trackColor={{ false: colors.border, true: moduleColor }}
                thumbColor="#FFFFFF"
              />
            </View>

            {/* Notification Info */}
            <View style={[styles.infoCard, { backgroundColor: `${moduleColor}10`, borderColor: `${moduleColor}30` }]}>
              <Calendar size={18} color={moduleColor} />
              <Text style={[styles.infoText, { color: colors.textSecondary }]}>
                You&apos;ll receive a reminder notification 1 day before this date.
              </Text>
            </View>

            {/* Save Button */}
            <TouchableOpacity
              style={[styles.saveButton, { backgroundColor: moduleColor, opacity: isSaving ? 0.7 : 1 }]}
              onPress={handleSave}
              disabled={isSaving}
            >
              {isSaving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Plus size={20} color="#FFFFFF" />
                  <Text style={styles.saveButtonText}>Add Date</Text>
                </>
              )}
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
  headerTitle: { fontSize: 24, fontWeight: '700' },
  headerSubtitle: { fontSize: 13, marginTop: 2 },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { padding: 20, paddingBottom: 40 },

  // Upcoming Card
  upcomingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
    marginBottom: 20,
  },
  upcomingText: {
    fontSize: 14,
    fontWeight: '500',
    flex: 1,
  },

  // Section
  section: { marginBottom: 24 },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },

  // Date Item
  dateItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    gap: 12,
  },
  dateIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateInfo: { flex: 1 },
  dateTitle: { fontSize: 16, fontWeight: '600', marginBottom: 4 },
  dateMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  dateMetaText: { fontSize: 13 },
  recurringBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  recurringText: { fontSize: 11, fontWeight: '600' },
  contactName: { fontSize: 12 },
  dateRight: { alignItems: 'flex-end', gap: 8 },
  daysUntil: { fontSize: 13, fontWeight: '600' },
  deleteButton: { padding: 4 },

  // Empty State
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyTitle: { fontSize: 20, fontWeight: '700', marginTop: 16 },
  emptySubtitle: { fontSize: 14, textAlign: 'center', marginTop: 8, lineHeight: 20 },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 24,
    gap: 8,
  },
  emptyButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },

  // Modal
  modalContainer: { flex: 1 },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  modalTitle: { fontSize: 18, fontWeight: '700' },
  modalContent: { padding: 20, paddingBottom: 40 },

  // Input Group
  inputGroup: { marginBottom: 20 },
  inputLabel: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
  textInput: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    fontSize: 16,
  },

  // Type Grid
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  typeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    gap: 6,
  },
  typeButtonText: { fontSize: 13, fontWeight: '500' },

  // Date Picker
  datePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  datePickerText: { flex: 1, fontSize: 15 },
  datePickerContainer: { marginBottom: 10 },
  datePicker: { height: 150 },
  datePickerDone: {
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 10,
  },
  datePickerDoneText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },

  // Contacts
  contactsScroll: { flexGrow: 0 },
  contactChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
  },
  contactChipText: { fontSize: 13, fontWeight: '500' },

  // Toggle Row
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 20,
  },
  toggleLabel: { fontSize: 15, fontWeight: '600' },
  toggleHint: { fontSize: 12, marginTop: 2 },

  // Info Card
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
    marginBottom: 24,
  },
  infoText: { flex: 1, fontSize: 13, lineHeight: 18 },

  // Save Button
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 14,
    gap: 8,
  },
  saveButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
});
