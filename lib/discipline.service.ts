/**
 * ZENITH - Discipline Service
 * Supabase operations for discipline tracking
 */

import { supabase, SINGLE_USER_ID } from './supabase';
import { DisciplineTask, DisciplineLog, DISCIPLINE_TASK_CATEGORIES } from './database.types';

// =============================================================================
// DISCIPLINE TASKS
// =============================================================================

export async function getDisciplineTasks(includeArchived = false): Promise<DisciplineTask[]> {
  let query = supabase
    .from('discipline_tasks')
    .select('*')
    .order('order_index', { ascending: true });

  if (!includeArchived) {
    query = query.eq('is_archived', false);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function createDisciplineTask(
  task: Omit<DisciplineTask, 'id' | 'user_id' | 'created_at' | 'updated_at' | 'is_archived'>
): Promise<DisciplineTask> {
  const { data, error } = await supabase.from('discipline_tasks').insert({ ...task, user_id: SINGLE_USER_ID }).select().single();
  if (error) throw error;
  return data;
}

export async function updateDisciplineTask(id: string, updates: Partial<DisciplineTask>): Promise<DisciplineTask> {
  const { data, error } = await supabase
    .from('discipline_tasks')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteDisciplineTask(id: string): Promise<void> {
  const { error } = await supabase.from('discipline_tasks').delete().eq('id', id);
  if (error) throw error;
}

export async function seedInitialDisciplineTasks(): Promise<DisciplineTask[]> {
    const { data: existingTasks, error: existingError } = await supabase.from('discipline_tasks').select('id').limit(1);
    if(existingError) throw existingError;

    if (existingTasks.length > 0) {
        return getDisciplineTasks();
    }

    const tasksToInsert = DISCIPLINE_TASK_CATEGORIES.map((task, index) => ({
        title: task.title,
        description: task.description,
        user_id: SINGLE_USER_ID,
        order_index: index,
    }));

    const { data, error } = await supabase.from('discipline_tasks').insert(tasksToInsert).select();
    if (error) throw error;
    return data || [];
}

// =============================================================================
// DISCIPLINE LOG
// =============================================================================

export async function getDisciplineLogForDate(date: string): Promise<DisciplineLog[]> {
  const { data, error } = await supabase
    .from('discipline_log')
    .select('*')
    .eq('date', date)
    .eq('user_id', SINGLE_USER_ID);
  if (error) throw error;
  return data || [];
}

export async function upsertDisciplineLog(log: Omit<DisciplineLog, 'id' | 'created_at' | 'user_id'>): Promise<DisciplineLog> {
    const { data, error } = await supabase
        .from('discipline_log')
        .upsert({ ...log, user_id: SINGLE_USER_ID }, { onConflict: 'user_id,task_id,date' })
        .select()
        .single();
    if (error) throw error;
    return data;
}


// =============================================================================
// ANALYTICS
// =============================================================================

export async function getWeeklyDisciplineStats(endDate: Date): Promise<{
    weeklyPercentage: number,
    completedCount: number,
    totalCount: number,
    byDay: { date: string, percentage: number }[]
}> {
    const startDate = new Date(endDate);
    startDate.setDate(startDate.getDate() - 6);

    const { data: logs, error } = await supabase
        .from('discipline_log')
        .select('date, is_completed')
        .eq('user_id', SINGLE_USER_ID)
        .gte('date', startDate.toISOString().split('T')[0])
        .lte('date', endDate.toISOString().split('T')[0]);

    if (error) throw error;

    const completedCount = logs.filter(log => log.is_completed).length;
    const totalCount = logs.length;
    const weeklyPercentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    const byDay = Array.from({ length: 7 }).map((_, i) => {
        const day = new Date(startDate);
        day.setDate(day.getDate() + i);
        const dayStr = day.toISOString().split('T')[0];

        const dayLogs = logs.filter(log => log.date === dayStr);
        const dayCompleted = dayLogs.filter(log => log.is_completed).length;
        const dayTotal = dayLogs.length;
        const dayPercentage = dayTotal > 0 ? Math.round((dayCompleted / dayTotal) * 100) : 0;

        return { date: dayStr, percentage: dayPercentage };
    });

    return {
        weeklyPercentage,
        completedCount,
        totalCount,
        byDay,
    };
}
