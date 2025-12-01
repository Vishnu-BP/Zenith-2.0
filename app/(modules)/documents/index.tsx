/**
 * ZENITH - Documents Module Dashboard
 * Store, organize, and search all documents
 */

import { LinearGradient } from 'expo-linear-gradient';
import { useFocusEffect, useRouter } from 'expo-router';
import {
  ArrowLeft,
  Briefcase,
  ChevronRight,
  FileText,
  Folder,
  FolderOpen,
  GraduationCap,
  Heart,
  Plane,
  Plus,
  Receipt,
  Scale,
  Search,
  Shield,
  Star,
  User,
} from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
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
import {
  getDocumentStats,
  getRecentDocuments,
} from '@/lib/documents.service';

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

export default function DocumentsDashboard() {
  const { colors, zenith } = useTheme();
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    totalCount: 0,
    byCategory: [] as { category: DocumentCategory; count: number }[],
    totalSizeBytes: 0,
    favoriteCount: 0,
  });
  const [recentDocuments, setRecentDocuments] = useState<Document[]>([]);

  const loadData = useCallback(async () => {
    try {
      const [statsData, recentData] = await Promise.all([
        getDocumentStats(),
        getRecentDocuments(5),
      ]);
      setStats(statsData);
      setRecentDocuments(recentData);
    } catch (error) {
      console.error('Error loading documents:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  // Get count for each category
  const getCategoryCount = (categoryId: DocumentCategory) => {
    const found = stats.byCategory.find((c) => c.category === categoryId);
    return found?.count || 0;
  };

  const CategoryCard = ({ id, label, icon, color }: {
    id: DocumentCategory;
    label: string;
    icon: string;
    color: string;
  }) => {
    const IconComponent = CategoryIcons[icon];
    const count = getCategoryCount(id);

    return (
      <TouchableOpacity
        style={[styles.categoryCard, { backgroundColor: colors.card, borderColor: colors.border }]}
        activeOpacity={0.7}
        onPress={() => router.push({
          pathname: '/(modules)/documents/search',
          params: { category: id },
        })}
      >
        <View style={[styles.categoryIcon, { backgroundColor: `${color}15` }]}>
          <IconComponent size={24} color={color} />
        </View>
        <Text style={[styles.categoryTitle, { color: colors.text }]}>{label}</Text>
        <Text style={[styles.categoryCount, { color: colors.textSecondary }]}>
          {count} doc{count !== 1 ? 's' : ''}
        </Text>
      </TouchableOpacity>
    );
  };

  const DocumentItem = ({ document }: { document: Document }) => {
    const categoryConfig = getDocumentCategoryConfig(document.category);
    const IconComponent = CategoryIcons[categoryConfig.icon];
    const formattedDate = new Date(document.created_at).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });

    return (
      <TouchableOpacity
        style={[styles.documentItem, { borderBottomColor: colors.border }]}
        activeOpacity={0.7}
        onPress={() => router.push({
          pathname: '/(modules)/documents/viewer',
          params: { id: document.id },
        })}
      >
        <View style={[styles.documentIcon, { backgroundColor: `${categoryConfig.color}15` }]}>
          <IconComponent size={20} color={categoryConfig.color} />
        </View>
        <View style={styles.documentInfo}>
          <View style={styles.documentTitleRow}>
            <Text style={[styles.documentTitle, { color: colors.text }]} numberOfLines={1}>
              {document.title}
            </Text>
            {document.is_favorite && <Star size={12} color="#F59E0B" fill="#F59E0B" />}
          </View>
          <Text style={[styles.documentMeta, { color: colors.textSecondary }]}>
            {categoryConfig.label} • {formattedDate}
          </Text>
        </View>
        <ChevronRight size={18} color={colors.textTertiary} />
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
        <View style={styles.headerTitleContainer}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Documents</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            {stats.totalCount} document{stats.totalCount !== 1 ? 's' : ''}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => router.push('/(modules)/documents/upload')}
          style={[styles.addButton, { backgroundColor: zenith.modules.documents.primary }]}
        >
          <Plus size={22} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
        }
      >
        {/* Stats Card */}
        <LinearGradient
          colors={zenith.modules.documents.gradient as [string, string]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.statsCard}
        >
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <FileText size={20} color="rgba(255,255,255,0.9)" />
              <Text style={styles.statValue}>{stats.totalCount}</Text>
              <Text style={styles.statLabel}>Documents</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Star size={20} color="rgba(255,255,255,0.9)" />
              <Text style={styles.statValue}>{stats.favoriteCount}</Text>
              <Text style={styles.statLabel}>Favorites</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Folder size={20} color="rgba(255,255,255,0.9)" />
              <Text style={styles.statValue}>
                {stats.totalSizeBytes > 0 ? formatFileSize(stats.totalSizeBytes) : '0 B'}
              </Text>
              <Text style={styles.statLabel}>Storage</Text>
            </View>
          </View>
        </LinearGradient>

        {/* Search Bar */}
        <TouchableOpacity
          style={[styles.searchBar, { backgroundColor: colors.card, borderColor: colors.border }]}
          activeOpacity={0.8}
          onPress={() => router.push('/(modules)/documents/search')}
        >
          <Search size={20} color={colors.textTertiary} />
          <Text style={[styles.searchPlaceholder, { color: colors.textTertiary }]}>
            Search documents...
          </Text>
        </TouchableOpacity>

        {/* Category Grid */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Categories</Text>
        <View style={styles.categoryGrid}>
          {DOCUMENT_CATEGORIES.map((category) => (
            <CategoryCard
              key={category.id}
              id={category.id}
              label={category.label}
              icon={category.icon}
              color={category.color}
            />
          ))}
        </View>

        {/* Recent Documents */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 0 }]}>
            Recent Documents
          </Text>
          {recentDocuments.length > 0 && (
            <TouchableOpacity onPress={() => router.push('/(modules)/documents/search')}>
              <Text style={[styles.seeAllText, { color: zenith.modules.documents.primary }]}>
                See All
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {isLoading ? (
          <View style={[styles.loadingCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <ActivityIndicator color={zenith.modules.documents.primary} />
            <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
              Loading documents...
            </Text>
          </View>
        ) : recentDocuments.length === 0 ? (
          <View style={[styles.emptyCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <FolderOpen size={40} color={colors.textTertiary} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              No documents yet
            </Text>
            <Text style={[styles.emptySubtext, { color: colors.textTertiary }]}>
              Upload your first document to get started
            </Text>
            <TouchableOpacity
              style={[styles.emptyButton, { backgroundColor: zenith.modules.documents.light }]}
              onPress={() => router.push('/(modules)/documents/upload')}
            >
              <Plus size={18} color={zenith.modules.documents.primary} />
              <Text style={[styles.emptyButtonText, { color: zenith.modules.documents.primary }]}>
                Upload Document
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={[styles.documentsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {recentDocuments.map((doc) => (
              <DocumentItem key={doc.id} document={doc} />
            ))}
          </View>
        )}

        {/* Tip Card */}
        <View style={[styles.tipCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <FileText size={24} color={zenith.modules.documents.primary} />
          <View style={styles.tipContent}>
            <Text style={[styles.tipTitle, { color: colors.text }]}>Document Tip</Text>
            <Text style={[styles.tipText, { color: colors.textSecondary }]}>
              Organize documents by category for easier access. Use favorites for quick retrieval.
            </Text>
          </View>
        </View>
      </ScrollView>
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
  headerSubtitle: { fontSize: 14 },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { padding: 20, paddingBottom: 40 },
  statsCard: {
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  statDivider: {
    width: 1,
    height: 50,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
    marginBottom: 24,
  },
  searchPlaceholder: {
    fontSize: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '600',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  categoryCard: {
    width: '31%',
    aspectRatio: 1,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  categoryIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryTitle: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
  categoryCount: {
    fontSize: 10,
  },
  loadingCard: {
    padding: 40,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  loadingText: {
    fontSize: 14,
  },
  emptyCard: {
    padding: 40,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 8,
  },
  emptySubtext: {
    fontSize: 14,
    textAlign: 'center',
  },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    gap: 6,
    marginTop: 12,
  },
  emptyButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
  documentsCard: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 16,
  },
  documentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    gap: 12,
  },
  documentIcon: {
    width: 42,
    height: 42,
    borderRadius: 10,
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
  tipCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
    alignItems: 'center',
  },
  tipContent: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
  },
  tipText: {
    fontSize: 13,
    lineHeight: 18,
  },
});
