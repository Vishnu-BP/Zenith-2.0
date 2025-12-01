/**
 * ZENITH - Goals Service
 * Supabase operations for goals and milestones
 * Simplified for single-user (no auth token needed)
 */

import { supabase, SINGLE_USER_ID } from './supabase';
import { Goal, GoalNote, GoalStatus, Milestone } from './database.types';

// =============================================================================
// GOALS
// =============================================================================

export async function getGoals(options?: {
  status?: GoalStatus;
  category?: string;
  limit?: number;
}): Promise<Goal[]> {
  let query = supabase
    .from('goals')
    .select('*')
    .order('priority', { ascending: false })
    .order('created_at', { ascending: false });

  if (options?.status) query = query.eq('status', options.status);
  if (options?.category) query = query.eq('category', options.category);
  if (options?.limit) query = query.limit(options.limit);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function getGoalById(id: string): Promise<Goal | null> {
  const { data, error } = await supabase.from('goals').select('*').eq('id', id).single();
  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }
  return data;
}

export async function createGoal(
  goal: Omit<Goal, 'id' | 'user_id' | 'created_at' | 'updated_at'>
): Promise<Goal> {
  const { data, error } = await supabase.from('goals').insert([{ ...goal, user_id: SINGLE_USER_ID }]).select().single();
  if (error) throw error;
  return data;
}

export async function updateGoal(id: string, updates: Partial<Goal>): Promise<Goal> {
  const { data, error } = await supabase
    .from('goals')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteGoal(id: string): Promise<void> {
  const { error } = await supabase.from('goals').delete().eq('id', id);
  if (error) throw error;
}

// =============================================================================
// MILESTONES
// =============================================================================

export async function getMilestones(goalId: string): Promise<Milestone[]> {
  const { data, error } = await supabase
    .from('milestones')
    .select('*')
    .eq('goal_id', goalId)
    .order('order_index', { ascending: true });

  if (error) throw error;
  return data || [];
}

export async function createMilestone(
  milestone: Omit<Milestone, 'id' | 'user_id' | 'created_at' | 'updated_at'>
): Promise<Milestone> {
  const { data, error } = await supabase.from('milestones').insert([{ ...milestone, user_id: SINGLE_USER_ID }]).select().single();
  if (error) throw error;
  return data;
}

export async function updateMilestone(id: string, updates: Partial<Milestone>): Promise<Milestone> {
  const { data, error } = await supabase
    .from('milestones')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteMilestone(id: string): Promise<void> {
  const { error } = await supabase.from('milestones').delete().eq('id', id);
  if (error) throw error;
}

export async function toggleMilestone(id: string, isCompleted: boolean): Promise<Milestone> {
  const { data, error } = await supabase
    .from('milestones')
    .update({
      is_completed: isCompleted,
      completed_date: isCompleted ? new Date().toISOString().split('T')[0] : null,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// =============================================================================
// GOAL NOTES
// =============================================================================

export async function getGoalNotes(goalId: string): Promise<GoalNote[]> {
  const { data, error } = await supabase
    .from('goal_notes')
    .select('*')
    .eq('goal_id', goalId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function createGoalNote(
  note: Omit<GoalNote, 'id' | 'user_id' | 'created_at'>
): Promise<GoalNote> {
  const { data, error } = await supabase.from('goal_notes').insert([{ ...note, user_id: SINGLE_USER_ID }]).select().single();
  if (error) throw error;
  return data;
}

export async function deleteGoalNote(id: string): Promise<void> {
  const { error } = await supabase.from('goal_notes').delete().eq('id', id);
  if (error) throw error;
}

// =============================================================================
// SUMMARY & STATS
// =============================================================================

export async function getGoalsSummary(): Promise<{
  totalGoals: number;
  activeGoals: number;
  completedGoals: number;
  avgProgress: number;
  byCategory: Record<string, number>;
  byStatus: Record<string, number>;
  upcomingDeadlines: Goal[];
}> {
  const { data: goals, error } = await supabase
    .from('goals')
    .select('*')
    .order('target_date', { ascending: true });

  if (error) throw error;

  const allGoals = goals || [];
  const now = new Date();
  const oneWeekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

  const byCategory: Record<string, number> = {};
  const byStatus: Record<string, number> = {};
  let totalProgress = 0;

  allGoals.forEach((goal) => {
    byCategory[goal.category] = (byCategory[goal.category] || 0) + 1;
    byStatus[goal.status] = (byStatus[goal.status] || 0) + 1;
    totalProgress += goal.progress;
  });

  const upcomingDeadlines = allGoals.filter((goal) => {
    if (!goal.target_date || goal.status === 'completed') return false;
    const targetDate = new Date(goal.target_date);
    return targetDate <= oneWeekFromNow && targetDate >= now;
  });

  return {
    totalGoals: allGoals.length,
    activeGoals: allGoals.filter((g) => g.status === 'in_progress').length,
    completedGoals: allGoals.filter((g) => g.status === 'completed').length,
    avgProgress: allGoals.length > 0 ? Math.round(totalProgress / allGoals.length) : 0,
    byCategory,
    byStatus,
    upcomingDeadlines: upcomingDeadlines.slice(0, 5),
  };
}
