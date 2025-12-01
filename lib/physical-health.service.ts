/**
 * ZENITH - Physical Health V2 Service
 * Supabase operations for weight, sleep, water, exercises, yoga, and activities
 * Simplified for single-user (no auth token needed)
 */

import { supabase, SINGLE_USER_ID } from './supabase';
import {
  WeightLog,
  SleepLog,
  WaterIntakeLog,
  WaterInterval,
  Exercise,
  YogaAsana,
  FitnessActivity,
  HealthDailyNote,
  WeeklyHealthAssessment,
  FitnessActivityType,
  ExerciseCategory,
  YogaCategory,
  DifficultyLevel,
  IntensityLevel,
  WATER_INTERVALS,
} from './database.types';

// =============================================================================
// WEIGHT LOGS - Every 15 days
// =============================================================================

export async function getWeightLogs(limit: number = 20): Promise<WeightLog[]> {
  const { data, error } = await supabase
    .from('weight_logs')
    .select('*')
    .order('date', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data || [];
}

export async function getLatestWeight(): Promise<WeightLog | null> {
  const { data, error } = await supabase
    .from('weight_logs')
    .select('*')
    .order('date', { ascending: false })
    .limit(1)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

export async function getWeightByDate(date: string): Promise<WeightLog | null> {
  const { data, error } = await supabase
    .from('weight_logs')
    .select('*')
    .eq('date', date)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

export async function createWeightLog(
  log: Omit<WeightLog, 'id' | 'user_id' | 'created_at' | 'updated_at'>
): Promise<WeightLog> {
  const { data, error } = await supabase
    .from('weight_logs')
    .insert([{ ...log, user_id: SINGLE_USER_ID }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateWeightLog(id: string, updates: Partial<WeightLog>): Promise<WeightLog> {
  const { data, error } = await supabase
    .from('weight_logs')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteWeightLog(id: string): Promise<void> {
  const { error } = await supabase.from('weight_logs').delete().eq('id', id);
  if (error) throw error;
}

export async function getWeightAnalysis(): Promise<{
  current: number | null;
  previous: number | null;
  change: number | null;
  trend: 'up' | 'down' | 'stable' | null;
  logs: WeightLog[];
}> {
  const logs = await getWeightLogs(10);

  if (logs.length === 0) {
    return { current: null, previous: null, change: null, trend: null, logs: [] };
  }

  const current = logs[0]?.weight_kg || null;
  const previous = logs[1]?.weight_kg || null;
  const change = current && previous ? current - previous : null;

  let trend: 'up' | 'down' | 'stable' | null = null;
  if (change !== null) {
    if (Math.abs(change) < 0.2) trend = 'stable';
    else if (change > 0) trend = 'up';
    else trend = 'down';
  }

  return { current, previous, change, trend, logs };
}

export function canLogWeight(lastLogDate: string | null): { canLog: boolean; nextDate: Date | null } {
  if (!lastLogDate) return { canLog: true, nextDate: null };

  const lastDate = new Date(lastLogDate);
  const nextDate = new Date(lastDate);
  nextDate.setDate(nextDate.getDate() + 15);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  nextDate.setHours(0, 0, 0, 0);

  return { canLog: today >= nextDate, nextDate };
}

// =============================================================================
// SLEEP LOGS - Daily
// =============================================================================

export async function getSleepLogs(days: number = 30): Promise<SleepLog[]> {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const { data, error } = await supabase
    .from('sleep_logs')
    .select('*')
    .gte('date', startDate.toISOString().split('T')[0])
    .order('date', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function getSleepLogByDate(date: string): Promise<SleepLog | null> {
  const { data, error } = await supabase
    .from('sleep_logs')
    .select('*')
    .eq('date', date)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

export async function createOrUpdateSleepLog(
  log: Omit<SleepLog, 'id' | 'user_id' | 'created_at' | 'updated_at'>
): Promise<SleepLog> {
  const existing = await getSleepLogByDate(log.date);

  if (existing) {
    const { data, error } = await supabase
      .from('sleep_logs')
      .update(log)
      .eq('id', existing.id)
      .select()
      .single();
    if (error) throw error;
    return data;
  } else {
    const { data, error } = await supabase
      .from('sleep_logs')
      .insert([{ ...log, user_id: SINGLE_USER_ID }])
      .select()
      .single();
    if (error) throw error;
    return data;
  }
}

export async function deleteSleepLog(id: string): Promise<void> {
  const { error } = await supabase.from('sleep_logs').delete().eq('id', id);
  if (error) throw error;
}

export async function getSleepAnalysis(days: number = 7): Promise<{
  avgHours: number;
  avgQuality: number;
  bestDay: SleepLog | null;
  worstDay: SleepLog | null;
  logs: SleepLog[];
}> {
  const logs = await getSleepLogs(days);

  if (logs.length === 0) {
    return { avgHours: 0, avgQuality: 0, bestDay: null, worstDay: null, logs: [] };
  }

  const avgHours = logs.reduce((sum, log) => sum + log.sleep_hours, 0) / logs.length;
  const avgQuality = logs.reduce((sum, log) => sum + log.quality, 0) / logs.length;

  const sortedByQuality = [...logs].sort((a, b) => b.quality - a.quality);
  const bestDay = sortedByQuality[0] || null;
  const worstDay = sortedByQuality[sortedByQuality.length - 1] || null;

  return { avgHours, avgQuality, bestDay, worstDay, logs };
}

// =============================================================================
// WATER INTAKE - Daily with Intervals
// =============================================================================

export async function getWaterIntakeLogs(days: number = 30): Promise<WaterIntakeLog[]> {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const { data, error } = await supabase
    .from('water_intake_logs')
    .select('*')
    .gte('date', startDate.toISOString().split('T')[0])
    .order('date', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function getWaterIntakeByDate(date: string): Promise<WaterIntakeLog | null> {
  const { data, error } = await supabase
    .from('water_intake_logs')
    .select('*')
    .eq('date', date)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

export async function createWaterIntakeLog(targetLiters: number, date: string): Promise<WaterIntakeLog> {
  const amountPerInterval = (targetLiters * 1000) / WATER_INTERVALS.length;

  const intervals: WaterInterval[] = WATER_INTERVALS.map((interval) => ({
    time: interval.time,
    amount_ml: Math.round(amountPerInterval),
    completed: false,
  }));

  const { data, error } = await supabase
    .from('water_intake_logs')
    .insert([{
      user_id: SINGLE_USER_ID,
      date,
      target_liters: targetLiters,
      intervals,
      total_consumed: 0,
    }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateWaterInterval(
  id: string,
  intervalIndex: number,
  completed: boolean
): Promise<WaterIntakeLog> {
  const { data: existing, error: fetchError } = await supabase
    .from('water_intake_logs')
    .select('*')
    .eq('id', id)
    .single();

  if (fetchError) throw fetchError;

  const intervals = [...existing.intervals];
  intervals[intervalIndex] = { ...intervals[intervalIndex], completed };

  const totalConsumed = intervals
    .filter((i: WaterInterval) => i.completed)
    .reduce((sum: number, i: WaterInterval) => sum + i.amount_ml, 0) / 1000;

  const { data, error } = await supabase
    .from('water_intake_logs')
    .update({ intervals, total_consumed: totalConsumed })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getOrCreateTodayWaterLog(targetLiters: number = 3): Promise<WaterIntakeLog> {
  const today = new Date().toISOString().split('T')[0];
  const existing = await getWaterIntakeByDate(today);

  if (existing) return existing;
  return createWaterIntakeLog(targetLiters, today);
}

// =============================================================================
// EXERCISE LIBRARY
// =============================================================================

export async function getExercises(options?: {
  category?: ExerciseCategory;
  difficulty?: DifficultyLevel;
  search?: string;
}): Promise<Exercise[]> {
  let query = supabase
    .from('exercise_library')
    .select('*')
    .order('name', { ascending: true });

  if (options?.category) query = query.eq('category', options.category);
  if (options?.difficulty) query = query.eq('difficulty', options.difficulty);
  if (options?.search) query = query.ilike('name', `%${options.search}%`);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function getExercise(id: string): Promise<Exercise | null> {
  const { data, error } = await supabase
    .from('exercise_library')
    .select('*')
    .eq('id', id)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

export async function getExercisesByCategory(): Promise<{ category: ExerciseCategory; exercises: Exercise[] }[]> {
  const allExercises = await getExercises();
  const grouped = allExercises.reduce((acc, exercise) => {
    if (!acc[exercise.category]) acc[exercise.category] = [];
    acc[exercise.category].push(exercise);
    return acc;
  }, {} as Record<ExerciseCategory, Exercise[]>);

  return Object.entries(grouped).map(([category, exercises]) => ({
    category: category as ExerciseCategory,
    exercises,
  }));
}

// =============================================================================
// YOGA LIBRARY
// =============================================================================

export async function getYogaAsanas(options?: {
  category?: YogaCategory;
  difficulty?: DifficultyLevel;
  search?: string;
}): Promise<YogaAsana[]> {
  let query = supabase
    .from('yoga_library')
    .select('*')
    .order('name', { ascending: true });

  if (options?.category) query = query.eq('category', options.category);
  if (options?.difficulty) query = query.eq('difficulty', options.difficulty);
  if (options?.search) query = query.or(`name.ilike.%${options.search}%,sanskrit_name.ilike.%${options.search}%`);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function getYogaAsana(id: string): Promise<YogaAsana | null> {
  const { data, error } = await supabase
    .from('yoga_library')
    .select('*')
    .eq('id', id)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

export async function getYogaAsanasByCategory(): Promise<{ category: YogaCategory; asanas: YogaAsana[] }[]> {
  const allAsanas = await getYogaAsanas();
  const grouped = allAsanas.reduce((acc, asana) => {
    if (!acc[asana.category]) acc[asana.category] = [];
    acc[asana.category].push(asana);
    return acc;
  }, {} as Record<YogaCategory, YogaAsana[]>);

  return Object.entries(grouped).map(([category, asanas]) => ({
    category: category as YogaCategory,
    asanas,
  }));
}

// =============================================================================
// FITNESS ACTIVITIES - User's workout logs
// =============================================================================

export async function getFitnessActivities(options?: {
  type?: FitnessActivityType;
  startDate?: string;
  endDate?: string;
  limit?: number;
}): Promise<FitnessActivity[]> {
  let query = supabase
    .from('fitness_activities')
    .select('*')
    .order('date', { ascending: false });

  if (options?.type) query = query.eq('activity_type', options.type);
  if (options?.startDate) query = query.gte('date', options.startDate);
  if (options?.endDate) query = query.lte('date', options.endDate);
  if (options?.limit) query = query.limit(options.limit);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function getFitnessActivity(id: string): Promise<FitnessActivity | null> {
  const { data, error } = await supabase
    .from('fitness_activities')
    .select('*')
    .eq('id', id)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

export async function getActivitiesByDate(date: string): Promise<FitnessActivity[]> {
  const { data, error } = await supabase
    .from('fitness_activities')
    .select('*')
    .eq('date', date)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function createFitnessActivity(
  activity: Omit<FitnessActivity, 'id' | 'user_id' | 'created_at' | 'updated_at'>
): Promise<FitnessActivity> {
  const { data, error } = await supabase
    .from('fitness_activities')
    .insert([{ ...activity, user_id: SINGLE_USER_ID }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateFitnessActivity(
  id: string,
  updates: Partial<FitnessActivity>
): Promise<FitnessActivity> {
  const { data, error } = await supabase
    .from('fitness_activities')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteFitnessActivity(id: string): Promise<void> {
  const { error } = await supabase.from('fitness_activities').delete().eq('id', id);
  if (error) throw error;
}

export async function getActivityStats(days: number = 7): Promise<{
  totalMinutes: number;
  totalCalories: number;
  byType: { type: FitnessActivityType; minutes: number; count: number }[];
  activities: FitnessActivity[];
}> {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const activities = await getFitnessActivities({
    startDate: startDate.toISOString().split('T')[0],
  });

  const totalMinutes = activities.reduce((sum, a) => sum + a.duration_minutes, 0);
  const totalCalories = activities.reduce((sum, a) => sum + (a.calories_burned || 0), 0);

  const typeMap = activities.reduce((acc, activity) => {
    if (!acc[activity.activity_type]) {
      acc[activity.activity_type] = { minutes: 0, count: 0 };
    }
    acc[activity.activity_type].minutes += activity.duration_minutes;
    acc[activity.activity_type].count += 1;
    return acc;
  }, {} as Record<FitnessActivityType, { minutes: number; count: number }>);

  const byType = Object.entries(typeMap).map(([type, data]) => ({
    type: type as FitnessActivityType,
    ...data,
  }));

  return { totalMinutes, totalCalories, byType, activities };
}

// =============================================================================
// HEALTH DAILY NOTES
// =============================================================================

export async function getHealthDailyNotes(days: number = 30): Promise<HealthDailyNote[]> {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const { data, error } = await supabase
    .from('health_daily_notes')
    .select('*')
    .gte('date', startDate.toISOString().split('T')[0])
    .order('date', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function getHealthNoteByDate(date: string): Promise<HealthDailyNote | null> {
  const { data, error } = await supabase
    .from('health_daily_notes')
    .select('*')
    .eq('date', date)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

export async function createOrUpdateHealthNote(
  note: Omit<HealthDailyNote, 'id' | 'user_id' | 'created_at' | 'updated_at'>
): Promise<HealthDailyNote> {
  const existing = await getHealthNoteByDate(note.date);

  if (existing) {
    const { data, error } = await supabase
      .from('health_daily_notes')
      .update(note)
      .eq('id', existing.id)
      .select()
      .single();
    if (error) throw error;
    return data;
  } else {
    const { data, error } = await supabase
      .from('health_daily_notes')
      .insert([{ ...note, user_id: SINGLE_USER_ID }])
      .select()
      .single();
    if (error) throw error;
    return data;
  }
}

export async function deleteHealthNote(id: string): Promise<void> {
  const { error } = await supabase.from('health_daily_notes').delete().eq('id', id);
  if (error) throw error;
}

// =============================================================================
// WEEKLY HEALTH ASSESSMENTS
// =============================================================================

export async function getWeeklyAssessments(weeks: number = 12): Promise<WeeklyHealthAssessment[]> {
  const { data, error } = await supabase
    .from('weekly_health_assessments')
    .select('*')
    .order('week_start', { ascending: false })
    .limit(weeks);

  if (error) throw error;
  return data || [];
}

export async function getWeeklyAssessment(weekStart: string): Promise<WeeklyHealthAssessment | null> {
  const { data, error } = await supabase
    .from('weekly_health_assessments')
    .select('*')
    .eq('week_start', weekStart)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

export async function createOrUpdateWeeklyAssessment(
  assessment: Omit<WeeklyHealthAssessment, 'id' | 'user_id' | 'created_at' | 'updated_at'>
): Promise<WeeklyHealthAssessment> {
  const existing = await getWeeklyAssessment(assessment.week_start);

  if (existing) {
    const { data, error } = await supabase
      .from('weekly_health_assessments')
      .update(assessment)
      .eq('id', existing.id)
      .select()
      .single();
    if (error) throw error;
    return data;
  } else {
    const { data, error } = await supabase
      .from('weekly_health_assessments')
      .insert([{ ...assessment, user_id: SINGLE_USER_ID }])
      .select()
      .single();
    if (error) throw error;
    return data;
  }
}

export async function generateWeeklyAssessment(weekStart: string): Promise<WeeklyHealthAssessment> {
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);
  const weekEndStr = weekEnd.toISOString().split('T')[0];

  // Gather all data for the week
  const [sleepLogs, activities, waterLogs, weightLogs] = await Promise.all([
    getSleepLogs(7),
    getFitnessActivities({ startDate: weekStart, endDate: weekEndStr }),
    getWaterIntakeLogs(7),
    getWeightLogs(2),
  ]);

  // Calculate averages
  const avgSleepHours = sleepLogs.length > 0
    ? sleepLogs.reduce((sum, log) => sum + log.sleep_hours, 0) / sleepLogs.length
    : undefined;

  const avgSleepQuality = sleepLogs.length > 0
    ? sleepLogs.reduce((sum, log) => sum + log.quality, 0) / sleepLogs.length
    : undefined;

  const totalExerciseMinutes = activities
    .filter((a) => a.activity_type === 'exercise')
    .reduce((sum, a) => sum + a.duration_minutes, 0);

  const totalYogaMinutes = activities
    .filter((a) => a.activity_type === 'yoga')
    .reduce((sum, a) => sum + a.duration_minutes, 0);

  const totalCardioMinutes = activities
    .filter((a) => ['jogging', 'walk', 'cycling', 'swimming'].includes(a.activity_type))
    .reduce((sum, a) => sum + a.duration_minutes, 0);

  const waterGoalAchievement = waterLogs.length > 0
    ? (waterLogs.filter((log) => log.total_consumed >= log.target_liters).length / waterLogs.length) * 100
    : undefined;

  const weightChange = weightLogs.length >= 2
    ? weightLogs[0].weight_kg - weightLogs[1].weight_kg
    : undefined;

  return createOrUpdateWeeklyAssessment({
    week_start: weekStart,
    week_end: weekEndStr,
    overall_rating: 5, // Default, user can update
    weight_change_kg: weightChange,
    avg_sleep_hours: avgSleepHours,
    avg_sleep_quality: avgSleepQuality,
    total_exercise_minutes: totalExerciseMinutes || undefined,
    total_yoga_minutes: totalYogaMinutes || undefined,
    total_cardio_minutes: totalCardioMinutes || undefined,
    water_goal_achievement_pct: waterGoalAchievement,
  });
}

// =============================================================================
// DASHBOARD / SUMMARY
// =============================================================================

export async function getPhysicalHealthSummary(): Promise<{
  weight: { current: number | null; trend: 'up' | 'down' | 'stable' | null };
  sleep: { avgHours: number; avgQuality: number };
  water: { todayProgress: number; target: number };
  activities: { weeklyMinutes: number; todayMinutes: number };
  canLogWeight: boolean;
}> {
  const today = new Date().toISOString().split('T')[0];

  const [weightAnalysis, sleepAnalysis, todayWater, activityStats, todayActivities] = await Promise.all([
    getWeightAnalysis(),
    getSleepAnalysis(7),
    getWaterIntakeByDate(today),
    getActivityStats(7),
    getActivitiesByDate(today),
  ]);

  const { canLog } = canLogWeight(weightAnalysis.logs[0]?.date || null);

  return {
    weight: {
      current: weightAnalysis.current,
      trend: weightAnalysis.trend,
    },
    sleep: {
      avgHours: sleepAnalysis.avgHours,
      avgQuality: sleepAnalysis.avgQuality,
    },
    water: {
      todayProgress: todayWater?.total_consumed || 0,
      target: todayWater?.target_liters || 3,
    },
    activities: {
      weeklyMinutes: activityStats.totalMinutes,
      todayMinutes: todayActivities.reduce((sum, a) => sum + a.duration_minutes, 0),
    },
    canLogWeight: canLog,
  };
}
