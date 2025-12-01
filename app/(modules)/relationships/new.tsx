/**
 * ZENITH - New Contact Screen
 */

import { useRouter } from 'expo-router';
import { ArrowLeft, Mail, Phone, Save, User } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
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
import { useContacts } from '@/hooks/useRelationships';
import { RELATIONSHIP_TYPES, RelationshipType } from '@/lib/database.types';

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

export default function NewContactScreen() {
  const { colors, zenith } = useTheme();
  const router = useRouter();
  const { create } = useContacts();

  const [saving, setSaving] = useState(false);
  const [name, setName] = useState('');
  const [nickname, setNickname] = useState('');
  const [relationshipType, setRelationshipType] = useState<RelationshipType>('friend');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [isFavorite, setIsFavorite] = useState(false);

  const moduleColor = zenith.modules.relationships?.primary || '#EC4899';

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Required', 'Please enter a contact name.');
      return;
    }

    setSaving(true);
    try {
      const result = await create({
        name: name.trim(),
        nickname: nickname.trim() || undefined,
        relationship_type: relationshipType,
        phone: phone.trim() || undefined,
        email: email.trim() || undefined,
        notes: notes.trim() || undefined,
        is_favorite: isFavorite,
        contact_frequency_days: 30,
      });

      if (result) {
        router.back();
      }
    } catch (err) {
      Alert.alert('Error', 'Failed to create contact.');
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
          <Text style={[styles.headerTitle, { color: colors.text }]}>New Contact</Text>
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
          {/* Name */}
          <Text style={[styles.label, { color: colors.text }]}>Name *</Text>
          <View style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <User size={18} color={colors.textSecondary} />
            <TextInput
              style={[styles.inputText, { color: colors.text }]}
              value={name}
              onChangeText={setName}
              placeholder="Full name"
              placeholderTextColor={colors.textSecondary}
            />
          </View>

          {/* Nickname */}
          <Text style={[styles.label, { color: colors.text }]}>Nickname</Text>
          <View style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <TextInput
              style={[styles.inputText, { color: colors.text }]}
              value={nickname}
              onChangeText={setNickname}
              placeholder="Optional nickname"
              placeholderTextColor={colors.textSecondary}
            />
          </View>

          {/* Relationship Type */}
          <Text style={[styles.label, { color: colors.text }]}>Relationship</Text>
          <View style={styles.typeGrid}>
            {RELATIONSHIP_TYPES.map((type) => {
              const config = RELATIONSHIP_CONFIG[type];
              return (
                <TouchableOpacity
                  key={type}
                  onPress={() => setRelationshipType(type)}
                  style={[
                    styles.typeOption,
                    {
                      backgroundColor: relationshipType === type ? `${config.color}15` : colors.card,
                      borderColor: relationshipType === type ? config.color : colors.border,
                    },
                  ]}
                >
                  <Text style={styles.typeEmoji}>{config.emoji}</Text>
                  <Text
                    style={[
                      styles.typeLabel,
                      { color: relationshipType === type ? config.color : colors.textSecondary },
                    ]}
                  >
                    {config.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Phone */}
          <Text style={[styles.label, { color: colors.text }]}>Phone</Text>
          <View style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Phone size={18} color={colors.textSecondary} />
            <TextInput
              style={[styles.inputText, { color: colors.text }]}
              value={phone}
              onChangeText={setPhone}
              placeholder="Phone number"
              placeholderTextColor={colors.textSecondary}
              keyboardType="phone-pad"
            />
          </View>

          {/* Email */}
          <Text style={[styles.label, { color: colors.text }]}>Email</Text>
          <View style={[styles.input, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Mail size={18} color={colors.textSecondary} />
            <TextInput
              style={[styles.inputText, { color: colors.text }]}
              value={email}
              onChangeText={setEmail}
              placeholder="Email address"
              placeholderTextColor={colors.textSecondary}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          {/* Favorite Toggle */}
          <View
            style={[
              styles.toggleRow,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View>
              <Text style={[styles.toggleLabel, { color: colors.text }]}>Mark as Favorite</Text>
              <Text style={[styles.toggleHint, { color: colors.textSecondary }]}>
                Favorites appear at the top
              </Text>
            </View>
            <Switch
              value={isFavorite}
              onValueChange={setIsFavorite}
              trackColor={{ false: colors.border, true: moduleColor }}
              thumbColor="#FFFFFF"
            />
          </View>

          {/* Notes */}
          <Text style={[styles.label, { color: colors.text }]}>Notes</Text>
          <View style={[styles.textArea, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <TextInput
              style={[styles.textAreaInput, { color: colors.text }]}
              value={notes}
              onChangeText={setNotes}
              placeholder="Add notes about this contact..."
              placeholderTextColor={colors.textSecondary}
              multiline
              numberOfLines={4}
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
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 16,
  },
  toggleLabel: { fontSize: 15, fontWeight: '600' },
  toggleHint: { fontSize: 12, marginTop: 2 },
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
