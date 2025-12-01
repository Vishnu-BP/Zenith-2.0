/**
 * ZENITH - Learning Service
 * Supabase operations for learning items, notes, and sessions
 * Simplified for single-user (no auth token needed)
 */

import { supabase, SINGLE_USER_ID } from './supabase';
import { LearningItem, LearningNote, LearningSession, LearningStatus, LearningType } from './database.types';

// =============================================================================
// LEARNING ITEMS
// =============================================================================

export async function getLearningItems(options?: {
  status?: LearningStatus;
  type?: LearningType;
  limit?: number;
}): Promise<LearningItem[]> {
  let query = supabase
    .from('learning_items')
    .select('*')
    .order('priority', { ascending: false })
    .order('updated_at', { ascending: false });

  if (options?.status) query = query.eq('status', options.status);
  if (options?.type) query = query.eq('type', options.type);
  if (options?.limit) query = query.limit(options.limit);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function getLearningItemById(id: string): Promise<LearningItem | null> {
  const { data, error } = await supabase.from('learning_items').select('*').eq('id', id).single();
  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }
  return data;
}

export async function createLearningItem(
  item: Omit<LearningItem, 'id' | 'user_id' | 'created_at' | 'updated_at'>
): Promise<LearningItem> {
  const { data, error } = await supabase.from('learning_items').insert([{ ...item, user_id: SINGLE_USER_ID }]).select().single();
  if (error) throw error;
  return data;
}

export async function updateLearningItem(id: string, updates: Partial<LearningItem>): Promise<LearningItem> {
  const { data, error } = await supabase
    .from('learning_items')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteLearningItem(id: string): Promise<void> {
  const { error } = await supabase.from('learning_items').delete().eq('id', id);
  if (error) throw error;
}

export async function updateProgress(
  id: string,
  completedItems: number,
  totalItems: number
): Promise<LearningItem> {
  const progress = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;
  const updates: Partial<LearningItem> = {
    completed_items: completedItems,
    total_items: totalItems,
    progress,
  };

  if (progress >= 100) {
    updates.status = 'completed';
    updates.completed_date = new Date().toISOString().split('T')[0];
  } else if (progress > 0) {
    updates.status = 'in_progress';
    if (!updates.start_date) {
      updates.start_date = new Date().toISOString().split('T')[0];
    }
  }

  return updateLearningItem(id, updates);
}

// =============================================================================
// LEARNING NOTES
// =============================================================================

export async function getLearningNotes(learningItemId: string): Promise<LearningNote[]> {
  const { data, error } = await supabase
    .from('learning_notes')
    .select('*')
    .eq('learning_item_id', learningItemId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function getAllNotes(options?: {
  highlightsOnly?: boolean;
  limit?: number;
}): Promise<LearningNote[]> {
  let query = supabase.from('learning_notes').select('*').order('created_at', { ascending: false });

  if (options?.highlightsOnly) query = query.eq('is_highlight', true);
  if (options?.limit) query = query.limit(options.limit);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function createLearningNote(
  note: Omit<LearningNote, 'id' | 'user_id' | 'created_at' | 'updated_at'>
): Promise<LearningNote> {
  const { data, error } = await supabase.from('learning_notes').insert([{ ...note, user_id: SINGLE_USER_ID }]).select().single();
  if (error) throw error;
  return data;
}

export async function updateLearningNote(id: string, updates: Partial<LearningNote>): Promise<LearningNote> {
  const { data, error } = await supabase
    .from('learning_notes')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteLearningNote(id: string): Promise<void> {
  const { error } = await supabase.from('learning_notes').delete().eq('id', id);
  if (error) throw error;
}

// =============================================================================
// LEARNING SESSIONS
// =============================================================================

export async function getLearningSessions(options?: {
  learningItemId?: string;
  limit?: number;
}): Promise<LearningSession[]> {
  let query = supabase.from('learning_sessions').select('*').order('date', { ascending: false });

  if (options?.learningItemId) query = query.eq('learning_item_id', options.learningItemId);
  if (options?.limit) query = query.limit(options.limit);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function createLearningSession(
  session: Omit<LearningSession, 'id' | 'user_id' | 'created_at'>
): Promise<LearningSession> {
  const { data, error } = await supabase.from('learning_sessions').insert([{ ...session, user_id: SINGLE_USER_ID }]).select().single();
  if (error) throw error;
  return data;
}

export async function deleteLearningSession(id: string): Promise<void> {
  const { error } = await supabase.from('learning_sessions').delete().eq('id', id);
  if (error) throw error;
}

// =============================================================================
// SUMMARY & STATS
// =============================================================================

export async function getLearningSummary(): Promise<{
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
}> {
  const [itemsResult, sessionsResult, notesResult] = await Promise.all([
    supabase.from('learning_items').select('*'),
    supabase.from('learning_sessions').select('*').order('date', { ascending: false }),
    supabase.from('learning_notes').select('*').order('created_at', { ascending: false }).limit(5),
  ]);

  if (itemsResult.error) throw itemsResult.error;
  if (sessionsResult.error) throw sessionsResult.error;
  if (notesResult.error) throw notesResult.error;

  const items = itemsResult.data || [];
  const sessions = sessionsResult.data || [];
  const notes = notesResult.data || [];

  const byType: Record<string, number> = {};
  const byStatus: Record<string, number> = {};
  let totalRating = 0;
  let ratedCount = 0;

  items.forEach((item) => {
    byType[item.type] = (byType[item.type] || 0) + 1;
    byStatus[item.status] = (byStatus[item.status] || 0) + 1;
    if (item.rating) {
      totalRating += item.rating;
      ratedCount++;
    }
  });

  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  const totalMinutesThisWeek = sessions
    .filter((s) => new Date(s.date) >= oneWeekAgo)
    .reduce((sum, s) => sum + s.duration_minutes, 0);

  const currentlyLearning = items
    .filter((i) => i.status === 'in_progress')
    .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
    .slice(0, 3);

  return {
    totalItems: items.length,
    inProgress: items.filter((i) => i.status === 'in_progress').length,
    completed: items.filter((i) => i.status === 'completed').length,
    wantToStart: items.filter((i) => i.status === 'want_to_start').length,
    totalMinutesThisWeek,
    avgRating: ratedCount > 0 ? Math.round((totalRating / ratedCount) * 10) / 10 : 0,
    byType,
    byStatus,
    currentlyLearning,
    recentNotes: notes,
  };
}
