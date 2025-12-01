/**
 * ZENITH - Learning Hooks
 * React hooks for learning items, notes, and sessions
 * Simplified for single-user (no auth token needed)
 */

import { useCallback, useEffect, useState } from 'react';

import {
  LearningItem,
  LearningNote,
  LearningSession,
  LearningStatus,
  LearningType,
} from '@/lib/database.types';
import {
  createLearningItem,
  createLearningNote,
  createLearningSession,
  deleteLearningItem,
  deleteLearningNote,
  deleteLearningSession,
  getAllNotes,
  getLearningItemById,
  getLearningItems,
  getLearningNotes,
  getLearningSessions,
  getLearningSummary,
  updateLearningItem,
  updateLearningNote,
  updateProgress,
} from '@/lib/learning.service';

// =============================================================================
// LEARNING ITEMS HOOKS
// =============================================================================

export function useLearningItems(options?: {
  status?: LearningStatus;
  type?: LearningType;
  limit?: number;
}) {
  const [items, setItems] = useState<LearningItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getLearningItems(options);
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load learning items'));
    } finally {
      setIsLoading(false);
    }
  }, [options?.status, options?.type, options?.limit]);

  const create = useCallback(
    async (item: Omit<LearningItem, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
      try {
        const created = await createLearningItem(item);
        setItems((prev) => [created, ...prev]);
        return created;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to create item'));
        return null;
      }
    },
    []
  );

  const update = useCallback(
    async (id: string, updates: Partial<LearningItem>) => {
      try {
        const updated = await updateLearningItem(id, updates);
        setItems((prev) => prev.map((i) => (i.id === id ? updated : i)));
        return updated;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to update item'));
        return null;
      }
    },
    []
  );

  const updateItemProgress = useCallback(
    async (id: string, completedItems: number, totalItems: number) => {
      try {
        const updated = await updateProgress(id, completedItems, totalItems);
        setItems((prev) => prev.map((i) => (i.id === id ? updated : i)));
        return updated;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to update progress'));
        return null;
      }
    },
    []
  );

  const remove = useCallback(async (id: string) => {
    try {
      await deleteLearningItem(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to delete item'));
    }
  }, []);

  useEffect(() => {
    refresh();
  }, []);

  return { items, isLoading, error, refresh, create, update, updateItemProgress, remove };
}

export function useLearningItem(id: string) {
  const [item, setItem] = useState<LearningItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getLearningItemById(id);
      setItem(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load item'));
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  const update = useCallback(
    async (updates: Partial<LearningItem>) => {
      try {
        const updated = await updateLearningItem(id, updates);
        setItem(updated);
        return updated;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to update item'));
        return null;
      }
    },
    [id]
  );

  const remove = useCallback(async () => {
    try {
      await deleteLearningItem(id);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to delete item'));
      return false;
    }
  }, [id]);

  useEffect(() => {
    refresh();
  }, []);

  return { item, isLoading, error, refresh, update, remove };
}

// =============================================================================
// LEARNING NOTES HOOKS
// =============================================================================

export function useLearningNotes(learningItemId: string) {
  const [notes, setNotes] = useState<LearningNote[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getLearningNotes(learningItemId);
      setNotes(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load notes'));
    } finally {
      setIsLoading(false);
    }
  }, [learningItemId]);

  const create = useCallback(
    async (note: Omit<LearningNote, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
      try {
        const created = await createLearningNote(note);
        setNotes((prev) => [created, ...prev]);
        return created;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to create note'));
        return null;
      }
    },
    []
  );

  const update = useCallback(
    async (id: string, updates: Partial<LearningNote>) => {
      try {
        const updated = await updateLearningNote(id, updates);
        setNotes((prev) => prev.map((n) => (n.id === id ? updated : n)));
        return updated;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to update note'));
        return null;
      }
    },
    []
  );

  const remove = useCallback(async (id: string) => {
    try {
      await deleteLearningNote(id);
      setNotes((prev) => prev.filter((n) => n.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to delete note'));
    }
  }, []);

  useEffect(() => {
    refresh();
  }, []);

  return { notes, isLoading, error, refresh, create, update, remove };
}

export function useAllLearningNotes(options?: { highlightsOnly?: boolean; limit?: number }) {
  const [notes, setNotes] = useState<LearningNote[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getAllNotes(options);
      setNotes(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load notes'));
    } finally {
      setIsLoading(false);
    }
  }, [options?.highlightsOnly, options?.limit]);

  useEffect(() => {
    refresh();
  }, []);

  return { notes, isLoading, error, refresh };
}

// =============================================================================
// LEARNING SESSIONS HOOKS
// =============================================================================

export function useLearningSessions(options?: { learningItemId?: string; limit?: number }) {
  const [sessions, setSessions] = useState<LearningSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getLearningSessions(options);
      setSessions(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load sessions'));
    } finally {
      setIsLoading(false);
    }
  }, [options?.learningItemId, options?.limit]);

  const create = useCallback(
    async (session: Omit<LearningSession, 'id' | 'user_id' | 'created_at'>) => {
      try {
        const created = await createLearningSession(session);
        setSessions((prev) => [created, ...prev]);
        return created;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to create session'));
        return null;
      }
    },
    []
  );

  const remove = useCallback(async (id: string) => {
    try {
      await deleteLearningSession(id);
      setSessions((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to delete session'));
    }
  }, []);

  useEffect(() => {
    refresh();
  }, []);

  return { sessions, isLoading, error, refresh, create, remove };
}

// =============================================================================
// SUMMARY HOOK
// =============================================================================

export function useLearningSummary() {
  const [summary, setSummary] = useState<{
    totalItems: number;
    inProgress: number;
    completed: number;
    wantToStart: number;
    totalMinutesThisWeek: number;
    avgRating: number;
    byType: Record<string, number>;
    byStatus: Record<string, number>;
    currentlyLearning: LearningItem[];
    recentNotes: LearningNote[];
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getLearningSummary();
      setSummary(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load summary'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, []);

  return { summary, isLoading, error, refresh };
}
