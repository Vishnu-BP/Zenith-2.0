/**
 * ZENITH - Documents Hooks
 * React hooks for document data management
 * Simplified for single-user (no auth token needed)
 */

import { useCallback, useEffect, useState } from 'react';

import {
  Document,
  DocumentCategory,
  DocumentFolder,
} from '@/lib/database.types';
import {
  createDocument,
  createFolder,
  deleteDocument,
  deleteFolder,
  getDocument,
  getDocuments,
  getDocumentStats,
  getFavoriteDocuments,
  getFolders,
  getRecentDocuments,
  searchDocuments,
  toggleFavorite,
  updateDocument,
  updateFolder,
  uploadFile,
} from '@/lib/documents.service';

// Types
export interface DocumentStats {
  totalCount: number;
  byCategory: { category: DocumentCategory; count: number }[];
  totalSizeBytes: number;
  favoriteCount: number;
}

export interface UseDocumentsResult {
  documents: Document[];
  isLoading: boolean;
  error: Error | null;
  refresh: () => Promise<void>;
  loadMore: () => Promise<void>;
  hasMore: boolean;
}

export interface UseDocumentStatsResult {
  stats: DocumentStats;
  isLoading: boolean;
  error: Error | null;
  refresh: () => Promise<void>;
}

export interface UseDocumentSearchResult {
  results: Document[];
  isSearching: boolean;
  error: Error | null;
  search: (query: string, category?: DocumentCategory) => Promise<void>;
  clearResults: () => void;
}

export interface UseDocumentResult {
  document: Document | null;
  isLoading: boolean;
  error: Error | null;
  refresh: () => Promise<void>;
  toggleFavorite: () => Promise<void>;
  deleteDocument: () => Promise<boolean>;
}

export interface UseFoldersResult {
  folders: DocumentFolder[];
  isLoading: boolean;
  error: Error | null;
  refresh: () => Promise<void>;
  createFolder: (name: string, parentId?: string) => Promise<DocumentFolder | null>;
  updateFolder: (id: string, updates: Partial<DocumentFolder>) => Promise<void>;
  deleteFolder: (id: string) => Promise<void>;
}

export interface UseDocumentUploadResult {
  isUploading: boolean;
  progress: number;
  error: Error | null;
  upload: (
    fileUri: string,
    fileName: string,
    mimeType: string,
    documentData: Omit<Document, 'id' | 'user_id' | 'file_url' | 'created_at' | 'updated_at'>
  ) => Promise<Document | null>;
  reset: () => void;
}

/**
 * Hook to fetch and manage all documents
 */
export function useDocuments(
  category?: DocumentCategory,
  limit: number = 50
): UseDocumentsResult {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const docs = await getDocuments({ category, limit, offset: 0 });
      setDocuments(docs);
      setOffset(0);
      setHasMore(docs.length === limit);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load documents'));
    } finally {
      setIsLoading(false);
    }
  }, [category, limit]);

  const loadMore = useCallback(async () => {
    if (!hasMore || isLoading) return;

    try {
      const newOffset = offset + limit;
      const docs = await getDocuments({ category, limit, offset: newOffset });
      setDocuments((prev) => [...prev, ...docs]);
      setOffset(newOffset);
      setHasMore(docs.length === limit);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load more documents'));
    }
  }, [category, limit, offset, hasMore, isLoading]);

  useEffect(() => {
    refresh();
  }, []);

  return { documents, isLoading, error, refresh, loadMore, hasMore };
}

/**
 * Hook to fetch document statistics
 */
export function useDocumentStats(): UseDocumentStatsResult {
  const [stats, setStats] = useState<DocumentStats>({
    totalCount: 0,
    byCategory: [],
    totalSizeBytes: 0,
    favoriteCount: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const statsData = await getDocumentStats();
      setStats(statsData);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load document stats'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, []);

  return { stats, isLoading, error, refresh };
}

/**
 * Hook for searching documents
 */
export function useDocumentSearch(): UseDocumentSearchResult {
  const [results, setResults] = useState<Document[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const search = useCallback(
    async (query: string, category?: DocumentCategory) => {
      if (!query.trim()) {
        setResults([]);
        return;
      }

      try {
        setIsSearching(true);
        setError(null);
        let docs = await searchDocuments(query);
        if (category) {
          docs = docs.filter((doc) => doc.category === category);
        }
        setResults(docs);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Search failed'));
      } finally {
        setIsSearching(false);
      }
    },
    []
  );

  const clearResults = useCallback(() => {
    setResults([]);
    setError(null);
  }, []);

  return { results, isSearching, error, search, clearResults };
}

/**
 * Hook to fetch a single document by ID
 */
export function useDocument(documentId: string | undefined): UseDocumentResult {
  const [document, setDocument] = useState<Document | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    if (!documentId) {
      setDocument(null);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const doc = await getDocument(documentId);
      setDocument(doc);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load document'));
    } finally {
      setIsLoading(false);
    }
  }, [documentId]);

  const handleToggleFavorite = useCallback(async () => {
    if (!document) return;

    try {
      await toggleFavorite(document.id, !document.is_favorite);
      setDocument({ ...document, is_favorite: !document.is_favorite });
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to toggle favorite'));
    }
  }, [document]);

  const handleDeleteDocument = useCallback(async (): Promise<boolean> => {
    if (!document) return false;

    try {
      await deleteDocument(document.id, document.file_url);
      setDocument(null);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to delete document'));
      return false;
    }
  }, [document]);

  useEffect(() => {
    refresh();
  }, []);

  return {
    document,
    isLoading,
    error,
    refresh,
    toggleFavorite: handleToggleFavorite,
    deleteDocument: handleDeleteDocument,
  };
}

/**
 * Hook to fetch recent documents
 */
export function useRecentDocuments(limit: number = 5) {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const docs = await getRecentDocuments(limit);
      setDocuments(docs);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load recent documents'));
    } finally {
      setIsLoading(false);
    }
  }, [limit]);

  useEffect(() => {
    refresh();
  }, []);

  return { documents, isLoading, error, refresh };
}

/**
 * Hook to fetch favorite documents
 */
export function useFavoriteDocuments() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const docs = await getFavoriteDocuments();
      setDocuments(docs);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load favorite documents'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, []);

  return { documents, isLoading, error, refresh };
}

/**
 * Hook to manage document folders
 */
export function useFolders(): UseFoldersResult {
  const [folders, setFolders] = useState<DocumentFolder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const foldersData = await getFolders();
      setFolders(foldersData);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load folders'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleCreateFolder = useCallback(
    async (name: string, parentId?: string): Promise<DocumentFolder | null> => {
      try {
        const folder = await createFolder({
          name,
          parent_folder_id: parentId,
          color: '#3B82F6',
          icon: 'folder',
        });
        setFolders((prev) => [...prev, folder]);
        return folder;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to create folder'));
        return null;
      }
    },
    []
  );

  const handleUpdateFolder = useCallback(
    async (id: string, updates: Partial<DocumentFolder>) => {
      try {
        const updated = await updateFolder(id, updates);
        setFolders((prev) => prev.map((f) => (f.id === id ? updated : f)));
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to update folder'));
      }
    },
    []
  );

  const handleDeleteFolder = useCallback(async (id: string) => {
    try {
      await deleteFolder(id);
      setFolders((prev) => prev.filter((f) => f.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to delete folder'));
    }
  }, []);

  useEffect(() => {
    refresh();
  }, []);

  return {
    folders,
    isLoading,
    error,
    refresh,
    createFolder: handleCreateFolder,
    updateFolder: handleUpdateFolder,
    deleteFolder: handleDeleteFolder,
  };
}

/**
 * Hook for uploading documents
 */
export function useDocumentUpload(): UseDocumentUploadResult {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<Error | null>(null);

  const upload = useCallback(
    async (
      fileUri: string,
      fileName: string,
      mimeType: string,
      documentData: Omit<Document, 'id' | 'user_id' | 'file_url' | 'created_at' | 'updated_at'>
    ): Promise<Document | null> => {
      try {
        setIsUploading(true);
        setProgress(0);
        setError(null);

        // Upload file to storage
        setProgress(25);
        const { url } = await uploadFile(fileUri, fileName, mimeType);

        // Create document record
        setProgress(75);
        const document = await createDocument({
          ...documentData,
          file_url: url,
        });

        setProgress(100);
        return document;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Upload failed'));
        return null;
      } finally {
        setIsUploading(false);
      }
    },
    []
  );

  const reset = useCallback(() => {
    setIsUploading(false);
    setProgress(0);
    setError(null);
  }, []);

  return { isUploading, progress, error, upload, reset };
}

/**
 * Combined hook for document dashboard data
 */
export function useDocumentDashboard() {
  const [stats, setStats] = useState<DocumentStats>({
    totalCount: 0,
    byCategory: [],
    totalSizeBytes: 0,
    favoriteCount: 0,
  });
  const [recentDocuments, setRecentDocuments] = useState<Document[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const [statsData, recentData] = await Promise.all([
        getDocumentStats(),
        getRecentDocuments(5),
      ]);
      setStats(statsData);
      setRecentDocuments(recentData);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load dashboard data'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, []);

  return { stats, recentDocuments, isLoading, error, refresh };
}
