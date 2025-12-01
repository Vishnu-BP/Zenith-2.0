/**
 * ZENITH - Contact Detail Screen
 */

import { useFocusEffect } from '@react-navigation/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Edit3,
  Heart,
  Mail,
  MessageCircle,
  Phone,
  Plus,
  Trash2,
  Video,
} from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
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
import { useContact, useInteractions, useImportantDates } from '@/hooks/useRelationships';
import { InteractionType, INTERACTION_TYPES, RelationshipType, RELATIONSHIP_TYPES } from '@/lib/database.types';

const RELATIONSHIP_CONFIG: Record<RelationshipType, { color: string; emoji: string; label: string }> = {
  family: { color: '#EC4899', emoji: '👨‍👩‍👧‍👦', label: 'Family' },
  friend: { color: '#3B82F6', emoji: '🤝', label: 'Friend' },
  colleague: { color: '#8B5CF6', emoji: '💼', label: 'Colleague' },
  mentor: { color: '#F59E0B', emoji: '🎓', label: 'Mentor' },
  mentee: { color: '#10B981', emoji: '📚', label: 'Mentee' },
  romantic: { color: '#EF4444', emoji: '❤️', label: 'Romantic' },
  acquaintance: { color: '#6366F1', emoji: '👋', label: 'Acquaintance' },
  professional: { color: '#14B8A6', emoji: '🤵', label: 'Professional' },
  other: { color: '#6B7280', emoji: '👤', label: 'Other' },
};

const INTERACTION_CONFIG: Record<InteractionType, { color: string; icon: string; label: string }> = {
  call: { color: '#10B981', icon: 'phone', label: 'Call' },
  message: { color: '#3B82F6', icon: 'message', label: 'Message' },
  meeting: { color: '#8B5CF6', icon: 'users', label: 'Meeting' },
  video_call: { color: '#EC4899', icon: 'video', label: 'Video Call' },
  email: { color: '#F59E0B', icon: 'mail', label: 'Email' },
  social_media: { color: '#6366F1', icon: 'share', label: 'Social' },
  gift: { color: '#EF4444', icon: 'gift', label: 'Gift' },
  event: { color: '#14B8A6', icon: 'calendar', label: 'Event' },
  other: { color: '#6B7280', icon: 'more', label: 'Other' },
};

export default function ContactDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, zenith } = useTheme();
  const router = useRouter();

  const { contact, isLoading, refresh, update, remove } = useContact(id);
  const { interactions, refresh: refreshInteractions, create: createInteraction } = useInteractions({
    contactId: id,
    limit: 20,
  });
  const { dates, refresh: refreshDates } = useImportantDates({ contactId: id });

  const [showInteractionModal, setShowInteractionModal] = useState(false);
  const [selectedInteractionType, setSelectedInteractionType] = useState<InteractionType>('call');
  const [interactionSummary, setInteractionSummary] = useState('');
  const [savingInteraction, setSavingInteraction] = useState(false);

  // Edit modal state
  const [showEditModal, setShowEditModal] = useState(false);
  const [editName, setEditName] = useState('');
  const [editNickname, setEditNickname] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editRelationshipType, setEditRelationshipType] = useState<RelationshipType>('friend');
  const [editNotes, setEditNotes] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const moduleColor = zenith.modules.relationships?.primary || '#EC4899';

  useFocusEffect(
    useCallback(() => {
      refresh();
      refreshInteractions();
      refreshDates();
    }, [refresh, refreshInteractions, refreshDates])
  );

  const handleToggleFavorite = async () => {
    if (contact) {
      await update({ is_favorite: !contact.is_favorite });
    }
  };

  const handleAddInteraction = async () => {
    if (!contact) return;

    setSavingInteraction(true);
    try {
      await createInteraction({
        contact_id: contact.id,
        type: selectedInteractionType,
        date: new Date().toISOString().split('T')[0],
        summary: interactionSummary.trim() || undefined,
      });
      setShowInteractionModal(false);
      setInteractionSummary('');
      refreshInteractions();
      refresh(); // Refresh contact to update last_contact_date
    } catch (err) {
      Alert.alert('Error', 'Failed to log interaction.');
    } finally {
      setSavingInteraction(false);
    }
  };

  const handleOpenEditModal = () => {
    if (contact) {
      setEditName(contact.name);
      setEditNickname(contact.nickname || '');
      setEditPhone(contact.phone || '');
      setEditEmail(contact.email || '');
      setEditRelationshipType(contact.relationship_type);
      setEditNotes(contact.notes || '');
      setShowEditModal(true);
    }
  };

  const handleSaveEdit = async () => {
    if (!editName.trim()) {
      Alert.alert('Required', 'Please enter a name.');
      return;
    }

    setSavingEdit(true);
    try {
      await update({
        name: editName.trim(),
        nickname: editNickname.trim() || undefined,
        phone: editPhone.trim() || undefined,
        email: editEmail.trim() || undefined,
        relationship_type: editRelationshipType,
        notes: editNotes.trim() || undefined,
      });
      setShowEditModal(false);
    } catch (err) {
      Alert.alert('Error', 'Failed to update contact.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Contact',
      `Are you sure you want to delete ${contact?.name}? This will also delete all interactions.`,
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
              Alert.alert('Error', 'Failed to delete contact.');
            }
          },
        },
      ]
    );
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  // Enhanced time tracking with hours and days
  const getTimeSinceContact = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
    if (diffDays === 1) return '1 day ago';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} week${Math.floor(diffDays / 7) !== 1 ? 's' : ''} ago`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} month${Math.floor(diffDays / 30) !== 1 ? 's' : ''} ago`;
    return `${Math.floor(diffDays / 365)} year${Math.floor(diffDays / 365) !== 1 ? 's' : ''} ago`;
  };

  // Detailed time display for the timer card
  const getDetailedTimeSince = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const remainingHours = diffHours % 24;

    if (diffDays === 0) {
      return { days: 0, hours: diffHours, label: `${diffHours}h` };
    }
    return {
      days: diffDays,
      hours: remainingHours,
      label: `${diffDays}d ${remainingHours}h`,
    };
  };

  const getTimeAgo = (dateStr: string) => {
    return getTimeSinceContact(dateStr);
  };

  if (isLoading || !contact) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={moduleColor} />
        </View>
      </SafeAreaView>
    );
  }

  const config = RELATIONSHIP_CONFIG[contact.relationship_type];
  const initials = contact.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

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
          style={[styles.iconButton, { backgroundColor: colors.iconBg }]}
        >
          <Edit3 size={20} color={colors.text} />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleDelete}
          style={[styles.iconButton, { backgroundColor: '#FEE2E2' }]}
        >
          <Trash2 size={20} color="#EF4444" />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleToggleFavorite}
          style={[styles.iconButton, { backgroundColor: colors.iconBg }]}
        >
          <Heart
            size={20}
            color={contact.is_favorite ? '#EF4444' : colors.textSecondary}
            fill={contact.is_favorite ? '#EF4444' : 'transparent'}
          />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Profile Header */}
        <View style={styles.profileSection}>
          <View style={[styles.avatar, { backgroundColor: `${config.color}20` }]}>
            <Text style={[styles.avatarText, { color: config.color }]}>{initials}</Text>
          </View>
          <Text style={[styles.name, { color: colors.text }]}>{contact.name}</Text>
          {contact.nickname && (
            <Text style={[styles.nickname, { color: colors.textSecondary }]}>
              &quot;{contact.nickname}&quot;
            </Text>
          )}
          <View style={[styles.typeBadge, { backgroundColor: `${config.color}15` }]}>
            <Text style={styles.typeEmoji}>{config.emoji}</Text>
            <Text style={[styles.typeLabel, { color: config.color }]}>{config.label}</Text>
          </View>
        </View>

        {/* Time Since Last Contact Card */}
        {contact.last_contact_date ? (
          <View style={[styles.timerCard, { backgroundColor: moduleColor }]}>
            <Clock size={24} color="#FFFFFF" />
            <View style={styles.timerContent}>
              <Text style={styles.timerLabel}>Time since last contact</Text>
              <Text style={styles.timerValue}>{getDetailedTimeSince(contact.last_contact_date).label}</Text>
            </View>
            <View style={styles.timerDetails}>
              <View style={styles.timerDetailItem}>
                <Text style={styles.timerDetailValue}>{getDetailedTimeSince(contact.last_contact_date).days}</Text>
                <Text style={styles.timerDetailLabel}>days</Text>
              </View>
              <View style={styles.timerDetailItem}>
                <Text style={styles.timerDetailValue}>{getDetailedTimeSince(contact.last_contact_date).hours}</Text>
                <Text style={styles.timerDetailLabel}>hours</Text>
              </View>
            </View>
          </View>
        ) : (
          <View style={[styles.timerCard, { backgroundColor: colors.textSecondary }]}>
            <Clock size={24} color="#FFFFFF" />
            <View style={styles.timerContent}>
              <Text style={styles.timerLabel}>No contact logged yet</Text>
              <Text style={styles.timerValue}>Log your first interaction!</Text>
            </View>
          </View>
        )}

        {/* Contact Info */}
        <View style={[styles.infoCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {contact.phone && (
            <View style={styles.infoRow}>
              <View style={[styles.infoIcon, { backgroundColor: `${moduleColor}15` }]}>
                <Phone size={16} color={moduleColor} />
              </View>
              <Text style={[styles.infoText, { color: colors.text }]}>{contact.phone}</Text>
            </View>
          )}
          {contact.email && (
            <View style={styles.infoRow}>
              <View style={[styles.infoIcon, { backgroundColor: `${moduleColor}15` }]}>
                <Mail size={16} color={moduleColor} />
              </View>
              <Text style={[styles.infoText, { color: colors.text }]}>{contact.email}</Text>
            </View>
          )}
        </View>

        {/* Quick Actions */}
        <View style={styles.quickActions}>
          <TouchableOpacity
            onPress={() => setShowInteractionModal(true)}
            style={[styles.actionButton, { backgroundColor: moduleColor }]}
          >
            <Plus size={18} color="#FFFFFF" />
            <Text style={styles.actionButtonText}>Log Interaction</Text>
          </TouchableOpacity>
        </View>

        {/* Important Dates */}
        {dates.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Important Dates</Text>
            {dates.map((date) => (
              <View
                key={date.id}
                style={[styles.dateCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <View style={[styles.dateIcon, { backgroundColor: '#8B5CF615' }]}>
                  <Calendar size={16} color="#8B5CF6" />
                </View>
                <View style={styles.dateInfo}>
                  <Text style={[styles.dateLabel, { color: colors.text }]}>{date.title}</Text>
                  <Text style={[styles.dateValue, { color: colors.textSecondary }]}>
                    {formatDate(date.date)}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Interaction History */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Recent Interactions ({interactions.length})
          </Text>
          {interactions.length === 0 ? (
            <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <MessageCircle size={24} color={colors.textSecondary} />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                No interactions logged yet
              </Text>
            </View>
          ) : (
            interactions.map((interaction) => {
              const intConfig = INTERACTION_CONFIG[interaction.type];
              return (
                <View
                  key={interaction.id}
                  style={[
                    styles.interactionCard,
                    { backgroundColor: colors.card, borderColor: colors.border },
                  ]}
                >
                  <View style={[styles.interactionIcon, { backgroundColor: `${intConfig.color}15` }]}>
                    {interaction.type === 'call' && <Phone size={16} color={intConfig.color} />}
                    {interaction.type === 'message' && (
                      <MessageCircle size={16} color={intConfig.color} />
                    )}
                    {interaction.type === 'video_call' && <Video size={16} color={intConfig.color} />}
                    {interaction.type === 'email' && <Mail size={16} color={intConfig.color} />}
                    {!['call', 'message', 'video_call', 'email'].includes(interaction.type) && (
                      <MessageCircle size={16} color={intConfig.color} />
                    )}
                  </View>
                  <View style={styles.interactionContent}>
                    <Text style={[styles.interactionType, { color: colors.text }]}>
                      {intConfig.label}
                    </Text>
                    {interaction.summary && (
                      <Text
                        style={[styles.interactionSummary, { color: colors.textSecondary }]}
                        numberOfLines={2}
                      >
                        {interaction.summary}
                      </Text>
                    )}
                  </View>
                  <Text style={[styles.interactionDate, { color: colors.textSecondary }]}>
                    {getTimeAgo(interaction.date)}
                  </Text>
                </View>
              );
            })
          )}
        </View>

        {/* Notes */}
        {contact.notes && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Notes</Text>
            <View style={[styles.notesCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.notesText, { color: colors.text }]}>{contact.notes}</Text>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Add Interaction Modal */}
      <Modal visible={showInteractionModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Log Interaction</Text>

            <Text style={[styles.modalLabel, { color: colors.text }]}>Type</Text>
            <View style={styles.interactionTypeGrid}>
              {INTERACTION_TYPES.slice(0, 6).map((type) => {
                const typeConfig = INTERACTION_CONFIG[type];
                return (
                  <TouchableOpacity
                    key={type}
                    onPress={() => setSelectedInteractionType(type)}
                    style={[
                      styles.interactionTypeOption,
                      {
                        backgroundColor:
                          selectedInteractionType === type ? `${typeConfig.color}15` : colors.background,
                        borderColor:
                          selectedInteractionType === type ? typeConfig.color : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.interactionTypeLabel,
                        {
                          color:
                            selectedInteractionType === type ? typeConfig.color : colors.textSecondary,
                        },
                      ]}
                    >
                      {typeConfig.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={[styles.modalLabel, { color: colors.text }]}>Summary (optional)</Text>
            <TextInput
              style={[
                styles.modalInput,
                { backgroundColor: colors.background, color: colors.text, borderColor: colors.border },
              ]}
              value={interactionSummary}
              onChangeText={setInteractionSummary}
              placeholder="What did you discuss?"
              placeholderTextColor={colors.textSecondary}
              multiline
              numberOfLines={3}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                onPress={() => setShowInteractionModal(false)}
                style={[styles.modalButton, { backgroundColor: colors.background }]}
              >
                <Text style={[styles.modalButtonText, { color: colors.text }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleAddInteraction}
                disabled={savingInteraction}
                style={[styles.modalButton, { backgroundColor: moduleColor }]}
              >
                {savingInteraction ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={[styles.modalButtonText, { color: '#FFFFFF' }]}>Save</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Edit Contact Modal */}
      <Modal visible={showEditModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Edit Contact</Text>

            <ScrollView style={styles.editModalScroll} showsVerticalScrollIndicator={false}>
              <Text style={[styles.modalLabel, { color: colors.text }]}>Name *</Text>
              <TextInput
                style={[
                  styles.modalInput,
                  { backgroundColor: colors.background, color: colors.text, borderColor: colors.border, minHeight: 48 },
                ]}
                value={editName}
                onChangeText={setEditName}
                placeholder="Contact name"
                placeholderTextColor={colors.textSecondary}
              />

              <Text style={[styles.modalLabel, { color: colors.text }]}>Nickname</Text>
              <TextInput
                style={[
                  styles.modalInput,
                  { backgroundColor: colors.background, color: colors.text, borderColor: colors.border, minHeight: 48 },
                ]}
                value={editNickname}
                onChangeText={setEditNickname}
                placeholder="Optional nickname"
                placeholderTextColor={colors.textSecondary}
              />

              <Text style={[styles.modalLabel, { color: colors.text }]}>Relationship Type</Text>
              <View style={styles.editTypeGrid}>
                {RELATIONSHIP_TYPES.map((type) => {
                  const typeConfig = RELATIONSHIP_CONFIG[type];
                  return (
                    <TouchableOpacity
                      key={type}
                      onPress={() => setEditRelationshipType(type)}
                      style={[
                        styles.editTypeOption,
                        {
                          backgroundColor:
                            editRelationshipType === type ? `${typeConfig.color}15` : colors.background,
                          borderColor:
                            editRelationshipType === type ? typeConfig.color : colors.border,
                        },
                      ]}
                    >
                      <Text style={styles.editTypeEmoji}>{typeConfig.emoji}</Text>
                      <Text
                        style={[
                          styles.editTypeLabel,
                          { color: editRelationshipType === type ? typeConfig.color : colors.textSecondary },
                        ]}
                      >
                        {typeConfig.label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={[styles.modalLabel, { color: colors.text }]}>Phone</Text>
              <TextInput
                style={[
                  styles.modalInput,
                  { backgroundColor: colors.background, color: colors.text, borderColor: colors.border, minHeight: 48 },
                ]}
                value={editPhone}
                onChangeText={setEditPhone}
                placeholder="Phone number"
                placeholderTextColor={colors.textSecondary}
                keyboardType="phone-pad"
              />

              <Text style={[styles.modalLabel, { color: colors.text }]}>Email</Text>
              <TextInput
                style={[
                  styles.modalInput,
                  { backgroundColor: colors.background, color: colors.text, borderColor: colors.border, minHeight: 48 },
                ]}
                value={editEmail}
                onChangeText={setEditEmail}
                placeholder="Email address"
                placeholderTextColor={colors.textSecondary}
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <Text style={[styles.modalLabel, { color: colors.text }]}>Notes</Text>
              <TextInput
                style={[
                  styles.modalInput,
                  { backgroundColor: colors.background, color: colors.text, borderColor: colors.border },
                ]}
                value={editNotes}
                onChangeText={setEditNotes}
                placeholder="Notes about this contact"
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
                disabled={savingEdit}
                style={[styles.modalButton, { backgroundColor: moduleColor }]}
              >
                {savingEdit ? (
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
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { padding: 20, paddingBottom: 40 },
  profileSection: { alignItems: 'center', marginBottom: 24 },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarText: { fontSize: 28, fontWeight: '700' },
  name: { fontSize: 24, fontWeight: '700', textAlign: 'center' },
  nickname: { fontSize: 15, marginTop: 4, fontStyle: 'italic' },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginTop: 12,
    gap: 6,
  },
  typeEmoji: { fontSize: 16 },
  typeLabel: { fontSize: 14, fontWeight: '600' },
  infoCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  infoIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoText: { fontSize: 15 },
  quickActions: { marginBottom: 24 },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14,
    borderRadius: 12,
    gap: 8,
  },
  actionButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 17, fontWeight: '600', marginBottom: 12 },
  dateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
    gap: 12,
  },
  dateIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateInfo: { flex: 1 },
  dateLabel: { fontSize: 15, fontWeight: '500' },
  dateValue: { fontSize: 13, marginTop: 2 },
  emptyCard: {
    padding: 24,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    gap: 8,
  },
  emptyText: { fontSize: 14 },
  interactionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
    gap: 12,
  },
  interactionIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  interactionContent: { flex: 1 },
  interactionType: { fontSize: 15, fontWeight: '500' },
  interactionSummary: { fontSize: 13, marginTop: 2 },
  interactionDate: { fontSize: 12 },
  notesCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  notesText: { fontSize: 15, lineHeight: 22 },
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
  interactionTypeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20,
  },
  interactionTypeOption: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  interactionTypeLabel: { fontSize: 13, fontWeight: '500' },
  modalInput: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    fontSize: 15,
    minHeight: 80,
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
  // Timer Card Styles
  timerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
    gap: 12,
  },
  timerContent: {
    flex: 1,
  },
  timerLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 2,
  },
  timerValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  timerDetails: {
    flexDirection: 'row',
    gap: 16,
  },
  timerDetailItem: {
    alignItems: 'center',
  },
  timerDetailValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  timerDetailLabel: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.8)',
    textTransform: 'uppercase',
  },
  // Edit Modal Styles
  editModalScroll: {
    maxHeight: 500,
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
