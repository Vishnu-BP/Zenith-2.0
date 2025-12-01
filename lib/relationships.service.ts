/**
 * ZENITH - Relationships Service
 * Supabase operations for contacts, interactions, and important dates
 * Simplified for single-user (no auth token needed)
 */

import { supabase, SINGLE_USER_ID } from './supabase';
import { Contact, ImportantDate, ImportantDateType, Interaction, InteractionType, RelationshipType } from './database.types';

// =============================================================================
// CONTACTS
// =============================================================================

export async function getContacts(options?: {
  relationshipType?: RelationshipType;
  favoritesOnly?: boolean;
  limit?: number;
}): Promise<Contact[]> {
  let query = supabase
    .from('contacts')
    .select('*')
    .order('is_favorite', { ascending: false })
    .order('name', { ascending: true });

  if (options?.relationshipType) query = query.eq('relationship_type', options.relationshipType);
  if (options?.favoritesOnly) query = query.eq('is_favorite', true);
  if (options?.limit) query = query.limit(options.limit);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function getContactById(id: string): Promise<Contact | null> {
  const { data, error } = await supabase.from('contacts').select('*').eq('id', id).single();
  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }
  return data;
}

export async function createContact(
  contact: Omit<Contact, 'id' | 'user_id' | 'created_at' | 'updated_at'>
): Promise<Contact> {
  const { data, error } = await supabase.from('contacts').insert([{ ...contact, user_id: SINGLE_USER_ID }]).select().single();
  if (error) throw error;
  return data;
}

export async function updateContact(id: string, updates: Partial<Contact>): Promise<Contact> {
  const { data, error } = await supabase
    .from('contacts')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteContact(id: string): Promise<void> {
  const { error } = await supabase.from('contacts').delete().eq('id', id);
  if (error) throw error;
}

export async function toggleFavorite(id: string, isFavorite: boolean): Promise<Contact> {
  return updateContact(id, { is_favorite: isFavorite });
}

// =============================================================================
// INTERACTIONS
// =============================================================================

export async function getInteractions(options?: {
  contactId?: string;
  type?: InteractionType;
  limit?: number;
}): Promise<Interaction[]> {
  let query = supabase.from('interactions').select('*').order('date', { ascending: false });

  if (options?.contactId) query = query.eq('contact_id', options.contactId);
  if (options?.type) query = query.eq('type', options.type);
  if (options?.limit) query = query.limit(options.limit);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function createInteraction(
  interaction: Omit<Interaction, 'id' | 'user_id' | 'created_at'>
): Promise<Interaction> {
  const { data, error } = await supabase.from('interactions').insert([{ ...interaction, user_id: SINGLE_USER_ID }]).select().single();
  if (error) throw error;

  // Update last_contact_date on the contact
  await supabase
    .from('contacts')
    .update({ last_contact_date: interaction.date, updated_at: new Date().toISOString() })
    .eq('id', interaction.contact_id);

  return data;
}

export async function deleteInteraction(id: string): Promise<void> {
  const { error } = await supabase.from('interactions').delete().eq('id', id);
  if (error) throw error;
}

// =============================================================================
// IMPORTANT DATES
// =============================================================================

export async function getImportantDates(options?: {
  contactId?: string;
  type?: ImportantDateType;
  upcoming?: boolean;
}): Promise<ImportantDate[]> {
  let query = supabase.from('important_dates').select('*').order('date', { ascending: true });

  if (options?.contactId) query = query.eq('contact_id', options.contactId);
  if (options?.type) query = query.eq('type', options.type);

  const { data, error } = await query;
  if (error) throw error;

  let dates = data || [];

  if (options?.upcoming) {
    const today = new Date();
    const thirtyDaysFromNow = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);

    dates = dates.filter((d) => {
      const dateObj = new Date(d.date);
      if (d.is_recurring) {
        const thisYearDate = new Date(today.getFullYear(), dateObj.getMonth(), dateObj.getDate());
        if (thisYearDate < today) thisYearDate.setFullYear(today.getFullYear() + 1);
        return thisYearDate <= thirtyDaysFromNow;
      }
      return dateObj >= today && dateObj <= thirtyDaysFromNow;
    });
  }

  return dates;
}

export async function createImportantDate(
  date: Omit<ImportantDate, 'id' | 'user_id' | 'created_at' | 'updated_at'>
): Promise<ImportantDate> {
  const { data, error } = await supabase.from('important_dates').insert([{ ...date, user_id: SINGLE_USER_ID }]).select().single();
  if (error) throw error;
  return data;
}

export async function updateImportantDate(id: string, updates: Partial<ImportantDate>): Promise<ImportantDate> {
  const { data, error } = await supabase
    .from('important_dates')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteImportantDate(id: string): Promise<void> {
  const { error } = await supabase.from('important_dates').delete().eq('id', id);
  if (error) throw error;
}

// =============================================================================
// SUMMARY & STATS
// =============================================================================

export async function getRelationshipsSummary(): Promise<{
  totalContacts: number;
  favoriteContacts: number;
  recentInteractions: Interaction[];
  upcomingDates: ImportantDate[];
  needsAttention: Contact[];
  byRelationshipType: Record<string, number>;
}> {
  const [contactsResult, interactionsResult, datesResult] = await Promise.all([
    supabase.from('contacts').select('*'),
    supabase.from('interactions').select('*').order('date', { ascending: false }).limit(10),
    supabase.from('important_dates').select('*').order('date', { ascending: true }),
  ]);

  if (contactsResult.error) throw contactsResult.error;
  if (interactionsResult.error) throw interactionsResult.error;
  if (datesResult.error) throw datesResult.error;

  const contacts = contactsResult.data || [];
  const interactions = interactionsResult.data || [];
  const dates = datesResult.data || [];

  const today = new Date();
  const needsAttention = contacts.filter((contact) => {
    if (!contact.contact_frequency_days || !contact.last_contact_date) return false;
    const lastContact = new Date(contact.last_contact_date);
    const daysSinceContact = Math.floor((today.getTime() - lastContact.getTime()) / (1000 * 60 * 60 * 24));
    return daysSinceContact > contact.contact_frequency_days;
  });

  const thirtyDaysFromNow = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
  const upcomingDates = dates.filter((d) => {
    const dateObj = new Date(d.date);
    if (d.is_recurring) {
      const thisYearDate = new Date(today.getFullYear(), dateObj.getMonth(), dateObj.getDate());
      if (thisYearDate < today) thisYearDate.setFullYear(today.getFullYear() + 1);
      return thisYearDate <= thirtyDaysFromNow;
    }
    return dateObj >= today && dateObj <= thirtyDaysFromNow;
  });

  const byRelationshipType: Record<string, number> = {};
  contacts.forEach((c) => {
    byRelationshipType[c.relationship_type] = (byRelationshipType[c.relationship_type] || 0) + 1;
  });

  return {
    totalContacts: contacts.length,
    favoriteContacts: contacts.filter((c) => c.is_favorite).length,
    recentInteractions: interactions.slice(0, 5),
    upcomingDates: upcomingDates.slice(0, 5),
    needsAttention: needsAttention.slice(0, 5),
    byRelationshipType,
  };
}
