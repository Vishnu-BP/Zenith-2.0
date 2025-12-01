/**
 * ZENITH - Activity Service
 * Supabase operations for tasks, notes, and daily plans
 * Simplified for single-user (no auth token needed)
 */

import { supabase, SINGLE_USER_ID } from './supabase';
import {
  DailyPlan,
  Note,
  NoteCategory,
  Task,
  TaskCategory,
  TaskPriority,
  TaskStatus,
} from './database.types';

// =============================================================================
// TASKS
// =============================================================================

export async function getTasks(options?: {
  status?: TaskStatus;
  category?: TaskCategory;
  priority?: TaskPriority;
  dueDate?: string;
  limit?: number;
  offset?: number;
}): Promise<Task[]> {
  let query = supabase
    .from('tasks')
    .select('*')
    .order('due_date', { ascending: true, nullsFirst: false })
    .order('priority', { ascending: false })
    .order('created_at', { ascending: false });

  if (options?.status) query = query.eq('status', options.status);
  if (options?.category) query = query.eq('category', options.category);
  if (options?.priority) query = query.eq('priority', options.priority);
  if (options?.dueDate) query = query.eq('due_date', options.dueDate);
  if (options?.limit) query = query.limit(options.limit);
  if (options?.offset) query = query.range(options.offset, options.offset + (options.limit || 50) - 1);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function getTodaysTasks(): Promise<Task[]> {
  // Returns all pending/in-progress tasks, sorted by priority and due date
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .neq('status', 'completed')
    .neq('status', 'cancelled')
    .order('due_date', { ascending: true, nullsFirst: false })
    .order('priority', { ascending: false })
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function getUpcomingTasks(days: number = 7): Promise<Task[]> {
  const today = new Date();
  const futureDate = new Date(today);
  futureDate.setDate(today.getDate() + days);

  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .gte('due_date', today.toISOString().split('T')[0])
    .lte('due_date', futureDate.toISOString().split('T')[0])
    .neq('status', 'completed')
    .neq('status', 'cancelled')
    .order('due_date', { ascending: true })
    .order('priority', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function getTask(id: string): Promise<Task | null> {
  const { data, error } = await supabase.from('tasks').select('*').eq('id', id).single();
  if (error) throw error;
  return data;
}

export async function createTask(
  task: Omit<Task, 'id' | 'user_id' | 'created_at' | 'updated_at'>
): Promise<Task> {
  const { data, error } = await supabase.from('tasks').insert([{ ...task, user_id: SINGLE_USER_ID }]).select().single();
  if (error) throw error;
  return data;
}

export async function updateTask(id: string, updates: Partial<Task>): Promise<Task> {
  const { data, error } = await supabase.from('tasks').update(updates).eq('id', id).select().single();
  if (error) throw error;
  return data;
}

export async function deleteTask(id: string): Promise<void> {
  const { error } = await supabase.from('tasks').delete().eq('id', id);
  if (error) throw error;
}

export async function toggleTaskStatus(id: string, currentStatus: TaskStatus): Promise<Task> {
  const newStatus = currentStatus === 'completed' ? 'pending' : 'completed';
  const completedAt = newStatus === 'completed' ? new Date().toISOString() : null;
  return updateTask(id, { status: newStatus, completed_at: completedAt || undefined });
}

export async function getTaskStats(todayDate?: string): Promise<{
  total: number;
  completed: number;
  pending: number;
  overdue: number;
  todayCount: number;
}> {
  const today = todayDate || new Date().toISOString().split('T')[0];
  const { data, error } = await supabase.from('tasks').select('id, status, due_date');
  if (error) throw error;

  const tasks = data || [];
  return {
    total: tasks.length,
    completed: tasks.filter((t) => t.status === 'completed').length,
    pending: tasks.filter((t) => t.status === 'pending' || t.status === 'in_progress').length,
    overdue: tasks.filter((t) => t.due_date && t.due_date < today && t.status !== 'completed' && t.status !== 'cancelled').length,
    todayCount: tasks.filter((t) => t.due_date === today && t.status !== 'completed' && t.status !== 'cancelled').length,
  };
}

// =============================================================================
// NOTES
// =============================================================================

export async function getNotes(options?: {
  category?: NoteCategory;
  isPinned?: boolean;
  isArchived?: boolean;
  limit?: number;
  offset?: number;
}): Promise<Note[]> {
  let query = supabase
    .from('notes')
    .select('*')
    .order('is_pinned', { ascending: false })
    .order('updated_at', { ascending: false });

  if (options?.category) query = query.eq('category', options.category);
  if (options?.isPinned !== undefined) query = query.eq('is_pinned', options.isPinned);
  if (options?.isArchived !== undefined) query = query.eq('is_archived', options.isArchived);
  else query = query.eq('is_archived', false);
  if (options?.limit) query = query.limit(options.limit);
  if (options?.offset) query = query.range(options.offset, options.offset + (options.limit || 50) - 1);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function getNote(id: string): Promise<Note | null> {
  const { data, error } = await supabase.from('notes').select('*').eq('id', id).single();
  if (error) throw error;
  return data;
}

export async function createNote(
  note: Omit<Note, 'id' | 'user_id' | 'created_at' | 'updated_at'>
): Promise<Note> {
  const { data, error } = await supabase.from('notes').insert([{ ...note, user_id: SINGLE_USER_ID }]).select().single();
  if (error) throw error;
  return data;
}

export async function updateNote(id: string, updates: Partial<Note>): Promise<Note> {
  const { data, error } = await supabase.from('notes').update(updates).eq('id', id).select().single();
  if (error) throw error;
  return data;
}

export async function deleteNote(id: string): Promise<void> {
  const { error } = await supabase.from('notes').delete().eq('id', id);
  if (error) throw error;
}

export async function toggleNotePin(id: string, isPinned: boolean): Promise<Note> {
  return updateNote(id, { is_pinned: isPinned });
}

export async function archiveNote(id: string, isArchived: boolean): Promise<Note> {
  return updateNote(id, { is_archived: isArchived });
}

export async function searchNotes(query: string): Promise<Note[]> {
  const { data, error } = await supabase
    .from('notes')
    .select('*')
    .eq('is_archived', false)
    .or(`title.ilike.%${query}%,content.ilike.%${query}%`)
    .order('is_pinned', { ascending: false })
    .order('updated_at', { ascending: false })
    .limit(50);

  if (error) throw error;
  return data || [];
}

export async function getNoteStats(): Promise<{
  total: number;
  pinned: number;
  archived: number;
  byCategory: { category: NoteCategory; count: number }[];
}> {
  const { data, error } = await supabase.from('notes').select('id, category, is_pinned, is_archived');
  if (error) throw error;

  const notes = data || [];
  const categoryMap = new Map<NoteCategory, number>();
  notes.filter((n) => !n.is_archived).forEach((n) => {
    categoryMap.set(n.category, (categoryMap.get(n.category) || 0) + 1);
  });

  return {
    total: notes.filter((n) => !n.is_archived).length,
    pinned: notes.filter((n) => n.is_pinned && !n.is_archived).length,
    archived: notes.filter((n) => n.is_archived).length,
    byCategory: Array.from(categoryMap.entries()).map(([category, count]) => ({ category, count })),
  };
}

// =============================================================================
// DAILY PLANS
// =============================================================================

export async function getDailyPlan(date: string): Promise<DailyPlan | null> {
  const { data, error } = await supabase.from('daily_plans').select('*').eq('date', date).single();
  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

export async function getDailyPlans(startDate: string, endDate: string): Promise<DailyPlan[]> {
  const { data, error } = await supabase
    .from('daily_plans')
    .select('*')
    .gte('date', startDate)
    .lte('date', endDate)
    .order('date', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function createOrUpdateDailyPlan(
  plan: Omit<DailyPlan, 'id' | 'user_id' | 'created_at' | 'updated_at'>
): Promise<DailyPlan> {
  const existing = await getDailyPlan(plan.date);

  if (existing) {
    const { data, error } = await supabase.from('daily_plans').update(plan).eq('id', existing.id).select().single();
    if (error) throw error;
    return data;
  } else {
    const { data, error } = await supabase.from('daily_plans').insert([{ ...plan, user_id: SINGLE_USER_ID }]).select().single();
    if (error) throw error;
    return data;
  }
}

export async function deleteDailyPlan(id: string): Promise<void> {
  const { error } = await supabase.from('daily_plans').delete().eq('id', id);
  if (error) throw error;
}

// =============================================================================
// ACTIVITY SUMMARY
// =============================================================================

export async function getActivitySummary(todayDate?: string): Promise<{
  taskStats: { total: number; completed: number; pending: number; overdue: number; todayCount: number };
  noteStats: { total: number; pinned: number };
  todaysTasks: Task[];
  recentNotes: Note[];
  todaysPlan: DailyPlan | null;
}> {
  const today = todayDate || new Date().toISOString().split('T')[0];

  const [taskStats, noteStats, todaysTasks, recentNotes, todaysPlan] = await Promise.all([
    getTaskStats(today),
    getNoteStats(),
    getTodaysTasks(),
    getNotes({ limit: 5 }),
    getDailyPlan(today),
  ]);

  return {
    taskStats,
    noteStats: { total: noteStats.total, pinned: noteStats.pinned },
    todaysTasks,
    recentNotes,
    todaysPlan,
  };
}
