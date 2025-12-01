/**
 * ZENITH - Storage Usage Hook
 * Real-time Supabase storage monitoring
 * Simplified for single-user (no auth token needed)
 */

import { useCallback, useEffect, useState } from 'react';

import { getStorageUsage, StorageUsage } from '@/lib/storage.service';

export function useStorageUsage(storageLimitMB?: number) {
  const [usage, setUsage] = useState<StorageUsage | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getStorageUsage(storageLimitMB);
      setUsage(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load storage usage'));
    } finally {
      setIsLoading(false);
    }
  }, [storageLimitMB]);

  useEffect(() => {
    refresh();
  }, []);

  return { usage, isLoading, error, refresh };
}
