/**
 * ZENITH - Goals Hooks
 * React hooks for goal tracking and milestone management
 * Simplified for single-user (no auth token needed)
 */

import { useCallback, useEffect, useState } from 'react';

import { Goal, GoalNote, GoalStatus, Milestone } from '@/lib/database.types';
import {
  createGoal,
  createGoalNote,
  createMilestone,
  deleteGoal,
  deleteGoalNote,
  deleteMilestone,
  getGoalById,
  getGoalNotes,
  getGoals,
  getGoalsSummary,
  getMilestones,
  toggleMilestone,
  updateGoal,
  updateMilestone,
} from '@/lib/goals.service';

// =============================================================================
// GOALS HOOKS
// =============================================================================

export function useGoals(options?: { status?: GoalStatus; category?: string; limit?: number }) {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getGoals(options);
      setGoals(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load goals'));
    } finally {
      setIsLoading(false);
    }
  }, [options?.status, options?.category, options?.limit]);

  const create = useCallback(
    async (goal: Omit<Goal, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
      try {
        const created = await createGoal(goal);
        setGoals((prev) => [created, ...prev]);
        return created;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to create goal'));
        return null;
      }
    },
    []
  );

  const update = useCallback(
    async (id: string, updates: Partial<Goal>) => {
      try {
        const updated = await updateGoal(id, updates);
        setGoals((prev) => prev.map((g) => (g.id === id ? updated : g)));
        return updated;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to update goal'));
        return null;
      }
    },
    []
  );

  const remove = useCallback(async (id: string) => {
    try {
      await deleteGoal(id);
      setGoals((prev) => prev.filter((g) => g.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to delete goal'));
    }
  }, []);

  useEffect(() => {
    refresh();
  }, []);

  return { goals, isLoading, error, refresh, create, update, remove };
}

export function useGoal(id: string) {
  const [goal, setGoal] = useState<Goal | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getGoalById(id);
      setGoal(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load goal'));
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  const update = useCallback(
    async (updates: Partial<Goal>) => {
      try {
        const updated = await updateGoal(id, updates);
        setGoal(updated);
        return updated;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to update goal'));
        return null;
      }
    },
    [id]
  );

  const remove = useCallback(async () => {
    try {
      await deleteGoal(id);
      setGoal(null);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to delete goal'));
    }
  }, [id]);

  useEffect(() => {
    refresh();
  }, []);

  return { goal, isLoading, error, refresh, update, remove };
}

// =============================================================================
// MILESTONES HOOKS
// =============================================================================

export function useMilestones(goalId: string) {
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getMilestones(goalId);
      setMilestones(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load milestones'));
    } finally {
      setIsLoading(false);
    }
  }, [goalId]);

  const create = useCallback(
    async (milestone: Omit<Milestone, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
      try {
        const created = await createMilestone(milestone);
        setMilestones((prev) => [...prev, created].sort((a, b) => a.order_index - b.order_index));
        return created;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to create milestone'));
        return null;
      }
    },
    []
  );

  const update = useCallback(
    async (id: string, updates: Partial<Milestone>) => {
      try {
        const updated = await updateMilestone(id, updates);
        setMilestones((prev) => prev.map((m) => (m.id === id ? updated : m)));
        return updated;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to update milestone'));
        return null;
      }
    },
    []
  );

  const toggle = useCallback(
    async (id: string, isCompleted: boolean) => {
      try {
        const updated = await toggleMilestone(id, isCompleted);
        setMilestones((prev) => prev.map((m) => (m.id === id ? updated : m)));
        return updated;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to toggle milestone'));
        return null;
      }
    },
    []
  );

  const remove = useCallback(async (id: string) => {
    try {
      await deleteMilestone(id);
      setMilestones((prev) => prev.filter((m) => m.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to delete milestone'));
    }
  }, []);

  useEffect(() => {
    refresh();
  }, []);

  return { milestones, isLoading, error, refresh, create, update, toggle, remove };
}

// =============================================================================
// GOAL NOTES HOOKS
// =============================================================================

export function useGoalNotes(goalId: string) {
  const [notes, setNotes] = useState<GoalNote[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getGoalNotes(goalId);
      setNotes(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load notes'));
    } finally {
      setIsLoading(false);
    }
  }, [goalId]);

  const create = useCallback(
    async (content: string) => {
      try {
        const created = await createGoalNote({ goal_id: goalId, content });
        setNotes((prev) => [created, ...prev]);
        return created;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to create note'));
        return null;
      }
    },
    [goalId]
  );

  const remove = useCallback(async (id: string) => {
    try {
      await deleteGoalNote(id);
      setNotes((prev) => prev.filter((n) => n.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to delete note'));
    }
  }, []);

  useEffect(() => {
    refresh();
  }, []);

  return { notes, isLoading, error, refresh, create, remove };
}

// =============================================================================
// SUMMARY HOOK
// =============================================================================

export function useGoalsSummary() {
  const [summary, setSummary] = useState<{
    totalGoals: number;
    activeGoals: number;
    completedGoals: number;
    avgProgress: number;
    byCategory: Record<string, number>;
    byStatus: Record<string, number>;
    upcomingDeadlines: Goal[];
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getGoalsSummary();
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
