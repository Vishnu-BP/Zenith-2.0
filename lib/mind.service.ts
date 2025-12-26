/**
 * ZENITH - Mind Service
 * Supabase operations for mind-related features, including journal entries.
 */

import { supabase, SINGLE_USER_ID } from './supabase';
import { JournalEntry } from './database.types';

// =============================================================================
// JOURNAL ENTRIES
// =============================================================================

export async function getJournalEntries(options?: {
  startDate?: string;
  endDate?: string;
  limit?: number;
  isFavorite?: boolean;
}): Promise<JournalEntry[]> {
  let query = supabase
    .from('journal_entries')
    .select('*')
    .order('date', { ascending: false })
    .order('created_at', { ascending: false });

  if (options?.startDate) query = query.gte('date', options.startDate);
  if (options?.endDate) query = query.lte('date', options.endDate);
  if (options?.isFavorite !== undefined) query = query.eq('is_favorite', options.isFavorite);
  if (options?.limit) query = query.limit(options.limit);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function getJournalEntry(id: string): Promise<JournalEntry | null> {
  const { data, error } = await supabase
    .from('journal_entries')
    .select('*')
    .eq('id', id)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

export async function createJournalEntry(
  entry: Omit<JournalEntry, 'id' | 'user_id' | 'created_at' | 'updated_at'>
): Promise<JournalEntry> {
  const wordCount = entry.content ? entry.content.trim().split(/\s+/).filter(Boolean).length : 0;

  const { data, error } = await supabase
    .from('journal_entries')
    .insert([{
      ...entry,
      user_id: SINGLE_USER_ID,
      word_count: wordCount,
    }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateJournalEntry(
  id: string,
  updates: Partial<JournalEntry>
): Promise<JournalEntry> {
  // Recalculate word count if content is being updated
  if (updates.content) {
    updates.word_count = updates.content.trim().split(/\s+/).filter(Boolean).length;
  }

  const { data, error } = await supabase
    .from('journal_entries')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteJournalEntry(id: string): Promise<void> {
  const { error } = await supabase.from('journal_entries').delete().eq('id', id);
  if (error) throw error;
}

export async function toggleJournalFavorite(id: string, isFavorite: boolean): Promise<JournalEntry> {
  return updateJournalEntry(id, { is_favorite: isFavorite });
}
