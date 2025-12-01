/**
 * ZENITH - Relationships Hooks
 * React hooks for contact management and interaction tracking
 * Simplified for single-user (no auth token needed)
 */

import { useCallback, useEffect, useState } from 'react';

import {
  Contact,
  ImportantDate,
  ImportantDateType,
  Interaction,
  InteractionType,
  RelationshipType,
} from '@/lib/database.types';
import {
  createContact,
  createImportantDate,
  createInteraction,
  deleteContact,
  deleteImportantDate,
  deleteInteraction,
  getContactById,
  getContacts,
  getImportantDates,
  getInteractions,
  getRelationshipsSummary,
  toggleFavorite,
  updateContact,
  updateImportantDate,
} from '@/lib/relationships.service';

// =============================================================================
// CONTACTS HOOKS
// =============================================================================

export function useContacts(options?: {
  relationshipType?: RelationshipType;
  favoritesOnly?: boolean;
  limit?: number;
}) {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getContacts(options);
      setContacts(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load contacts'));
    } finally {
      setIsLoading(false);
    }
  }, [options?.relationshipType, options?.favoritesOnly, options?.limit]);

  const create = useCallback(
    async (contact: Omit<Contact, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
      try {
        const created = await createContact(contact);
        setContacts((prev) => [created, ...prev]);
        return created;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to create contact'));
        return null;
      }
    },
    []
  );

  const update = useCallback(
    async (id: string, updates: Partial<Contact>) => {
      try {
        const updated = await updateContact(id, updates);
        setContacts((prev) => prev.map((c) => (c.id === id ? updated : c)));
        return updated;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to update contact'));
        return null;
      }
    },
    []
  );

  const toggleFav = useCallback(
    async (id: string, isFavorite: boolean) => {
      try {
        const updated = await toggleFavorite(id, isFavorite);
        setContacts((prev) => prev.map((c) => (c.id === id ? updated : c)));
        return updated;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to toggle favorite'));
        return null;
      }
    },
    []
  );

  const remove = useCallback(async (id: string) => {
    try {
      await deleteContact(id);
      setContacts((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to delete contact'));
    }
  }, []);

  useEffect(() => {
    refresh();
  }, []);

  return { contacts, isLoading, error, refresh, create, update, toggleFav, remove };
}

export function useContact(id: string) {
  const [contact, setContact] = useState<Contact | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getContactById(id);
      setContact(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load contact'));
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  const update = useCallback(
    async (updates: Partial<Contact>) => {
      try {
        const updated = await updateContact(id, updates);
        setContact(updated);
        return updated;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to update contact'));
        return null;
      }
    },
    [id]
  );

  const remove = useCallback(async () => {
    try {
      await deleteContact(id);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to delete contact'));
      return false;
    }
  }, [id]);

  useEffect(() => {
    refresh();
  }, []);

  return { contact, isLoading, error, refresh, update, remove };
}

// =============================================================================
// INTERACTIONS HOOKS
// =============================================================================

export function useInteractions(options?: {
  contactId?: string;
  type?: InteractionType;
  limit?: number;
}) {
  const [interactions, setInteractions] = useState<Interaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getInteractions(options);
      setInteractions(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load interactions'));
    } finally {
      setIsLoading(false);
    }
  }, [options?.contactId, options?.type, options?.limit]);

  const create = useCallback(
    async (interaction: Omit<Interaction, 'id' | 'user_id' | 'created_at'>) => {
      try {
        const created = await createInteraction(interaction);
        setInteractions((prev) => [created, ...prev]);
        return created;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to create interaction'));
        return null;
      }
    },
    []
  );

  const remove = useCallback(async (id: string) => {
    try {
      await deleteInteraction(id);
      setInteractions((prev) => prev.filter((i) => i.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to delete interaction'));
    }
  }, []);

  useEffect(() => {
    refresh();
  }, []);

  return { interactions, isLoading, error, refresh, create, remove };
}

// =============================================================================
// IMPORTANT DATES HOOKS
// =============================================================================

export function useImportantDates(options?: {
  contactId?: string;
  type?: ImportantDateType;
  upcoming?: boolean;
}) {
  const [dates, setDates] = useState<ImportantDate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getImportantDates(options);
      setDates(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load dates'));
    } finally {
      setIsLoading(false);
    }
  }, [options?.contactId, options?.type, options?.upcoming]);

  const create = useCallback(
    async (date: Omit<ImportantDate, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
      try {
        const created = await createImportantDate(date);
        setDates((prev) => [...prev, created].sort((a, b) => a.date.localeCompare(b.date)));
        return created;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to create date'));
        return null;
      }
    },
    []
  );

  const update = useCallback(
    async (id: string, updates: Partial<ImportantDate>) => {
      try {
        const updated = await updateImportantDate(id, updates);
        setDates((prev) => prev.map((d) => (d.id === id ? updated : d)));
        return updated;
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to update date'));
        return null;
      }
    },
    []
  );

  const remove = useCallback(async (id: string) => {
    try {
      await deleteImportantDate(id);
      setDates((prev) => prev.filter((d) => d.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to delete date'));
    }
  }, []);

  useEffect(() => {
    refresh();
  }, []);

  return { dates, isLoading, error, refresh, create, update, remove };
}

// =============================================================================
// SUMMARY HOOK
// =============================================================================

export function useRelationshipsSummary() {
  const [summary, setSummary] = useState<{
    totalContacts: number;
    favoriteContacts: number;
    recentInteractions: Interaction[];
    upcomingDates: ImportantDate[];
    needsAttention: Contact[];
    byRelationshipType: Record<string, number>;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const refresh = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const data = await getRelationshipsSummary();
      setSummary(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to load summary'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, []);

  return { summary, isLoading, error, refresh };
}
