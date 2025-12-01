/**
 * ZENITH - Document Upload Screen
 * Upload and categorize documents
 */

import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Briefcase,
  Camera,
  Check,
  File,
  FileText,
  Folder,
  GraduationCap,
  Heart,
  Image as ImageIcon,
  Plane,
  Receipt,
  Scale,
  Shield,
  Upload,
  User,
  X,
} from 'lucide-react-native';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import { DOCUMENT_CATEGORIES, DocumentCategory } from '@/lib/database.types';
import { createDocument, uploadFile } from '@/lib/documents.service';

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

interface SelectedFile {
  uri: string;
  name: string;
  type: string;
  size: number;
}

export default function DocumentUploadScreen() {
  const { colors, zenith } = useTheme();
  const router = useRouter();

  // Form state
  const [selectedFile, setSelectedFile] = useState<SelectedFile | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<DocumentCategory>('personal');
  const [isUploading, setIsUploading] = useState(false);

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets[0]) {
        const file = result.assets[0];
        setSelectedFile({
          uri: file.uri,
          name: file.name,
          type: file.mimeType || 'application/octet-stream',
          size: file.size || 0,
        });
        if (!title) {
          setTitle(file.name.replace(/\.[^/.]+$/, ''));
        }
      }
    } catch (error) {
      console.error('Error picking document:', error);
      Alert.alert('Error', 'Failed to pick document');
    }
  };

  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Please grant access to your photo library');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        const fileName = asset.uri.split('/').pop() || 'image.jpg';
        setSelectedFile({
          uri: asset.uri,
          name: fileName,
          type: asset.mimeType || 'image/jpeg',
          size: asset.fileSize || 0,
        });
        if (!title) {
          setTitle(fileName.replace(/\.[^/.]+$/, ''));
        }
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const takePhoto = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Please grant access to your camera');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: false,
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        const fileName = `photo_${Date.now()}.jpg`;
        setSelectedFile({
          uri: asset.uri,
          name: fileName,
          type: 'image/jpeg',
          size: asset.fileSize || 0,
        });
        if (!title) {
          setTitle('Photo ' + new Date().toLocaleDateString());
        }
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Error', 'Failed to take photo');
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      Alert.alert('Error', 'Please select a file to upload');
      return;
    }
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a title');
      return;
    }

    try {
      setIsUploading(true);

      // Upload file to storage
      const { url } = await uploadFile(selectedFile.uri, selectedFile.name, selectedFile.type);

      // Create document record
      await createDocument({
        title: title.trim(),
        description: description.trim() || undefined,
        category,
        file_url: url,
        file_name: selectedFile.name,
        file_type: selectedFile.type.split('/')[1] || 'unknown',
        file_size_bytes: selectedFile.size,
        mime_type: selectedFile.type,
        is_favorite: false,
        is_archived: false,
      });

      Alert.alert('Success', 'Document uploaded successfully', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error: any) {
      console.error('Error uploading document:', error);
      const errorMessage = error?.message || String(error);
      if (errorMessage.includes('Bucket not found')) {
        Alert.alert(
          'Storage Not Configured',
          'The document storage bucket has not been set up in Supabase. Please create a bucket named "documents" in your Supabase Storage settings.'
        );
      } else if (errorMessage.includes('row-level security') || errorMessage.includes('security policy')) {
        Alert.alert(
          'Permission Denied',
          'Storage permissions not configured. Please add RLS policies to the "documents" bucket in Supabase to allow authenticated uploads.'
        );
      } else {
        Alert.alert('Error', 'Failed to upload document. Please try again.');
      }
    } finally {
      setIsUploading(false);
    }
  };

  const isImage = selectedFile?.type.startsWith('image/');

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
        <Text style={[styles.headerTitle, { color: colors.text }]}>Upload Document</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* File Selection */}
        {!selectedFile ? (
          <View style={styles.uploadSection}>
            <LinearGradient
              colors={zenith.modules.documents.gradient as [string, string]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.uploadCard}
            >
              <Upload size={48} color="#FFFFFF" />
              <Text style={styles.uploadTitle}>Select a file to upload</Text>
              <Text style={styles.uploadSubtitle}>PDF, Images, or Documents</Text>
            </LinearGradient>

            <View style={styles.uploadOptions}>
              <TouchableOpacity
                style={[styles.uploadOption, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={pickDocument}
              >
                <View style={[styles.uploadOptionIcon, { backgroundColor: '#DBEAFE' }]}>
                  <File size={24} color="#3B82F6" />
                </View>
                <Text style={[styles.uploadOptionTitle, { color: colors.text }]}>Browse Files</Text>
                <Text style={[styles.uploadOptionSub, { color: colors.textSecondary }]}>PDF, DOC, etc.</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.uploadOption, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={pickImage}
              >
                <View style={[styles.uploadOptionIcon, { backgroundColor: '#D1FAE5' }]}>
                  <ImageIcon size={24} color="#10B981" />
                </View>
                <Text style={[styles.uploadOptionTitle, { color: colors.text }]}>Photo Library</Text>
                <Text style={[styles.uploadOptionSub, { color: colors.textSecondary }]}>Choose image</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.uploadOption, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={takePhoto}
              >
                <View style={[styles.uploadOptionIcon, { backgroundColor: '#FEE2E2' }]}>
                  <Camera size={24} color="#EF4444" />
                </View>
                <Text style={[styles.uploadOptionTitle, { color: colors.text }]}>Take Photo</Text>
                <Text style={[styles.uploadOptionSub, { color: colors.textSecondary }]}>Use camera</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <>
            {/* Selected File Preview */}
            <View style={[styles.previewCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {isImage ? (
                <Image source={{ uri: selectedFile.uri }} style={styles.previewImage} resizeMode="cover" />
              ) : (
                <View style={[styles.previewFile, { backgroundColor: `${zenith.modules.documents.primary}15` }]}>
                  <FileText size={48} color={zenith.modules.documents.primary} />
                </View>
              )}
              <View style={styles.previewInfo}>
                <Text style={[styles.previewName, { color: colors.text }]} numberOfLines={1}>
                  {selectedFile.name}
                </Text>
                <Text style={[styles.previewSize, { color: colors.textSecondary }]}>
                  {(selectedFile.size / 1024).toFixed(1)} KB
                </Text>
              </View>
              <TouchableOpacity
                style={[styles.removeButton, { backgroundColor: '#FEE2E2' }]}
                onPress={() => setSelectedFile(null)}
              >
                <X size={18} color="#EF4444" />
              </TouchableOpacity>
            </View>

            {/* Title Input */}
            <Text style={[styles.inputLabel, { color: colors.text }]}>Title *</Text>
            <TextInput
              style={[styles.textInput, { backgroundColor: colors.card, borderColor: colors.border, color: colors.text }]}
              placeholder="Enter document title"
              placeholderTextColor={colors.textTertiary}
              value={title}
              onChangeText={setTitle}
            />

            {/* Description Input */}
            <Text style={[styles.inputLabel, { color: colors.text }]}>Description</Text>
            <TextInput
              style={[styles.textArea, { backgroundColor: colors.card, borderColor: colors.border, color: colors.text }]}
              placeholder="Add a description (optional)"
              placeholderTextColor={colors.textTertiary}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />

            {/* Category Selection */}
            <Text style={[styles.inputLabel, { color: colors.text }]}>Category</Text>
            <View style={styles.categoryGrid}>
              {DOCUMENT_CATEGORIES.map((cat) => {
                const IconComponent = CategoryIcons[cat.icon];
                const isSelected = category === cat.id;
                return (
                  <TouchableOpacity
                    key={cat.id}
                    style={[
                      styles.categoryChip,
                      { borderColor: colors.border },
                      isSelected && { borderColor: cat.color, backgroundColor: `${cat.color}15` },
                    ]}
                    onPress={() => setCategory(cat.id)}
                  >
                    <IconComponent
                      size={18}
                      color={isSelected ? cat.color : colors.textSecondary}
                    />
                    <Text
                      style={[
                        styles.categoryChipText,
                        { color: isSelected ? cat.color : colors.text },
                      ]}
                    >
                      {cat.label}
                    </Text>
                    {isSelected && (
                      <View style={[styles.checkIcon, { backgroundColor: cat.color }]}>
                        <Check size={10} color="#FFFFFF" />
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Upload Button */}
            <TouchableOpacity
              style={[
                styles.uploadButton,
                { backgroundColor: zenith.modules.documents.primary },
                isUploading && { opacity: 0.7 },
              ]}
              onPress={handleUpload}
              disabled={isUploading}
            >
              {isUploading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Upload size={20} color="#FFFFFF" />
                  <Text style={styles.uploadButtonText}>Upload Document</Text>
                </>
              )}
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  uploadSection: {
    gap: 20,
  },
  uploadCard: {
    borderRadius: 20,
    padding: 40,
    alignItems: 'center',
    gap: 12,
  },
  uploadTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    marginTop: 8,
  },
  uploadSubtitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
  },
  uploadOptions: {
    flexDirection: 'row',
    gap: 12,
  },
  uploadOption: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    gap: 8,
  },
  uploadOptionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadOptionTitle: {
    fontSize: 13,
    fontWeight: '600',
  },
  uploadOptionSub: {
    fontSize: 11,
  },
  previewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    gap: 12,
    marginBottom: 24,
  },
  previewImage: {
    width: 60,
    height: 60,
    borderRadius: 10,
  },
  previewFile: {
    width: 60,
    height: 60,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewInfo: {
    flex: 1,
  },
  previewName: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
  },
  previewSize: {
    fontSize: 13,
  },
  removeButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputLabel: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    marginBottom: 20,
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    marginBottom: 20,
    minHeight: 80,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 24,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    gap: 6,
  },
  categoryChipText: {
    fontSize: 13,
    fontWeight: '500',
  },
  checkIcon: {
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 2,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  uploadButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
