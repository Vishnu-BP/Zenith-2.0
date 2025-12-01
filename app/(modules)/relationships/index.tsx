/**
 * ZENITH - Relationships Dashboard
 * Manage contacts, track interactions, and remember important dates
 */

import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Cake,
  Calendar,
  ChevronRight,
  Heart,
  Plus,
  Search,
  Star,
  Users,
} from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import { useContacts, useRelationshipsSummary } from '@/hooks/useRelationships';
import { Contact, RelationshipType } from '@/lib/database.types';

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

type FilterType = 'all' | 'favorites' | RelationshipType;

export default function RelationshipsScreen() {
  const { colors, zenith } = useTheme();
  const router = useRouter();
  const { contacts, isLoading, refresh, toggleFav } = useContacts();
  const { summary, refresh: refreshSummary } = useRelationshipsSummary();

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');

  useFocusEffect(
    useCallback(() => {
      refresh();
      refreshSummary();
    }, [refresh, refreshSummary])
  );

  const filteredContacts = contacts.filter((contact) => {
    const matchesSearch =
      contact.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      contact.nickname?.toLowerCase().includes(searchQuery.toLowerCase());

    if (activeFilter === 'all') return matchesSearch;
    if (activeFilter === 'favorites') return matchesSearch && contact.is_favorite;
    return matchesSearch && contact.relationship_type === activeFilter;
  });

  const moduleColor = zenith.modules.relationships?.primary || '#EC4899';

  const renderStatCard = (icon: React.ReactNode, label: string, value: number, color: string) => (
    <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <View style={[styles.statIconContainer, { backgroundColor: `${color}15` }]}>{icon}</View>
      <Text style={[styles.statValue, { color: colors.text }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{label}</Text>
    </View>
  );

  const renderContactCard = ({ item }: { item: Contact }) => {
    const config = RELATIONSHIP_CONFIG[item.relationship_type];
    const initials = item.name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();

    return (
      <TouchableOpacity
        onPress={() => router.push({ pathname: '/(modules)/relationships/[id]', params: { id: item.id } })}
        style={[styles.contactCard, { backgroundColor: colors.card, borderColor: colors.border }]}
        activeOpacity={0.7}
      >
        <View style={[styles.avatar, { backgroundColor: `${config.color}20` }]}>
          <Text style={[styles.avatarText, { color: config.color }]}>{initials}</Text>
        </View>
        <View style={styles.contactInfo}>
          <View style={styles.contactNameRow}>
            <Text style={[styles.contactName, { color: colors.text }]} numberOfLines={1}>
              {item.name}
            </Text>
            {item.is_favorite && <Star size={14} color="#F59E0B" fill="#F59E0B" />}
          </View>
          <View style={styles.contactMeta}>
            <View style={[styles.typeBadge, { backgroundColor: `${config.color}15` }]}>
              <Text style={[styles.typeLabel, { color: config.color }]}>{config.label}</Text>
            </View>
            {item.nickname && (
              <Text style={[styles.nickname, { color: colors.textSecondary }]}>
                &quot;{item.nickname}&quot;
              </Text>
            )}
          </View>
        </View>
        <TouchableOpacity
          onPress={() => toggleFav(item.id, !item.is_favorite)}
          style={styles.favoriteButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Heart
            size={20}
            color={item.is_favorite ? '#EF4444' : colors.textSecondary}
            fill={item.is_favorite ? '#EF4444' : 'transparent'}
          />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  const filterOptions: { key: FilterType; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'favorites', label: '⭐ Favorites' },
    { key: 'family', label: '👨‍👩‍👧‍👦 Family' },
    { key: 'friend', label: '🤝 Friends' },
    { key: 'colleague', label: '💼 Work' },
  ];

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
          <Text style={[styles.headerTitle, { color: colors.text }]}>Relationships</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            {contacts.length} contacts
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => router.push('/(modules)/relationships/new')}
          style={[styles.addButton, { backgroundColor: moduleColor }]}
        >
          <Plus size={22} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={moduleColor} />
        </View>
      ) : (
        <FlatList
          data={filteredContacts}
          keyExtractor={(item) => item.id}
          renderItem={renderContactCard}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <>
              {/* Stats Banner */}
              <LinearGradient
                colors={[moduleColor, `${moduleColor}CC`]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.statsBanner}
              >
                <View style={styles.statsRow}>
                  {renderStatCard(
                    <Users size={18} color={moduleColor} />,
                    'Total',
                    summary?.totalContacts || 0,
                    moduleColor
                  )}
                  {renderStatCard(
                    <Star size={18} color="#F59E0B" />,
                    'Favorites',
                    summary?.favoriteContacts || 0,
                    '#F59E0B'
                  )}
                  {renderStatCard(
                    <Calendar size={18} color="#8B5CF6" />,
                    'Upcoming',
                    summary?.upcomingDates?.length || 0,
                    '#8B5CF6'
                  )}
                </View>
              </LinearGradient>

              {/* Needs Attention */}
              {summary?.needsAttention && summary.needsAttention.length > 0 && (
                <View style={styles.section}>
                  <Text style={[styles.sectionTitle, { color: colors.text }]}>
                    💭 Haven&apos;t connected in a while
                  </Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {summary.needsAttention.slice(0, 5).map((contact) => {
                      const config = RELATIONSHIP_CONFIG[contact.relationship_type];
                      const initials = contact.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .substring(0, 2)
                        .toUpperCase();
                      return (
                        <TouchableOpacity
                          key={contact.id}
                          onPress={() => router.push({ pathname: '/(modules)/relationships/[id]', params: { id: contact.id } })}
                          style={[
                            styles.attentionCard,
                            { backgroundColor: colors.card, borderColor: colors.border },
                          ]}
                        >
                          <View style={[styles.smallAvatar, { backgroundColor: `${config.color}20` }]}>
                            <Text style={[styles.smallAvatarText, { color: config.color }]}>
                              {initials}
                            </Text>
                          </View>
                          <Text
                            style={[styles.attentionName, { color: colors.text }]}
                            numberOfLines={1}
                          >
                            {contact.name.split(' ')[0]}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                </View>
              )}

              {/* Important Dates Card */}
              <TouchableOpacity
                onPress={() => router.push('/(modules)/relationships/important-dates')}
                style={[styles.datesCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                activeOpacity={0.7}
              >
                <View style={[styles.datesIcon, { backgroundColor: '#EC489915' }]}>
                  <Cake size={24} color="#EC4899" />
                </View>
                <View style={styles.datesContent}>
                  <Text style={[styles.datesTitle, { color: colors.text }]}>Important Dates</Text>
                  <Text style={[styles.datesSubtitle, { color: colors.textSecondary }]}>
                    {summary?.upcomingDates?.length || 0} upcoming in next 30 days
                  </Text>
                </View>
                <ChevronRight size={20} color={colors.textSecondary} />
              </TouchableOpacity>

              {/* Search */}
              <View
                style={[styles.searchContainer, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <Search size={18} color={colors.textSecondary} />
                <TextInput
                  style={[styles.searchInput, { color: colors.text }]}
                  placeholder="Search contacts..."
                  placeholderTextColor={colors.textSecondary}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                />
              </View>

              {/* Filters */}
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.filterRow}
              >
                {filterOptions.map((filter) => (
                  <TouchableOpacity
                    key={filter.key}
                    onPress={() => setActiveFilter(filter.key)}
                    style={[
                      styles.filterChip,
                      {
                        backgroundColor: activeFilter === filter.key ? moduleColor : colors.card,
                        borderColor: activeFilter === filter.key ? moduleColor : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.filterLabel,
                        { color: activeFilter === filter.key ? '#FFFFFF' : colors.textSecondary },
                      ]}
                    >
                      {filter.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 16 }]}>
                Contacts
              </Text>
            </>
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Users size={48} color={colors.textSecondary} />
              <Text style={[styles.emptyTitle, { color: colors.text }]}>No contacts yet</Text>
              <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                Add your first contact to start tracking relationships
              </Text>
              <TouchableOpacity
                onPress={() => router.push('/(modules)/relationships/new')}
                style={[styles.emptyButton, { backgroundColor: moduleColor }]}
              >
                <Plus size={18} color="#FFFFFF" />
                <Text style={styles.emptyButtonText}>Add Contact</Text>
              </TouchableOpacity>
            </View>
          }
        />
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
  headerSubtitle: { fontSize: 13, marginTop: 2 },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  listContent: { padding: 20 },
  statsBanner: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statCard: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  statIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  statValue: { fontSize: 20, fontWeight: '700' },
  statLabel: { fontSize: 11, marginTop: 2 },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '600', marginBottom: 12 },
  attentionCard: {
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginRight: 10,
    width: 80,
  },
  smallAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  smallAvatarText: { fontSize: 14, fontWeight: '600' },
  attentionName: { fontSize: 12, fontWeight: '500' },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
    marginBottom: 12,
  },
  searchInput: { flex: 1, fontSize: 15 },
  filterRow: { paddingBottom: 8 },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
  },
  filterLabel: { fontSize: 13, fontWeight: '500' },
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 16, fontWeight: '700' },
  contactInfo: { flex: 1 },
  contactNameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  contactName: { fontSize: 16, fontWeight: '600' },
  contactMeta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  typeBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  typeLabel: { fontSize: 11, fontWeight: '600' },
  nickname: { fontSize: 12, fontStyle: 'italic' },
  favoriteButton: { padding: 4 },
  emptyState: { alignItems: 'center', paddingVertical: 60 },
  emptyTitle: { fontSize: 18, fontWeight: '600', marginTop: 16 },
  emptySubtitle: { fontSize: 14, marginTop: 6, textAlign: 'center' },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 20,
    gap: 6,
  },
  emptyButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  // Dates Card
  datesCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 16,
    gap: 12,
  },
  datesIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  datesContent: { flex: 1 },
  datesTitle: { fontSize: 16, fontWeight: '600', marginBottom: 2 },
  datesSubtitle: { fontSize: 13 },
});
