/**
 * ZENITH - Document Viewer Screen
 * View and manage document details
 */

import * as Linking from 'expo-linking';
import * as Sharing from 'expo-sharing';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ArrowLeft,
  Briefcase,
  Calendar,
  Download,
  ExternalLink,
  FileText,
  Folder,
  GraduationCap,
  Heart,
  MoreVertical,
  Plane,
  Receipt,
  Scale,
  Share2,
  Shield,
  Star,
  Tag,
  Trash2,
  User,
} from 'lucide-react-native';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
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
  formatFileSize,
  getDocumentCategoryConfig,
} from '@/lib/database.types';
import {
  deleteDocument,
  getDocument,
  toggleFavorite,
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

export default function DocumentViewerScreen() {
  const { colors, zenith } = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [document, setDocument] = useState<Document | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadDocument = useCallback(async () => {
    if (!id) return;

    try {
      setIsLoading(true);
      const doc = await getDocument(id);
      setDocument(doc);
    } catch (error) {
      console.error('Error loading document:', error);
      Alert.alert('Error', 'Failed to load document');
      router.back();
    } finally {
      setIsLoading(false);
    }
  }, [id, router]);

  useEffect(() => {
    loadDocument();
  }, [loadDocument]);

  const handleToggleFavorite = async () => {
    if (!document) return;

    try {
      await toggleFavorite(document.id, !document.is_favorite);
      setDocument({ ...document, is_favorite: !document.is_favorite });
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const handleShare = async () => {
    if (!document) return;

    try {
      if (await Sharing.isAvailableAsync()) {
        // In a real app, you'd download the file first then share
        await Sharing.shareAsync(document.file_url, {
          dialogTitle: `Share ${document.title}`,
        });
      } else {
        // Fallback to opening URL
        await Linking.openURL(document.file_url);
      }
    } catch (error) {
      console.error('Error sharing:', error);
      Alert.alert('Error', 'Failed to share document');
    }
  };

  const handleOpenExternal = async () => {
    if (!document) return;

    try {
      await Linking.openURL(document.file_url);
    } catch (error) {
      console.error('Error opening document:', error);
      Alert.alert('Error', 'Failed to open document');
    }
  };

  const handleDelete = () => {
    if (!document) return;

    Alert.alert(
      'Delete Document',
      `Are you sure you want to delete "${document.title}"? This action cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsDeleting(true);
              await deleteDocument(document.id, document.file_url);
              router.back();
            } catch (error) {
              console.error('Error deleting document:', error);
              Alert.alert('Error', 'Failed to delete document');
            } finally {
              setIsDeleting(false);
            }
          },
        },
      ]
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  };

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={zenith.modules.documents.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (!document) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <Text style={[styles.errorText, { color: colors.textSecondary }]}>
            Document not found
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const categoryConfig = getDocumentCategoryConfig(document.category);
  const IconComponent = CategoryIcons[categoryConfig.icon];
  const isImage = document.mime_type?.startsWith('image/');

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
        <Text style={[styles.headerTitle, { color: colors.text }]} numberOfLines={1}>
          {document.title}
        </Text>
        <TouchableOpacity
          onPress={handleToggleFavorite}
          style={[styles.favoriteButton, { backgroundColor: colors.iconBg }]}
        >
          <Star
            size={22}
            color={document.is_favorite ? '#F59E0B' : colors.textSecondary}
            fill={document.is_favorite ? '#F59E0B' : 'transparent'}
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Preview */}
        <View style={[styles.previewCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {isImage ? (
            <Image
              source={{ uri: document.file_url }}
              style={styles.previewImage}
              resizeMode="contain"
            />
          ) : (
            <View style={[styles.previewPlaceholder, { backgroundColor: `${categoryConfig.color}15` }]}>
              <FileText size={80} color={categoryConfig.color} />
              <Text style={[styles.fileType, { color: categoryConfig.color }]}>
                {document.file_type.toUpperCase()}
              </Text>
            </View>
          )}
        </View>

        {/* Actions */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={handleOpenExternal}
          >
            <ExternalLink size={20} color={zenith.modules.documents.primary} />
            <Text style={[styles.actionButtonText, { color: colors.text }]}>Open</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={handleShare}
          >
            <Share2 size={20} color="#10B981" />
            <Text style={[styles.actionButtonText, { color: colors.text }]}>Share</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: '#FEE2E2', borderColor: '#FECACA' }]}
            onPress={handleDelete}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <ActivityIndicator size="small" color="#EF4444" />
            ) : (
              <Trash2 size={20} color="#EF4444" />
            )}
            <Text style={[styles.actionButtonText, { color: '#EF4444' }]}>Delete</Text>
          </TouchableOpacity>
        </View>

        {/* Details */}
        <View style={[styles.detailsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Details</Text>

          <View style={styles.detailRow}>
            <View style={[styles.detailIcon, { backgroundColor: `${categoryConfig.color}15` }]}>
              <IconComponent size={18} color={categoryConfig.color} />
            </View>
            <View style={styles.detailContent}>
              <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Category</Text>
              <Text style={[styles.detailValue, { color: colors.text }]}>{categoryConfig.label}</Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <View style={[styles.detailIcon, { backgroundColor: '#DBEAFE' }]}>
              <Calendar size={18} color="#3B82F6" />
            </View>
            <View style={styles.detailContent}>
              <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Added</Text>
              <Text style={[styles.detailValue, { color: colors.text }]}>
                {formatDate(document.created_at)}
              </Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <View style={[styles.detailIcon, { backgroundColor: '#D1FAE5' }]}>
              <FileText size={18} color="#10B981" />
            </View>
            <View style={styles.detailContent}>
              <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>File Info</Text>
              <Text style={[styles.detailValue, { color: colors.text }]}>
                {document.file_type.toUpperCase()} • {document.file_size_bytes ? formatFileSize(document.file_size_bytes) : 'Unknown size'}
              </Text>
            </View>
          </View>

          {document.description && (
            <View style={styles.descriptionSection}>
              <Text style={[styles.descriptionLabel, { color: colors.textSecondary }]}>
                Description
              </Text>
              <Text style={[styles.descriptionText, { color: colors.text }]}>
                {document.description}
              </Text>
            </View>
          )}

          {document.tags && document.tags.length > 0 && (
            <View style={styles.tagsSection}>
              <View style={styles.tagsHeader}>
                <Tag size={16} color={colors.textSecondary} />
                <Text style={[styles.tagsLabel, { color: colors.textSecondary }]}>Tags</Text>
              </View>
              <View style={styles.tagsContainer}>
                {document.tags.map((tag, index) => (
                  <View key={index} style={[styles.tag, { backgroundColor: colors.iconBg }]}>
                    <Text style={[styles.tagText, { color: colors.text }]}>{tag}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    fontSize: 16,
  },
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
  headerTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
  },
  favoriteButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  previewCard: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 20,
  },
  previewImage: {
    width: '100%',
    height: 250,
  },
  previewPlaceholder: {
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  fileType: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 1,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    gap: 8,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  detailsCard: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 16,
  },
  detailIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 12,
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 15,
    fontWeight: '600',
  },
  descriptionSection: {
    marginTop: 8,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  descriptionLabel: {
    fontSize: 12,
    marginBottom: 6,
  },
  descriptionText: {
    fontSize: 15,
    lineHeight: 22,
  },
  tagsSection: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  tagsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  tagsLabel: {
    fontSize: 12,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  tagText: {
    fontSize: 13,
    fontWeight: '500',
  },
});
