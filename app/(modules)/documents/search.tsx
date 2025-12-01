/**
 * ZENITH - Document Search Screen
 * Search and filter documents
 */

import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ArrowLeft,
  Briefcase,
  FileText,
  Folder,
  GraduationCap,
  Heart,
  Plane,
  Receipt,
  Scale,
  Search,
  Shield,
  Star,
  User,
  X,
} from 'lucide-react-native';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import {
  Document,
  DOCUMENT_CATEGORIES,
  DocumentCategory,
  formatFileSize,
  getDocumentCategoryConfig,
} from '@/lib/database.types';
import { getDocuments, searchDocuments } from '@/lib/documents.service';

// Icon mapping
const CategoryIcons: Record<string, any> = {
  User,
  Briefcase,
  Receipt,
  Heart,
  GraduationCap,
  Scale,
  Plane,
  Shield,
  FileText,
  Folder,
};

export default function DocumentSearchScreen() {
  const { colors, zenith } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ category?: string }>();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Document[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<DocumentCategory | null>(
    (params.category as DocumentCategory) || null
  );

  // Load documents - all or filtered by search/category
  const loadDocuments = useCallback(async (searchQuery: string, category: DocumentCategory | null) => {
    try {
      setIsLoading(true);
      let docs: Document[];

      if (searchQuery.trim()) {
        // Search by query
        docs = await searchDocuments(searchQuery);
      } else {
        // Load all documents
        docs = await getDocuments({ isArchived: false });
      }

      // Filter by category if selected
      if (category) {
        docs = docs.filter((doc) => doc.category === category);
      }

      setResults(docs);
    } catch (error) {
      console.error('Error loading documents:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    loadDocuments('', selectedCategory);
  }, []);

  // Debounced search/filter
  useEffect(() => {
    const debounce = setTimeout(() => {
      loadDocuments(query, selectedCategory);
    }, 300);
    return () => clearTimeout(debounce);
  }, [query, selectedCategory, loadDocuments]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const DocumentItem = ({ item }: { item: Document }) => {
    const categoryConfig = getDocumentCategoryConfig(item.category);
    const IconComponent = CategoryIcons[categoryConfig.icon];

    return (
      <TouchableOpacity
        style={[styles.documentItem, { backgroundColor: colors.card, borderColor: colors.border }]}
        activeOpacity={0.7}
        onPress={() => router.push({
          pathname: '/(modules)/documents/viewer',
          params: { id: item.id },
        })}
      >
        <View style={[styles.documentIcon, { backgroundColor: `${categoryConfig.color}15` }]}>
          <IconComponent size={22} color={categoryConfig.color} />
        </View>
        <View style={styles.documentInfo}>
          <View style={styles.documentTitleRow}>
            <Text style={[styles.documentTitle, { color: colors.text }]} numberOfLines={1}>
              {item.title}
            </Text>
            {item.is_favorite && <Star size={14} color="#F59E0B" fill="#F59E0B" />}
          </View>
          <Text style={[styles.documentMeta, { color: colors.textSecondary }]}>
            {categoryConfig.label} • {formatDate(item.created_at)}
          </Text>
          {item.file_size_bytes && (
            <Text style={[styles.documentSize, { color: colors.textTertiary }]}>
              {formatFileSize(item.file_size_bytes)}
            </Text>
          )}
        </View>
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
        <View
          style={[styles.searchInputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}
        >
          <Search size={18} color={colors.textTertiary} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search documents..."
            placeholderTextColor={colors.textTertiary}
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <X size={18} color={colors.textTertiary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Category Filters */}
      <View style={styles.filtersContainer}>
        <FlatList
          horizontal
          data={[{ id: null, label: 'All' }, ...DOCUMENT_CATEGORIES]}
          keyExtractor={(item) => item.id || 'all'}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersList}
          renderItem={({ item }) => {
            const isSelected = item.id === selectedCategory;
            return (
              <TouchableOpacity
                style={[
                  styles.filterChip,
                  { borderColor: colors.border },
                  isSelected && {
                    backgroundColor: zenith.modules.documents.primary,
                    borderColor: zenith.modules.documents.primary,
                  },
                ]}
                onPress={() => setSelectedCategory(item.id as DocumentCategory | null)}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    { color: isSelected ? '#FFFFFF' : colors.text },
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      {/* Results */}
      {isLoading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator color={zenith.modules.documents.primary} />
        </View>
      ) : results.length === 0 ? (
        <View style={styles.centerContainer}>
          <FileText size={48} color={colors.textTertiary} />
          <Text style={[styles.emptyTitle, { color: colors.textSecondary }]}>
            {query.length > 0 ? 'No documents found' : 'No documents yet'}
          </Text>
          <Text style={[styles.emptySubtitle, { color: colors.textTertiary }]}>
            {query.length > 0 ? 'Try a different search term' : 'Upload your first document to get started'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => <DocumentItem item={item} />}
          ListHeaderComponent={
            <Text style={[styles.resultsCount, { color: colors.textSecondary }]}>
              {results.length} document{results.length !== 1 ? 's' : ''}
              {query.length > 0 ? ' found' : ''}
            </Text>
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
    paddingVertical: 12,
    gap: 12,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 12,
  },
  filtersContainer: {
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
  },
  filtersList: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginRight: 8,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
  },
  listContent: {
    padding: 20,
    paddingTop: 8,
  },
  resultsCount: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 12,
  },
  documentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
    marginBottom: 10,
  },
  documentIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  documentInfo: {
    flex: 1,
  },
  documentTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 2,
  },
  documentTitle: {
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
  },
  documentMeta: {
    fontSize: 13,
  },
  documentSize: {
    fontSize: 12,
    marginTop: 2,
  },
});
