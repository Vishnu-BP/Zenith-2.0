/**
 * ZENITH - Mind Hooks
 * React hooks for mind-related features, including journal entries.
 */

import { useCallback, useEffect, useState } from 'react';

import { JournalEntry } from '@/lib/database.types';
import {
  createJournalEntry,
  deleteJournalEntry,
  getJournalEntries,
  toggleJournalFavorite,
  updateJournalEntry,
} from '@/lib/mind.service';

// =============================================================================
// JOURNAL ENTRIES HOOKS
// =============================================================================

export function useJournalEntries(options?: {
  startDate?: string;
  endDate?: string;
  limit?: number;
  isFavorite?: boolean;
}) {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getJournalEntries(options);
      setEntries(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load journal entries'));
    } finally {
      setIsLoading(false);
    }
  }, [options?.startDate, options?.endDate, options?.limit, options?.isFavorite]);

  const create = useCallback(
    async (entry: Omit<JournalEntry, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
      try {
        const created = await createJournalEntry(entry);
        setEntries((prev) => [created, ...prev]);
        return created;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to create journal entry'));
        return null;
      }
    },
    []
  );

  const update = useCallback(
    async (id: string, updates: Partial<JournalEntry>) => {
      try {
        const updated = await updateJournalEntry(id, updates);
        setEntries((prev) => prev.map((e) => (e.id === id ? updated : e)));
        return updated;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to update journal entry'));
        return null;
      }
    },
    []
  );

  const remove = useCallback(async (id: string) => {
    try {
      await deleteJournalEntry(id);
      setEntries((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to delete journal entry'));
    }
  }, []);

  const toggleFavorite = useCallback(async (id: string, isFavorite: boolean) => {
    try {
      const updated = await toggleJournalFavorite(id, isFavorite);
      setEntries((prev) => prev.map((e) => (e.id === id ? updated : e)));
      return updated;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to toggle favorite'));
      return null;
    }
  }, []);

  useEffect(() => {
    refresh();
  }, []);

  return { entries, isLoading, error, refresh, create, update, remove, toggleFavorite };
}
