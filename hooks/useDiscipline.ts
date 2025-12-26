/**
 * ZENITH - Discipline Hooks
 * React hooks for discipline tracking
 */

import { useCallback, useEffect, useState } from 'react';
import { DisciplineTask, DisciplineLog } from '@/lib/database.types';
import {
  getDisciplineTasks,
  createDisciplineTask,
  updateDisciplineTask,
  deleteDisciplineTask,
  seedInitialDisciplineTasks,
  getDisciplineLogForDate,
  upsertDisciplineLog,
  getWeeklyDisciplineStats,
} from '@/lib/discipline.service';

export function useDisciplineTasks() {
  const [tasks, setTasks] = useState<DisciplineTask[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getDisciplineTasks();
      if(data.length === 0) {
        const seededData = await seedInitialDisciplineTasks();
        setTasks(seededData);
      } else {
        setTasks(data);
      }
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load discipline tasks'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const addTask = useCallback(async (task: Omit<DisciplineTask, 'id' | 'user_id' | 'created_at' | 'updated_at' | 'is_archived'>) => {
    const newTask = await createDisciplineTask(task);
    setTasks((prev) => [...prev, newTask]);
    return newTask;
  }, []);

  const updateTask = useCallback(async (id: string, updates: Partial<DisciplineTask>) => {
    const updated = await updateDisciplineTask(id, updates);
    setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
    return updated;
  }, []);

  const removeTask = useCallback(async (id: string) => {
    await deleteDisciplineTask(id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);
  
  const reorderTasks = useCallback(async (reorderedTasks: DisciplineTask[]) => {
    setTasks(reorderedTasks);
    await Promise.all(reorderedTasks.map((task, index) =>
      updateDisciplineTask(task.id, { order_index: index })
    ));
  }, []);

  useEffect(() => {
    refresh();
  }, []);

  return { tasks, isLoading, error, refresh, addTask, updateTask, removeTask, reorderTasks };
}

export function useDisciplineLog(date: string) {
    const [logs, setLogs] = useState<DisciplineLog[]>([]);
    const [tasks, setTasks] = useState<DisciplineTask[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    const refresh = useCallback(async () => {
        try {
            setIsLoading(true);
            setError(null);
            const [logData, taskData] = await Promise.all([
                getDisciplineLogForDate(date),
                getDisciplineTasks()
            ]);
            setLogs(logData);
            setTasks(taskData);
        } catch (err) {
            setError(err instanceof Error ? err : new Error('Failed to load discipline log'));
        } finally {
            setIsLoading(false);
        }
    }, [date]);

    const toggleTask = useCallback(async (taskId: string, isCompleted: boolean) => {
        const log = {
            task_id: taskId,
            date,
            is_completed: !isCompleted,
        };
        const updatedLog = await upsertDisciplineLog(log);
        setLogs((prev) => {
            const existing = prev.find(l => l.task_id === taskId);
            if (existing) {
                return prev.map(l => l.task_id === taskId ? updatedLog : l);
            } else {
                return [...prev, updatedLog];
            }
        });
    }, [date]);

    const todayTasks = tasks.map(task => {
        const log = logs.find(l => l.task_id === task.id);
        return {
            ...task,
            is_completed: log ? log.is_completed : false,
        };
    });

    useEffect(() => {
        refresh();
    }, [date]);

    return { todayTasks, isLoading, error, refresh, toggleTask };
}


export function useDisciplineStats() {
    const [stats, setStats] = useState<{
        weeklyPercentage: number,
        completedCount: number,
        totalCount: number,
        byDay: { date: string, percentage: number }[]
    } | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    const refresh = useCallback(async () => {
        try {
            setIsLoading(true);
            setError(null);
            const data = await getWeeklyDisciplineStats(new Date());
            setStats(data);
        } catch (err) {
            setError(err instanceof Error ? err : new Error('Failed to load discipline stats'));
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        refresh();
    }, []);

    return { stats, isLoading, error, refresh };
}
