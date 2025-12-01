/**
 * ZENITH - Physical Health V2 Hooks
 * React hooks for weight, sleep, water, exercises, yoga, and activities
 */

import { useState, useEffect, useCallback } from 'react';
import {
  WeightLog,
  SleepLog,
  WaterIntakeLog,
  Exercise,
  YogaAsana,
  FitnessActivity,
  HealthDailyNote,
  WeeklyHealthAssessment,
  FitnessActivityType,
  ExerciseCategory,
  YogaCategory,
  DifficultyLevel,
} from '@/lib/database.types';
import * as PhysicalHealthService from '@/lib/physical-health.service';

// =============================================================================
// WEIGHT TRACKING HOOK
// =============================================================================

export function useWeightTracking() {
  const [logs, setLogs] = useState<WeightLog[]>([]);
  const [analysis, setAnalysis] = useState<{
    current: number | null;
    previous: number | null;
    change: number | null;
    trend: 'up' | 'down' | 'stable' | null;
  } | null>(null);
  const [canLog, setCanLog] = useState(true);
  const [nextLogDate, setNextLogDate] = useState<Date | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await PhysicalHealthService.getWeightAnalysis();
      setLogs(result.logs);
      setAnalysis({
        current: result.current,
        previous: result.previous,
        change: result.change,
        trend: result.trend,
      });

      const { canLog: canLogNow, nextDate } = PhysicalHealthService.canLogWeight(
        result.logs[0]?.date || null
      );
      setCanLog(canLogNow);
      setNextLogDate(nextDate);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch weight data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const logWeight = useCallback(async (
    weightKg: number,
    notes?: string,
    bodyFatPercentage?: number,
    muscleMassKg?: number
  ) => {
    try {
      setError(null);
      const today = new Date().toISOString().split('T')[0];
      await PhysicalHealthService.createWeightLog({
        date: today,
        weight_kg: weightKg,
        notes,
        body_fat_percentage: bodyFatPercentage,
        muscle_mass_kg: muscleMassKg,
      });
      await fetchData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to log weight');
      throw err;
    }
  }, [fetchData]);

  const deleteLog = useCallback(async (id: string) => {
    try {
      setError(null);
      await PhysicalHealthService.deleteWeightLog(id);
      await fetchData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete weight log');
      throw err;
    }
  }, [fetchData]);

  return {
    logs,
    analysis,
    canLog,
    nextLogDate,
    loading,
    error,
    logWeight,
    deleteLog,
    refresh: fetchData,
  };
}

// =============================================================================
// SLEEP TRACKING HOOK
// =============================================================================

export function useSleepTracking(days: number = 7) {
  const [logs, setLogs] = useState<SleepLog[]>([]);
  const [todayLog, setTodayLog] = useState<SleepLog | null>(null);
  const [analysis, setAnalysis] = useState<{
    avgHours: number;
    avgQuality: number;
    bestDay: SleepLog | null;
    worstDay: SleepLog | null;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [sleepAnalysis, today] = await Promise.all([
        PhysicalHealthService.getSleepAnalysis(days),
        PhysicalHealthService.getSleepLogByDate(new Date().toISOString().split('T')[0]),
      ]);
      setLogs(sleepAnalysis.logs);
      setAnalysis({
        avgHours: sleepAnalysis.avgHours,
        avgQuality: sleepAnalysis.avgQuality,
        bestDay: sleepAnalysis.bestDay,
        worstDay: sleepAnalysis.worstDay,
      });
      setTodayLog(today);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch sleep data');
    } finally {
      setLoading(false);
    }
  }, [days]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const logSleep = useCallback(async (
    sleepHours: number,
    quality: number,
    options?: {
      bedTime?: string;
      wakeTime?: string;
      notes?: string;
      factors?: string[];
    }
  ) => {
    try {
      setError(null);
      const today = new Date().toISOString().split('T')[0];
      await PhysicalHealthService.createOrUpdateSleepLog({
        date: today,
        sleep_hours: sleepHours,
        quality,
        bed_time: options?.bedTime,
        wake_time: options?.wakeTime,
        notes: options?.notes,
        factors: options?.factors,
      });
      await fetchData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to log sleep');
      throw err;
    }
  }, [fetchData]);

  const deleteSleepLog = useCallback(async (id: string) => {
    try {
      setError(null);
      await PhysicalHealthService.deleteSleepLog(id);
      await fetchData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete sleep log');
      throw err;
    }
  }, [fetchData]);

  return {
    logs,
    todayLog,
    analysis,
    loading,
    error,
    logSleep,
    deleteSleepLog,
    refresh: fetchData,
  };
}

// =============================================================================
// WATER INTAKE HOOK
// =============================================================================

export function useWaterIntake() {
  const [todayLog, setTodayLog] = useState<WaterIntakeLog | null>(null);
  const [weeklyLogs, setWeeklyLogs] = useState<WaterIntakeLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [today, weekly] = await Promise.all([
        PhysicalHealthService.getOrCreateTodayWaterLog(),
        PhysicalHealthService.getWaterIntakeLogs(7),
      ]);
      setTodayLog(today);
      setWeeklyLogs(weekly);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch water intake data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const toggleInterval = useCallback(async (intervalIndex: number) => {
    if (!todayLog) return;

    try {
      setError(null);
      const newCompleted = !todayLog.intervals[intervalIndex].completed;
      const updated = await PhysicalHealthService.updateWaterInterval(
        todayLog.id,
        intervalIndex,
        newCompleted
      );
      setTodayLog(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update water intake');
      throw err;
    }
  }, [todayLog]);

  const setDailyTarget = useCallback(async (targetLiters: number) => {
    try {
      setError(null);
      const today = new Date().toISOString().split('T')[0];
      const newLog = await PhysicalHealthService.createWaterIntakeLog(targetLiters, today);
      setTodayLog(newLog);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to set daily target');
      throw err;
    }
  }, []);

  const progress = todayLog
    ? (todayLog.total_consumed / todayLog.target_liters) * 100
    : 0;

  const completedIntervals = todayLog
    ? todayLog.intervals.filter((i) => i.completed).length
    : 0;

  return {
    todayLog,
    weeklyLogs,
    progress,
    completedIntervals,
    loading,
    error,
    toggleInterval,
    setDailyTarget,
    refresh: fetchData,
  };
}

// =============================================================================
// EXERCISE LIBRARY HOOK
// =============================================================================

export function useExerciseLibrary(options?: {
  category?: ExerciseCategory;
  difficulty?: DifficultyLevel;
}) {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [groupedByCategory, setGroupedByCategory] = useState<{
    category: ExerciseCategory;
    exercises: Exercise[];
  }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [allExercises, grouped] = await Promise.all([
        PhysicalHealthService.getExercises(options),
        PhysicalHealthService.getExercisesByCategory(),
      ]);
      setExercises(allExercises);
      setGroupedByCategory(grouped);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch exercises');
    } finally {
      setLoading(false);
    }
  }, [options?.category, options?.difficulty]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const searchExercises = useCallback(async (query: string) => {
    try {
      setError(null);
      const results = await PhysicalHealthService.getExercises({ search: query });
      return results;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to search exercises');
      return [];
    }
  }, []);

  const getExercise = useCallback(async (id: string) => {
    try {
      setError(null);
      return await PhysicalHealthService.getExercise(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch exercise');
      return null;
    }
  }, []);

  return {
    exercises,
    groupedByCategory,
    loading,
    error,
    searchExercises,
    getExercise,
    refresh: fetchData,
  };
}

// =============================================================================
// YOGA LIBRARY HOOK
// =============================================================================

export function useYogaLibrary(options?: {
  category?: YogaCategory;
  difficulty?: DifficultyLevel;
}) {
  const [asanas, setAsanas] = useState<YogaAsana[]>([]);
  const [groupedByCategory, setGroupedByCategory] = useState<{
    category: YogaCategory;
    asanas: YogaAsana[];
  }[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [allAsanas, grouped] = await Promise.all([
        PhysicalHealthService.getYogaAsanas(options),
        PhysicalHealthService.getYogaAsanasByCategory(),
      ]);
      setAsanas(allAsanas);
      setGroupedByCategory(grouped);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch yoga asanas');
    } finally {
      setLoading(false);
    }
  }, [options?.category, options?.difficulty]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const searchAsanas = useCallback(async (query: string) => {
    try {
      setError(null);
      const results = await PhysicalHealthService.getYogaAsanas({ search: query });
      return results;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to search asanas');
      return [];
    }
  }, []);

  const getAsana = useCallback(async (id: string) => {
    try {
      setError(null);
      return await PhysicalHealthService.getYogaAsana(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch asana');
      return null;
    }
  }, []);

  return {
    asanas,
    groupedByCategory,
    loading,
    error,
    searchAsanas,
    getAsana,
    refresh: fetchData,
  };
}

// =============================================================================
// FITNESS ACTIVITIES HOOK
// =============================================================================

export function useFitnessActivities(days: number = 7) {
  const [activities, setActivities] = useState<FitnessActivity[]>([]);
  const [todayActivities, setTodayActivities] = useState<FitnessActivity[]>([]);
  const [stats, setStats] = useState<{
    totalMinutes: number;
    totalCalories: number;
    byType: { type: FitnessActivityType; minutes: number; count: number }[];
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const today = new Date().toISOString().split('T')[0];
      const [activityStats, todayList] = await Promise.all([
        PhysicalHealthService.getActivityStats(days),
        PhysicalHealthService.getActivitiesByDate(today),
      ]);
      setActivities(activityStats.activities);
      setTodayActivities(todayList);
      setStats({
        totalMinutes: activityStats.totalMinutes,
        totalCalories: activityStats.totalCalories,
        byType: activityStats.byType,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch activities');
    } finally {
      setLoading(false);
    }
  }, [days]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const logActivity = useCallback(async (
    activity: Omit<FitnessActivity, 'id' | 'user_id' | 'created_at' | 'updated_at'>
  ) => {
    try {
      setError(null);
      await PhysicalHealthService.createFitnessActivity(activity);
      await fetchData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to log activity');
      throw err;
    }
  }, [fetchData]);

  const updateActivity = useCallback(async (id: string, updates: Partial<FitnessActivity>) => {
    try {
      setError(null);
      await PhysicalHealthService.updateFitnessActivity(id, updates);
      await fetchData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update activity');
      throw err;
    }
  }, [fetchData]);

  const deleteActivity = useCallback(async (id: string) => {
    try {
      setError(null);
      await PhysicalHealthService.deleteFitnessActivity(id);
      await fetchData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete activity');
      throw err;
    }
  }, [fetchData]);

  return {
    activities,
    todayActivities,
    stats,
    loading,
    error,
    logActivity,
    updateActivity,
    deleteActivity,
    refresh: fetchData,
  };
}

// =============================================================================
// HEALTH DAILY NOTES HOOK
// =============================================================================

export function useHealthDailyNotes(days: number = 30) {
  const [notes, setNotes] = useState<HealthDailyNote[]>([]);
  const [todayNote, setTodayNote] = useState<HealthDailyNote | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const today = new Date().toISOString().split('T')[0];
      const [allNotes, todayEntry] = await Promise.all([
        PhysicalHealthService.getHealthDailyNotes(days),
        PhysicalHealthService.getHealthNoteByDate(today),
      ]);
      setNotes(allNotes);
      setTodayNote(todayEntry);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch health notes');
    } finally {
      setLoading(false);
    }
  }, [days]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const saveNote = useCallback(async (content: string, tags?: string[]) => {
    try {
      setError(null);
      const today = new Date().toISOString().split('T')[0];
      await PhysicalHealthService.createOrUpdateHealthNote({
        date: today,
        content,
        tags,
      });
      await fetchData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save health note');
      throw err;
    }
  }, [fetchData]);

  const deleteNote = useCallback(async (id: string) => {
    try {
      setError(null);
      await PhysicalHealthService.deleteHealthNote(id);
      await fetchData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete health note');
      throw err;
    }
  }, [fetchData]);

  return {
    notes,
    todayNote,
    loading,
    error,
    saveNote,
    deleteNote,
    refresh: fetchData,
  };
}

// =============================================================================
// WEEKLY ASSESSMENT HOOK
// =============================================================================

export function useWeeklyAssessment() {
  const [assessments, setAssessments] = useState<WeeklyHealthAssessment[]>([]);
  const [currentWeek, setCurrentWeek] = useState<WeeklyHealthAssessment | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const getWeekStart = () => {
    const now = new Date();
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(now.setDate(diff));
    return monday.toISOString().split('T')[0];
  };

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const weekStart = getWeekStart();
      const [allAssessments, current] = await Promise.all([
        PhysicalHealthService.getWeeklyAssessments(12),
        PhysicalHealthService.getWeeklyAssessment(weekStart),
      ]);
      setAssessments(allAssessments);
      setCurrentWeek(current);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch assessments');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const generateCurrentWeekAssessment = useCallback(async () => {
    try {
      setError(null);
      const weekStart = getWeekStart();
      const assessment = await PhysicalHealthService.generateWeeklyAssessment(weekStart);
      setCurrentWeek(assessment);
      await fetchData();
      return assessment;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate assessment');
      throw err;
    }
  }, [fetchData]);

  const updateAssessment = useCallback(async (
    updates: Partial<WeeklyHealthAssessment>
  ) => {
    if (!currentWeek) return;

    try {
      setError(null);
      await PhysicalHealthService.createOrUpdateWeeklyAssessment({
        ...currentWeek,
        ...updates,
      });
      await fetchData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update assessment');
      throw err;
    }
  }, [currentWeek, fetchData]);

  return {
    assessments,
    currentWeek,
    loading,
    error,
    generateCurrentWeekAssessment,
    updateAssessment,
    refresh: fetchData,
  };
}

// =============================================================================
// PHYSICAL HEALTH SUMMARY HOOK
// =============================================================================

export function usePhysicalHealthSummary() {
  const [summary, setSummary] = useState<{
    weight: { current: number | null; trend: 'up' | 'down' | 'stable' | null };
    sleep: { avgHours: number; avgQuality: number };
    water: { todayProgress: number; target: number };
    activities: { weeklyMinutes: number; todayMinutes: number };
    canLogWeight: boolean;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await PhysicalHealthService.getPhysicalHealthSummary();
      setSummary(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch health summary');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    summary,
    loading,
    error,
    refresh: fetchData,
  };
}
