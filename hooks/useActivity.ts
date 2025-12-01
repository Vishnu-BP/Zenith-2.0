/**
 * ZENITH - Activity Hooks
 * React hooks for tasks, notes, and daily plans
 * Simplified for single-user (no auth token needed)
 */

import { useCallback, useEffect, useState } from 'react';

import { getTodayDate } from '@/lib/daily.service';

import {
  DailyPlan,
  Note,
  NoteCategory,
  Task,
  TaskCategory,
  TaskPriority,
  TaskStatus,
} from '@/lib/database.types';
import {
  archiveNote,
  createNote,
  createOrUpdateDailyPlan,
  createTask,
  deleteNote,
  deleteTask,
  getActivitySummary,
  getDailyPlan,
  getNote,
  getNotes,
  getNoteStats,
  getTask,
  getTasks,
  getTaskStats,
  getTodaysTasks,
  getUpcomingTasks,
  searchNotes,
  toggleNotePin,
  toggleTaskStatus,
  updateNote,
  updateTask,
} from '@/lib/activity.service';

// =============================================================================
// TASK HOOKS
// =============================================================================

export interface UseTasksResult {
  tasks: Task[];
  isLoading: boolean;
  error: Error | null;
  refresh: () => Promise<void>;
}

export function useTasks(options?: {
  status?: TaskStatus;
  category?: TaskCategory;
  priority?: TaskPriority;
  dueDate?: string;
}): UseTasksResult {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getTasks(options);
      setTasks(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load tasks'));
    } finally {
      setIsLoading(false);
    }
  }, [options?.status, options?.category, options?.priority, options?.dueDate]);

  useEffect(() => {
    refresh();
  }, []);

  return { tasks, isLoading, error, refresh };
}

export function useTodaysTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getTodaysTasks();
      setTasks(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load tasks'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, []);

  return { tasks, isLoading, error, refresh };
}

export function useUpcomingTasks(days: number = 7) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getUpcomingTasks(days);
      setTasks(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load tasks'));
    } finally {
      setIsLoading(false);
    }
  }, [days]);

  useEffect(() => {
    refresh();
  }, []);

  return { tasks, isLoading, error, refresh };
}

export function useTask(taskId: string | undefined) {
  const [task, setTask] = useState<Task | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    if (!taskId) {
      setTask(null);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const data = await getTask(taskId);
      setTask(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load task'));
    } finally {
      setIsLoading(false);
    }
  }, [taskId]);

  const toggleStatus = useCallback(async () => {
    if (!task) return;
    try {
      const updated = await toggleTaskStatus(task.id, task.status);
      setTask(updated);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to update task'));
    }
  }, [task]);

  const update = useCallback(
    async (updates: Partial<Task>) => {
      if (!task) return;
      try {
        const updated = await updateTask(task.id, updates);
        setTask(updated);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to update task'));
      }
    },
    [task]
  );

  const remove = useCallback(async (): Promise<boolean> => {
    if (!task) return false;
    try {
      await deleteTask(task.id);
      setTask(null);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to delete task'));
      return false;
    }
  }, [task]);

  useEffect(() => {
    refresh();
  }, [taskId]);

  return { task, isLoading, error, refresh, toggleStatus, update, remove };
}

export function useTaskStats() {
  const [stats, setStats] = useState({
    total: 0,
    completed: 0,
    pending: 0,
    overdue: 0,
    todayCount: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getTaskStats();
      setStats(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load stats'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, []);

  return { stats, isLoading, error, refresh };
}

export function useCreateTask() {
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const create = useCallback(
    async (task: Omit<Task, 'id' | 'user_id' | 'created_at' | 'updated_at'>): Promise<Task | null> => {
      try {
        setIsCreating(true);
        setError(null);
        return await createTask(task);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to create task'));
        return null;
      } finally {
        setIsCreating(false);
      }
    },
    []
  );

  return { create, isCreating, error };
}

// =============================================================================
// NOTE HOOKS
// =============================================================================

export function useNotes(options?: {
  category?: NoteCategory;
  isPinned?: boolean;
  isArchived?: boolean;
}) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getNotes(options);
      setNotes(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load notes'));
    } finally {
      setIsLoading(false);
    }
  }, [options?.category, options?.isPinned, options?.isArchived]);

  useEffect(() => {
    refresh();
  }, []);

  return { notes, isLoading, error, refresh };
}

export function useNote(noteId: string | undefined) {
  const [note, setNote] = useState<Note | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    if (!noteId) {
      setNote(null);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const data = await getNote(noteId);
      setNote(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load note'));
    } finally {
      setIsLoading(false);
    }
  }, [noteId]);

  const togglePin = useCallback(async () => {
    if (!note) return;
    try {
      const updated = await toggleNotePin(note.id, !note.is_pinned);
      setNote(updated);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to update note'));
    }
  }, [note]);

  const archive = useCallback(async () => {
    if (!note) return;
    try {
      const updated = await archiveNote(note.id, !note.is_archived);
      setNote(updated);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to archive note'));
    }
  }, [note]);

  const update = useCallback(
    async (updates: Partial<Note>) => {
      if (!note) return;
      try {
        const updated = await updateNote(note.id, updates);
        setNote(updated);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to update note'));
      }
    },
    [note]
  );

  const remove = useCallback(async (): Promise<boolean> => {
    if (!note) return false;
    try {
      await deleteNote(note.id);
      setNote(null);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to delete note'));
      return false;
    }
  }, [note]);

  useEffect(() => {
    refresh();
  }, [noteId]);

  return { note, isLoading, error, refresh, togglePin, archive, update, remove };
}

export function useNoteSearch() {
  const [results, setResults] = useState<Note[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const search = useCallback(async (query: string) => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    try {
      setIsSearching(true);
      setError(null);
      const data = await searchNotes(query);
      setResults(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Search failed'));
    } finally {
      setIsSearching(false);
    }
  }, []);

  const clearResults = useCallback(() => {
    setResults([]);
    setError(null);
  }, []);

  return { results, isSearching, error, search, clearResults };
}

export function useNoteStats() {
  const [stats, setStats] = useState({
    total: 0,
    pinned: 0,
    archived: 0,
    byCategory: [] as { category: NoteCategory; count: number }[],
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getNoteStats();
      setStats(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load stats'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, []);

  return { stats, isLoading, error, refresh };
}

export function useCreateNote() {
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const create = useCallback(
    async (note: Omit<Note, 'id' | 'user_id' | 'created_at' | 'updated_at'>): Promise<Note | null> => {
      try {
        setIsCreating(true);
        setError(null);
        return await createNote(note);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to create note'));
        return null;
      } finally {
        setIsCreating(false);
      }
    },
    []
  );

  return { create, isCreating, error };
}

// =============================================================================
// DAILY PLAN HOOKS
// =============================================================================

export function useDailyPlan(date?: string) {
  const targetDate = date || getTodayDate();
  const [plan, setPlan] = useState<DailyPlan | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getDailyPlan(targetDate);
      setPlan(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load daily plan'));
    } finally {
      setIsLoading(false);
    }
  }, [targetDate]);

  const save = useCallback(
    async (planData: Omit<DailyPlan, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
      try {
        const saved = await createOrUpdateDailyPlan(planData);
        setPlan(saved);
        return saved;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to save daily plan'));
        return null;
      }
    },
    []
  );

  useEffect(() => {
    refresh();
  }, [targetDate]);

  return { plan, isLoading, error, refresh, save };
}

// =============================================================================
// ACTIVITY SUMMARY HOOK
// =============================================================================

export function useActivitySummary() {
  const [summary, setSummary] = useState<{
    taskStats: {
      total: number;
      completed: number;
      pending: number;
      overdue: number;
      todayCount: number;
    };
    noteStats: {
      total: number;
      pinned: number;
    };
    todaysTasks: Task[];
    recentNotes: Note[];
    todaysPlan: DailyPlan | null;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      // Use getTodayDate() for timezone-aware date calculation
      const today = getTodayDate();
      const data = await getActivitySummary(today);
      setSummary(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load activity summary'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, []);

  return { summary, isLoading, error, refresh };
}
