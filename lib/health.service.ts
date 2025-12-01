/**
 * ZENITH - Health Service
 * Supabase operations for health tracking, asthma management, and medical records
 * Simplified for single-user (no auth token needed)
 */

import { supabase, SINGLE_USER_ID } from './supabase';
import {
  AsthmaLog,
  AsthmaMedication,
  AsthmaSeverity,
  AsthmaTrigger,
  DoctorContact,
  DoctorSpecialty,
  JournalEntry,
  KnownAllergen,
  MedicalRecord,
  MedicalRecordType,
  MedicationDose,
  MentalHealth,
  MoodEntry,
  PhysicalHealth,
  RecoveryEntry,
} from './database.types';

// =============================================================================
// PHYSICAL HEALTH
// =============================================================================

export async function getPhysicalHealthLogs(options?: {
  startDate?: string;
  endDate?: string;
  limit?: number;
}): Promise<PhysicalHealth[]> {
  let query = supabase
    .from('physical_health')
    .select('*')
    .order('date', { ascending: false });

  if (options?.startDate) query = query.gte('date', options.startDate);
  if (options?.endDate) query = query.lte('date', options.endDate);
  if (options?.limit) query = query.limit(options.limit);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function getPhysicalHealthByDate(date: string): Promise<PhysicalHealth | null> {
  const { data, error } = await supabase
    .from('physical_health')
    .select('*')
    .eq('date', date)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

export async function createOrUpdatePhysicalHealth(
  log: Omit<PhysicalHealth, 'id' | 'user_id' | 'created_at' | 'updated_at'>
): Promise<PhysicalHealth> {
  const existing = await getPhysicalHealthByDate(log.date);

  if (existing) {
    const { data, error } = await supabase
      .from('physical_health')
      .update(log)
      .eq('id', existing.id)
      .select()
      .single();

    if (error) throw error;
    return data;
  } else {
    const { data, error } = await supabase
      .from('physical_health')
      .insert([{ ...log, user_id: SINGLE_USER_ID }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }
}

// =============================================================================
// MENTAL HEALTH
// =============================================================================

export async function getMentalHealthLogs(options?: {
  startDate?: string;
  endDate?: string;
  limit?: number;
}): Promise<MentalHealth[]> {
  let query = supabase
    .from('mental_health')
    .select('*')
    .order('date', { ascending: false });

  if (options?.startDate) query = query.gte('date', options.startDate);
  if (options?.endDate) query = query.lte('date', options.endDate);
  if (options?.limit) query = query.limit(options.limit);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function getMentalHealthByDate(date: string): Promise<MentalHealth | null> {
  const { data, error } = await supabase
    .from('mental_health')
    .select('*')
    .eq('date', date)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

export async function createOrUpdateMentalHealth(
  log: Omit<MentalHealth, 'id' | 'user_id' | 'created_at' | 'updated_at'>
): Promise<MentalHealth> {
  const existing = await getMentalHealthByDate(log.date);

  if (existing) {
    const { data, error } = await supabase
      .from('mental_health')
      .update(log)
      .eq('id', existing.id)
      .select()
      .single();

    if (error) throw error;
    return data;
  } else {
    const { data, error } = await supabase
      .from('mental_health')
      .insert([{ ...log, user_id: SINGLE_USER_ID }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }
}

// =============================================================================
// ASTHMA LOGS
// =============================================================================

export async function getAsthmaLogs(options?: {
  startDate?: string;
  endDate?: string;
  limit?: number;
}): Promise<AsthmaLog[]> {
  let query = supabase
    .from('asthma_logs')
    .select('*')
    .order('date', { ascending: false })
    .order('time', { ascending: false });

  if (options?.startDate) query = query.gte('date', options.startDate);
  if (options?.endDate) query = query.lte('date', options.endDate);
  if (options?.limit) query = query.limit(options.limit);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function getAsthmaLog(id: string): Promise<AsthmaLog | null> {
  const { data, error } = await supabase
    .from('asthma_logs')
    .select('*')
    .eq('id', id)
    .single();

  if (error) throw error;
  return data;
}

export async function createAsthmaLog(
  log: Omit<AsthmaLog, 'id' | 'user_id' | 'created_at' | 'updated_at'>
): Promise<AsthmaLog> {
  const { data, error } = await supabase
    .from('asthma_logs')
    .insert([{ ...log, user_id: SINGLE_USER_ID }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateAsthmaLog(id: string, updates: Partial<AsthmaLog>): Promise<AsthmaLog> {
  const { data, error } = await supabase
    .from('asthma_logs')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteAsthmaLog(id: string): Promise<void> {
  const { error } = await supabase.from('asthma_logs').delete().eq('id', id);
  if (error) throw error;
}

export async function getAsthmaStats(days: number = 30): Promise<{
  totalLogs: number;
  severityBreakdown: { mild: number; moderate: number; severe: number };
  avgRescueInhalerPuffs: number;
  topTriggers: string[];
  topSymptoms: string[];
}> {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const logs = await getAsthmaLogs({
    startDate: startDate.toISOString().split('T')[0],
  });

  const severityBreakdown = { mild: 0, moderate: 0, severe: 0 };
  const triggerCounts: Record<string, number> = {};
  const symptomCounts: Record<string, number> = {};
  let totalPuffs = 0;

  logs.forEach((log) => {
    severityBreakdown[log.severity]++;
    totalPuffs += log.rescue_inhaler_puffs || 0;

    log.triggers?.forEach((t) => {
      triggerCounts[t] = (triggerCounts[t] || 0) + 1;
    });
    log.symptoms?.forEach((s) => {
      symptomCounts[s] = (symptomCounts[s] || 0) + 1;
    });
  });

  const topTriggers = Object.entries(triggerCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([trigger]) => trigger);

  const topSymptoms = Object.entries(symptomCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([symptom]) => symptom);

  return {
    totalLogs: logs.length,
    severityBreakdown,
    avgRescueInhalerPuffs: logs.length > 0 ? totalPuffs / logs.length : 0,
    topTriggers,
    topSymptoms,
  };
}

// =============================================================================
// ASTHMA TRIGGERS
// =============================================================================

export async function getAsthmaTriggers(): Promise<AsthmaTrigger[]> {
  const { data, error } = await supabase
    .from('asthma_triggers')
    .select('*')
    .order('severity', { ascending: false })
    .order('name');

  if (error) throw error;
  return data || [];
}

export async function createAsthmaTrigger(
  trigger: Omit<AsthmaTrigger, 'id' | 'user_id' | 'created_at' | 'updated_at'>
): Promise<AsthmaTrigger> {
  const { data, error } = await supabase
    .from('asthma_triggers')
    .insert([{ ...trigger, user_id: SINGLE_USER_ID }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteAsthmaTrigger(id: string): Promise<void> {
  const { error } = await supabase.from('asthma_triggers').delete().eq('id', id);
  if (error) throw error;
}

// =============================================================================
// ASTHMA MEDICATIONS
// =============================================================================

export async function getAsthmaMedications(activeOnly: boolean = false): Promise<AsthmaMedication[]> {
  let query = supabase
    .from('asthma_medications')
    .select('*')
    .order('is_active', { ascending: false })
    .order('name');

  if (activeOnly) query = query.eq('is_active', true);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function createAsthmaMedication(
  medication: Omit<AsthmaMedication, 'id' | 'user_id' | 'created_at' | 'updated_at'>
): Promise<AsthmaMedication> {
  const { data, error } = await supabase
    .from('asthma_medications')
    .insert([{ ...medication, user_id: SINGLE_USER_ID }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateAsthmaMedication(
  id: string,
  updates: Partial<AsthmaMedication>
): Promise<AsthmaMedication> {
  const { data, error } = await supabase
    .from('asthma_medications')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteAsthmaMedication(id: string): Promise<void> {
  const { error } = await supabase.from('asthma_medications').delete().eq('id', id);
  if (error) throw error;
}

// =============================================================================
// MEDICATION DOSES
// =============================================================================

export async function getMedicationDoses(options?: {
  medicationId?: string;
  startDate?: string;
  endDate?: string;
  limit?: number;
}): Promise<MedicationDose[]> {
  let query = supabase
    .from('medication_doses')
    .select('*, medication:asthma_medications(*)')
    .order('taken_at', { ascending: false });

  if (options?.medicationId) query = query.eq('medication_id', options.medicationId);
  if (options?.startDate) query = query.gte('taken_at', options.startDate);
  if (options?.endDate) query = query.lte('taken_at', options.endDate);
  if (options?.limit) query = query.limit(options.limit);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function logMedicationDose(
  dose: Omit<MedicationDose, 'id' | 'user_id' | 'created_at'>
): Promise<MedicationDose> {
  const { data, error } = await supabase
    .from('medication_doses')
    .insert([{ ...dose, user_id: SINGLE_USER_ID }])
    .select('*, medication:asthma_medications(*)')
    .single();

  if (error) throw error;
  return data;
}

// =============================================================================
// KNOWN ALLERGENS
// =============================================================================

export async function getKnownAllergens(): Promise<KnownAllergen[]> {
  const { data, error } = await supabase
    .from('known_allergens')
    .select('*')
    .order('severity', { ascending: false })
    .order('name');

  if (error) throw error;
  return data || [];
}

export async function createKnownAllergen(
  allergen: Omit<KnownAllergen, 'id' | 'user_id' | 'created_at' | 'updated_at'>
): Promise<KnownAllergen> {
  const { data, error } = await supabase
    .from('known_allergens')
    .insert([{ ...allergen, user_id: SINGLE_USER_ID }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteKnownAllergen(id: string): Promise<void> {
  const { error } = await supabase.from('known_allergens').delete().eq('id', id);
  if (error) throw error;
}

// =============================================================================
// MEDICAL RECORDS
// =============================================================================

export async function getMedicalRecords(options?: {
  type?: MedicalRecordType;
  limit?: number;
}): Promise<MedicalRecord[]> {
  let query = supabase
    .from('medical_records')
    .select('*')
    .order('date', { ascending: false });

  if (options?.type) query = query.eq('type', options.type);
  if (options?.limit) query = query.limit(options.limit);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function getMedicalRecord(id: string): Promise<MedicalRecord | null> {
  const { data, error } = await supabase
    .from('medical_records')
    .select('*')
    .eq('id', id)
    .single();

  if (error) throw error;
  return data;
}

export async function createMedicalRecord(
  record: Omit<MedicalRecord, 'id' | 'user_id' | 'created_at' | 'updated_at'>
): Promise<MedicalRecord> {
  const { data, error } = await supabase
    .from('medical_records')
    .insert([{ ...record, user_id: SINGLE_USER_ID }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateMedicalRecord(
  id: string,
  updates: Partial<MedicalRecord>
): Promise<MedicalRecord> {
  const { data, error } = await supabase
    .from('medical_records')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteMedicalRecord(id: string): Promise<void> {
  const { error } = await supabase.from('medical_records').delete().eq('id', id);
  if (error) throw error;
}

// =============================================================================
// DOCTOR CONTACTS
// =============================================================================

export async function getDoctorContacts(specialty?: DoctorSpecialty): Promise<DoctorContact[]> {
  let query = supabase
    .from('doctor_contacts')
    .select('*')
    .order('is_primary', { ascending: false })
    .order('name');

  if (specialty) query = query.eq('specialty', specialty);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function createDoctorContact(
  contact: Omit<DoctorContact, 'id' | 'user_id' | 'created_at' | 'updated_at'>
): Promise<DoctorContact> {
  const { data, error } = await supabase
    .from('doctor_contacts')
    .insert([{ ...contact, user_id: SINGLE_USER_ID }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateDoctorContact(
  id: string,
  updates: Partial<DoctorContact>
): Promise<DoctorContact> {
  const { data, error } = await supabase
    .from('doctor_contacts')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteDoctorContact(id: string): Promise<void> {
  const { error } = await supabase.from('doctor_contacts').delete().eq('id', id);
  if (error) throw error;
}

// =============================================================================
// HEALTH SUMMARY
// =============================================================================

export async function getHealthSummary(todayDate?: string): Promise<{
  todayPhysical: PhysicalHealth | null;
  todayMental: MentalHealth | null;
  recentAsthmaLogs: AsthmaLog[];
  activeMedications: AsthmaMedication[];
  asthmaStats: {
    totalLogs: number;
    severityBreakdown: { mild: number; moderate: number; severe: number };
    avgRescueInhalerPuffs: number;
    topTriggers: string[];
    topSymptoms: string[];
  };
  upcomingRecords: MedicalRecord[];
}> {
  const today = todayDate || new Date().toISOString().split('T')[0];

  const [
    todayPhysical,
    todayMental,
    recentAsthmaLogs,
    activeMedications,
    asthmaStats,
    upcomingRecords,
  ] = await Promise.all([
    getPhysicalHealthByDate(today),
    getMentalHealthByDate(today),
    getAsthmaLogs({ limit: 5 }),
    getAsthmaMedications(true),
    getAsthmaStats(30),
    getMedicalRecords({ limit: 5 }),
  ]);

  return {
    todayPhysical,
    todayMental,
    recentAsthmaLogs,
    activeMedications,
    asthmaStats,
    upcomingRecords,
  };
}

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

// =============================================================================
// MOOD ENTRIES
// =============================================================================

export async function getMoodEntries(options?: {
  startDate?: string;
  endDate?: string;
  limit?: number;
}): Promise<MoodEntry[]> {
  let query = supabase
    .from('mood_entries')
    .select('*')
    .order('date', { ascending: false })
    .order('time', { ascending: false });

  if (options?.startDate) query = query.gte('date', options.startDate);
  if (options?.endDate) query = query.lte('date', options.endDate);
  if (options?.limit) query = query.limit(options.limit);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function createMoodEntry(
  entry: Omit<MoodEntry, 'id' | 'user_id' | 'created_at'>
): Promise<MoodEntry> {
  const { data, error } = await supabase
    .from('mood_entries')
    .insert([{ ...entry, user_id: SINGLE_USER_ID }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

// =============================================================================
// RECOVERY ENTRIES
// =============================================================================

export async function getRecoveryEntries(options?: {
  startDate?: string;
  endDate?: string;
  entryType?: 'urge' | 'relapse';
  limit?: number;
}): Promise<RecoveryEntry[]> {
  let query = supabase
    .from('recovery_entries')
    .select('*')
    .order('date', { ascending: false })
    .order('time', { ascending: false });

  if (options?.startDate) query = query.gte('date', options.startDate);
  if (options?.endDate) query = query.lte('date', options.endDate);
  if (options?.entryType) query = query.eq('entry_type', options.entryType);
  if (options?.limit) query = query.limit(options.limit);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function getRecoveryEntry(id: string): Promise<RecoveryEntry | null> {
  const { data, error } = await supabase
    .from('recovery_entries')
    .select('*')
    .eq('id', id)
    .single();

  if (error && error.code !== 'PGRST116') throw error;
  return data;
}

export async function createRecoveryEntry(
  entry: Omit<RecoveryEntry, 'id' | 'user_id' | 'created_at' | 'updated_at'>
): Promise<RecoveryEntry> {
  const { data, error } = await supabase
    .from('recovery_entries')
    .insert([{ ...entry, user_id: SINGLE_USER_ID }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateRecoveryEntry(
  id: string,
  updates: Partial<RecoveryEntry>
): Promise<RecoveryEntry> {
  const { data, error } = await supabase
    .from('recovery_entries')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteRecoveryEntry(id: string): Promise<void> {
  const { error } = await supabase.from('recovery_entries').delete().eq('id', id);
  if (error) throw error;
}

export async function getRecoveryStreak(): Promise<number> {
  // Get all relapse entries to calculate streak
  const { data, error } = await supabase
    .from('recovery_entries')
    .select('date')
    .eq('entry_type', 'relapse')
    .order('date', { ascending: false });

  if (error) throw error;

  if (!data || data.length === 0) {
    // No relapses - calculate days since first entry or default to 0
    return 0;
  }

  // Get most recent relapse date
  const lastRelapseDate = new Date(data[0].date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  lastRelapseDate.setHours(0, 0, 0, 0);

  // Calculate days since last relapse
  const diffTime = today.getTime() - lastRelapseDate.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  return diffDays;
}
