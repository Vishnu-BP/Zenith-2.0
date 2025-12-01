/**
 * ZENITH - Documents Service
 * Supabase operations for documents
 * Simplified for single-user (no auth token needed)
 */

import * as FileSystem from 'expo-file-system/legacy';
import { supabase, SINGLE_USER_ID } from './supabase';
import { Document, DocumentCategory, DocumentFolder } from './database.types';

// =============================================================================
// DOCUMENTS
// =============================================================================

export const getDocuments = async (options?: {
  category?: DocumentCategory;
  folderId?: string;
  isFavorite?: boolean;
  isArchived?: boolean;
  search?: string;
  limit?: number;
  offset?: number;
}): Promise<Document[]> => {
  let query = supabase
    .from('documents')
    .select('*')
    .order('created_at', { ascending: false });

  if (options?.category) query = query.eq('category', options.category);
  if (options?.folderId) query = query.eq('folder_id', options.folderId);
  if (options?.isFavorite !== undefined) query = query.eq('is_favorite', options.isFavorite);
  if (options?.isArchived !== undefined) query = query.eq('is_archived', options.isArchived);
  if (options?.search) {
    query = query.or(`title.ilike.%${options.search}%,description.ilike.%${options.search}%`);
  }
  if (options?.limit) {
    const start = options.offset || 0;
    const end = start + options.limit - 1;
    query = query.range(start, end);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
};

export const getDocument = async (documentId: string): Promise<Document | null> => {
  const { data, error } = await supabase
    .from('documents')
    .select('*')
    .eq('id', documentId)
    .single();

  if (error) throw error;
  return data;
};

export const createDocument = async (
  document: Omit<Document, 'id' | 'user_id' | 'created_at' | 'updated_at' | 'folder'>
): Promise<Document> => {
  const { data, error } = await supabase
    .from('documents')
    .insert({ ...document, user_id: SINGLE_USER_ID })
    .select('*')
    .single();

  if (error) throw error;
  return data;
};

export const updateDocument = async (
  documentId: string,
  updates: Partial<Document>
): Promise<Document> => {
  const { data, error } = await supabase
    .from('documents')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', documentId)
    .select('*')
    .single();

  if (error) throw error;
  return data;
};

export const deleteDocument = async (documentId: string, fileUrl: string): Promise<void> => {
  // Delete file from storage if it exists
  if (fileUrl) {
    const filePath = fileUrl.split('/').pop();
    if (filePath) {
      await supabase.storage.from('documents').remove([filePath]);
    }
  }

  // Delete document record
  const { error } = await supabase.from('documents').delete().eq('id', documentId);
  if (error) throw error;
};

export const toggleFavorite = async (documentId: string, isFavorite: boolean): Promise<void> => {
  const { error } = await supabase
    .from('documents')
    .update({ is_favorite: isFavorite, updated_at: new Date().toISOString() })
    .eq('id', documentId);

  if (error) throw error;
};

export const archiveDocument = async (documentId: string, isArchived: boolean): Promise<void> => {
  const { error } = await supabase
    .from('documents')
    .update({ is_archived: isArchived, updated_at: new Date().toISOString() })
    .eq('id', documentId);

  if (error) throw error;
};

// =============================================================================
// FOLDERS
// =============================================================================

export const getFolders = async (parentFolderId?: string): Promise<DocumentFolder[]> => {
  let query = supabase
    .from('document_folders')
    .select('*')
    .order('name', { ascending: true });

  if (parentFolderId) {
    query = query.eq('parent_folder_id', parentFolderId);
  } else {
    query = query.is('parent_folder_id', null);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
};

export const createFolder = async (
  folder: Omit<DocumentFolder, 'id' | 'user_id' | 'created_at' | 'updated_at'>
): Promise<DocumentFolder> => {
  const { data, error } = await supabase
    .from('document_folders')
    .insert({ ...folder, user_id: SINGLE_USER_ID })
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const updateFolder = async (
  folderId: string,
  updates: Partial<DocumentFolder>
): Promise<DocumentFolder> => {
  const { data, error } = await supabase
    .from('document_folders')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', folderId)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const deleteFolder = async (folderId: string): Promise<void> => {
  const { error } = await supabase.from('document_folders').delete().eq('id', folderId);
  if (error) throw error;
};

// =============================================================================
// FILE UPLOAD
// =============================================================================

export const uploadFile = async (
  fileUri: string,
  fileName: string,
  mimeType: string
): Promise<{ url: string; path: string }> => {
  // Read file as base64
  const base64 = await FileSystem.readAsStringAsync(fileUri, {
    encoding: 'base64',
  });

  // Convert to ArrayBuffer
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }

  // Generate unique file name
  const timestamp = Date.now();
  const uniqueFileName = `${timestamp}_${fileName}`;

  // Upload to Supabase Storage
  const { data, error } = await supabase.storage
    .from('documents')
    .upload(uniqueFileName, bytes, {
      contentType: mimeType,
      upsert: false,
    });

  if (error) throw error;

  // Get public URL
  const {
    data: { publicUrl },
  } = supabase.storage.from('documents').getPublicUrl(data.path);

  return { url: publicUrl, path: data.path };
};

export const deleteFile = async (filePath: string): Promise<void> => {
  const { error } = await supabase.storage.from('documents').remove([filePath]);
  if (error) throw error;
};

// =============================================================================
// ANALYTICS
// =============================================================================

export const getDocumentStats = async (): Promise<{
  totalCount: number;
  byCategory: { category: DocumentCategory; count: number }[];
  totalSizeBytes: number;
  favoriteCount: number;
}> => {
  const documents = await getDocuments({ isArchived: false });

  const byCategory = documents.reduce((acc, doc) => {
    const existing = acc.find((c) => c.category === doc.category);
    if (existing) {
      existing.count++;
    } else {
      acc.push({ category: doc.category, count: 1 });
    }
    return acc;
  }, [] as { category: DocumentCategory; count: number }[]);

  const totalSizeBytes = documents.reduce((sum, doc) => sum + (doc.file_size_bytes || 0), 0);
  const favoriteCount = documents.filter((doc) => doc.is_favorite).length;

  return {
    totalCount: documents.length,
    byCategory: byCategory.sort((a, b) => b.count - a.count),
    totalSizeBytes,
    favoriteCount,
  };
};

export const searchDocuments = async (query: string): Promise<Document[]> => {
  return getDocuments({ search: query, isArchived: false });
};

export const getRecentDocuments = async (limit: number = 10): Promise<Document[]> => {
  return getDocuments({ isArchived: false, limit });
};

export const getFavoriteDocuments = async (): Promise<Document[]> => {
  return getDocuments({ isFavorite: true, isArchived: false });
};
