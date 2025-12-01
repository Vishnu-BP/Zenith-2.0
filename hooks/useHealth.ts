/**
 * ZENITH - Health Hooks
 * React hooks for health tracking, asthma management, and medical records
 * Simplified for single-user (no auth token needed)
 */

import { useCallback, useEffect, useState } from 'react';

import { getTodayDate } from '@/lib/daily.service';

import {
  AsthmaLog,
  AsthmaMedication,
  AsthmaTrigger,
  DoctorContact,
  JournalEntry,
  KnownAllergen,
  MedicalRecord,
  MedicalRecordType,
  MedicationDose,
  MentalHealth,
  MoodEntry,
  PhysicalHealth,
  RecoveryEntry,
} from '@/lib/database.types';
import {
  createAsthmaLog,
  createAsthmaMedication,
  createAsthmaTrigger,
  createDoctorContact,
  createJournalEntry,
  createKnownAllergen,
  createMedicalRecord,
  createMoodEntry,
  createOrUpdateMentalHealth,
  createOrUpdatePhysicalHealth,
  createRecoveryEntry,
  deleteAsthmaLog,
  deleteAsthmaMedication,
  deleteAsthmaTrigger,
  deleteDoctorContact,
  deleteJournalEntry,
  deleteKnownAllergen,
  deleteMedicalRecord,
  deleteRecoveryEntry,
  getAsthmaLogs,
  getAsthmaMedications,
  getAsthmaStats,
  getAsthmaTriggers,
  getDoctorContacts,
  getHealthSummary,
  getJournalEntries,
  getKnownAllergens,
  getMedicalRecords,
  getMedicationDoses,
  getMentalHealthByDate,
  getMentalHealthLogs,
  getMoodEntries,
  getPhysicalHealthByDate,
  getPhysicalHealthLogs,
  getRecoveryEntries,
  getRecoveryStreak,
  logMedicationDose,
  toggleJournalFavorite,
  updateAsthmaMedication,
  updateJournalEntry,
  updateRecoveryEntry,
} from '@/lib/health.service';

// =============================================================================
// PHYSICAL HEALTH HOOKS
// =============================================================================

export function usePhysicalHealthLogs(options?: { startDate?: string; endDate?: string; limit?: number }) {
  const [logs, setLogs] = useState<PhysicalHealth[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getPhysicalHealthLogs(options);
      setLogs(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load physical health logs'));
    } finally {
      setIsLoading(false);
    }
  }, [options?.startDate, options?.endDate, options?.limit]);

  useEffect(() => {
    refresh();
  }, []);

  return { logs, isLoading, error, refresh };
}

export function usePhysicalHealth(date?: string) {
  const targetDate = date || getTodayDate();
  const [data, setData] = useState<PhysicalHealth | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const result = await getPhysicalHealthByDate(targetDate);
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load physical health'));
    } finally {
      setIsLoading(false);
    }
  }, [targetDate]);

  const save = useCallback(
    async (log: Omit<PhysicalHealth, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
      try {
        const saved = await createOrUpdatePhysicalHealth(log);
        setData(saved);
        return saved;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to save physical health'));
        return null;
      }
    },
    []
  );

  useEffect(() => {
    refresh();
  }, []);

  return { data, isLoading, error, refresh, save };
}

// =============================================================================
// MENTAL HEALTH HOOKS
// =============================================================================

export function useMentalHealthLogs(options?: { startDate?: string; endDate?: string; limit?: number }) {
  const [logs, setLogs] = useState<MentalHealth[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getMentalHealthLogs(options);
      setLogs(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load mental health logs'));
    } finally {
      setIsLoading(false);
    }
  }, [options?.startDate, options?.endDate, options?.limit]);

  useEffect(() => {
    refresh();
  }, []);

  return { logs, isLoading, error, refresh };
}

export function useMentalHealth(date?: string) {
  const targetDate = date || getTodayDate();
  const [data, setData] = useState<MentalHealth | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const result = await getMentalHealthByDate(targetDate);
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load mental health'));
    } finally {
      setIsLoading(false);
    }
  }, [targetDate]);

  const save = useCallback(
    async (log: Omit<MentalHealth, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
      try {
        const saved = await createOrUpdateMentalHealth(log);
        setData(saved);
        return saved;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to save mental health'));
        return null;
      }
    },
    []
  );

  useEffect(() => {
    refresh();
  }, []);

  return { data, isLoading, error, refresh, save };
}

// =============================================================================
// ASTHMA HOOKS
// =============================================================================

export function useAsthmaLogs(options?: { startDate?: string; endDate?: string; limit?: number }) {
  const [logs, setLogs] = useState<AsthmaLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getAsthmaLogs(options);
      setLogs(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load asthma logs'));
    } finally {
      setIsLoading(false);
    }
  }, [options?.startDate, options?.endDate, options?.limit]);

  const create = useCallback(
    async (log: Omit<AsthmaLog, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
      try {
        const created = await createAsthmaLog(log);
        setLogs((prev) => [created, ...prev]);
        return created;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to create asthma log'));
        return null;
      }
    },
    []
  );

  const remove = useCallback(async (id: string) => {
    try {
      await deleteAsthmaLog(id);
      setLogs((prev) => prev.filter((l) => l.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to delete asthma log'));
    }
  }, []);

  useEffect(() => {
    refresh();
  }, []);

  return { logs, isLoading, error, refresh, create, remove };
}

export function useAsthmaStats(days: number = 30) {
  const [stats, setStats] = useState<{
    totalLogs: number;
    severityBreakdown: { mild: number; moderate: number; severe: number };
    avgRescueInhalerPuffs: number;
    topTriggers: string[];
    topSymptoms: string[];
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getAsthmaStats(days);
      setStats(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load asthma stats'));
    } finally {
      setIsLoading(false);
    }
  }, [days]);

  useEffect(() => {
    refresh();
  }, []);

  return { stats, isLoading, error, refresh };
}

export function useAsthmaTriggers() {
  const [triggers, setTriggers] = useState<AsthmaTrigger[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getAsthmaTriggers();
      setTriggers(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load triggers'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const create = useCallback(
    async (trigger: Omit<AsthmaTrigger, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
      try {
        const created = await createAsthmaTrigger(trigger);
        setTriggers((prev) => [...prev, created]);
        return created;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to create trigger'));
        return null;
      }
    },
    []
  );

  const remove = useCallback(async (id: string) => {
    try {
      await deleteAsthmaTrigger(id);
      setTriggers((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to delete trigger'));
    }
  }, []);

  useEffect(() => {
    refresh();
  }, []);

  return { triggers, isLoading, error, refresh, create, remove };
}

export function useAsthmaMedications(activeOnly: boolean = false) {
  const [medications, setMedications] = useState<AsthmaMedication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getAsthmaMedications(activeOnly);
      setMedications(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load medications'));
    } finally {
      setIsLoading(false);
    }
  }, [activeOnly]);

  const create = useCallback(
    async (medication: Omit<AsthmaMedication, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
      try {
        const created = await createAsthmaMedication(medication);
        setMedications((prev) => [...prev, created]);
        return created;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to create medication'));
        return null;
      }
    },
    []
  );

  const update = useCallback(
    async (id: string, updates: Partial<AsthmaMedication>) => {
      try {
        const updated = await updateAsthmaMedication(id, updates);
        setMedications((prev) => prev.map((m) => (m.id === id ? updated : m)));
        return updated;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to update medication'));
        return null;
      }
    },
    []
  );

  const remove = useCallback(async (id: string) => {
    try {
      await deleteAsthmaMedication(id);
      setMedications((prev) => prev.filter((m) => m.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to delete medication'));
    }
  }, []);

  useEffect(() => {
    refresh();
  }, []);

  return { medications, isLoading, error, refresh, create, update, remove };
}

export function useMedicationDoses(options?: { medicationId?: string; limit?: number }) {
  const [doses, setDoses] = useState<MedicationDose[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getMedicationDoses(options);
      setDoses(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load medication doses'));
    } finally {
      setIsLoading(false);
    }
  }, [options?.medicationId, options?.limit]);

  const logDose = useCallback(
    async (dose: Omit<MedicationDose, 'id' | 'user_id' | 'created_at'>) => {
      try {
        const created = await logMedicationDose(dose);
        setDoses((prev) => [created, ...prev]);
        return created;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to log dose'));
        return null;
      }
    },
    []
  );

  useEffect(() => {
    refresh();
  }, []);

  return { doses, isLoading, error, refresh, logDose };
}

export function useKnownAllergens() {
  const [allergens, setAllergens] = useState<KnownAllergen[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getKnownAllergens();
      setAllergens(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load allergens'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const create = useCallback(
    async (allergen: Omit<KnownAllergen, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
      try {
        const created = await createKnownAllergen(allergen);
        setAllergens((prev) => [...prev, created]);
        return created;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to create allergen'));
        return null;
      }
    },
    []
  );

  const remove = useCallback(async (id: string) => {
    try {
      await deleteKnownAllergen(id);
      setAllergens((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to delete allergen'));
    }
  }, []);

  useEffect(() => {
    refresh();
  }, []);

  return { allergens, isLoading, error, refresh, create, remove };
}

// =============================================================================
// MEDICAL RECORDS HOOKS
// =============================================================================

export function useMedicalRecords(type?: MedicalRecordType) {
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getMedicalRecords({ type });
      setRecords(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load medical records'));
    } finally {
      setIsLoading(false);
    }
  }, [type]);

  const create = useCallback(
    async (record: Omit<MedicalRecord, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
      try {
        const created = await createMedicalRecord(record);
        setRecords((prev) => [created, ...prev]);
        return created;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to create record'));
        return null;
      }
    },
    []
  );

  const remove = useCallback(async (id: string) => {
    try {
      await deleteMedicalRecord(id);
      setRecords((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to delete record'));
    }
  }, []);

  useEffect(() => {
    refresh();
  }, []);

  return { records, isLoading, error, refresh, create, remove };
}

export function useDoctorContacts() {
  const [contacts, setContacts] = useState<DoctorContact[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getDoctorContacts();
      setContacts(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load doctor contacts'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  const create = useCallback(
    async (contact: Omit<DoctorContact, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
      try {
        const created = await createDoctorContact(contact);
        setContacts((prev) => [...prev, created]);
        return created;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to create contact'));
        return null;
      }
    },
    []
  );

  const remove = useCallback(async (id: string) => {
    try {
      await deleteDoctorContact(id);
      setContacts((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to delete contact'));
    }
  }, []);

  useEffect(() => {
    refresh();
  }, []);

  return { contacts, isLoading, error, refresh, create, remove };
}

// =============================================================================
// HEALTH SUMMARY HOOK
// =============================================================================

export function useHealthSummary() {
  const [summary, setSummary] = useState<{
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
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      // Use getTodayDate() for timezone-aware date calculation
      const today = getTodayDate();
      const data = await getHealthSummary(today);
      setSummary(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load health summary'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, []);

  return { summary, isLoading, error, refresh };
}

// =============================================================================
// JOURNAL ENTRIES HOOKS
// =============================================================================

export function useJournalEntries(options?: {
  startDate?: string;
  endDate?: string;
  limit?: number;
  isFavorite?: boolean;
}) {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getJournalEntries(options);
      setEntries(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load journal entries'));
    } finally {
      setIsLoading(false);
    }
  }, [options?.startDate, options?.endDate, options?.limit, options?.isFavorite]);

  const create = useCallback(
    async (entry: Omit<JournalEntry, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
      try {
        const created = await createJournalEntry(entry);
        setEntries((prev) => [created, ...prev]);
        return created;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to create journal entry'));
        return null;
      }
    },
    []
  );

  const update = useCallback(
    async (id: string, updates: Partial<JournalEntry>) => {
      try {
        const updated = await updateJournalEntry(id, updates);
        setEntries((prev) => prev.map((e) => (e.id === id ? updated : e)));
        return updated;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to update journal entry'));
        return null;
      }
    },
    []
  );

  const remove = useCallback(async (id: string) => {
    try {
      await deleteJournalEntry(id);
      setEntries((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to delete journal entry'));
    }
  }, []);

  const toggleFavorite = useCallback(async (id: string, isFavorite: boolean) => {
    try {
      const updated = await toggleJournalFavorite(id, isFavorite);
      setEntries((prev) => prev.map((e) => (e.id === id ? updated : e)));
      return updated;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to toggle favorite'));
      return null;
    }
  }, []);

  useEffect(() => {
    refresh();
  }, []);

  return { entries, isLoading, error, refresh, create, update, remove, toggleFavorite };
}

// =============================================================================
// RECOVERY ENTRIES HOOKS
// =============================================================================

export function useRecoveryEntries(options?: {
  startDate?: string;
  endDate?: string;
  entryType?: 'urge' | 'relapse';
  limit?: number;
}) {
  const [entries, setEntries] = useState<RecoveryEntry[]>([]);
  const [streak, setStreak] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const [data, currentStreak] = await Promise.all([
        getRecoveryEntries(options),
        getRecoveryStreak(),
      ]);
      setEntries(data);
      setStreak(currentStreak);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load recovery entries'));
    } finally {
      setIsLoading(false);
    }
  }, [options?.startDate, options?.endDate, options?.entryType, options?.limit]);

  const create = useCallback(
    async (entry: Omit<RecoveryEntry, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
      try {
        const created = await createRecoveryEntry(entry);
        setEntries((prev) => [created, ...prev]);
        // Refresh streak after creating entry
        const newStreak = await getRecoveryStreak();
        setStreak(newStreak);
        return created;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to create recovery entry'));
        return null;
      }
    },
    []
  );

  const update = useCallback(
    async (id: string, updates: Partial<RecoveryEntry>) => {
      try {
        const updated = await updateRecoveryEntry(id, updates);
        setEntries((prev) => prev.map((e) => (e.id === id ? updated : e)));
        return updated;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to update recovery entry'));
        return null;
      }
    },
    []
  );

  const remove = useCallback(async (id: string) => {
    try {
      await deleteRecoveryEntry(id);
      setEntries((prev) => prev.filter((e) => e.id !== id));
      // Refresh streak after deleting
      const newStreak = await getRecoveryStreak();
      setStreak(newStreak);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to delete recovery entry'));
    }
  }, []);

  useEffect(() => {
    refresh();
  }, []);

  return { entries, streak, isLoading, error, refresh, create, update, remove };
}

// =============================================================================
// MOOD ENTRIES HOOKS
// =============================================================================

export function useMoodEntries(options?: {
  startDate?: string;
  endDate?: string;
  limit?: number;
}) {
  const [entries, setEntries] = useState<MoodEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getMoodEntries(options);
      setEntries(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load mood entries'));
    } finally {
      setIsLoading(false);
    }
  }, [options?.startDate, options?.endDate, options?.limit]);

  const create = useCallback(
    async (entry: Omit<MoodEntry, 'id' | 'user_id' | 'created_at'>) => {
      try {
        const created = await createMoodEntry(entry);
        setEntries((prev) => [created, ...prev]);
        return created;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to create mood entry'));
        return null;
      }
    },
    []
  );

  // Get today's mood entry
  const todayEntry = entries.find(
    (e) => e.date === new Date().toISOString().split('T')[0]
  );

  useEffect(() => {
    refresh();
  }, []);

  return { entries, todayEntry, isLoading, error, refresh, create };
}
