/**
 * ZENITH - Daily Data Service
 * Handles timezone-aware date calculations and midnight refresh logic
 * Ensures daily data is properly stored and fresh entries are created each day
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

// Storage keys
const LAST_ACTIVE_DATE_KEY = 'zenith_last_active_date';
const USER_TIMEZONE_KEY = 'zenith_user_timezone';

/**
 * Get user's timezone from storage or detect from device
 */
export async function getUserTimezone(): Promise<string> {
  try {
    const stored = await AsyncStorage.getItem(USER_TIMEZONE_KEY);
    if (stored) return stored;

    // Detect from device
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    await AsyncStorage.setItem(USER_TIMEZONE_KEY, timezone);
    return timezone;
  } catch {
    return 'UTC';
  }
}

/**
 * Get today's date string (YYYY-MM-DD) in user's timezone
 */
export function getTodayDate(timezone?: string): string {
  const now = new Date();

  if (timezone) {
    try {
      // Format date in the specified timezone
      const formatter = new Intl.DateTimeFormat('en-CA', {
        timeZone: timezone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      });
      return formatter.format(now);
    } catch {
      // Fallback to local date
    }
  }

  // Default: use local device date
  return now.toISOString().split('T')[0];
}

/**
 * Get yesterday's date string (YYYY-MM-DD) in user's timezone
 */
export function getYesterdayDate(timezone?: string): string {
  const now = new Date();
  now.setDate(now.getDate() - 1);

  if (timezone) {
    try {
      const formatter = new Intl.DateTimeFormat('en-CA', {
        timeZone: timezone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      });
      return formatter.format(now);
    } catch {
      // Fallback
    }
  }

  return now.toISOString().split('T')[0];
}

/**
 * Get a date string for N days ago
 */
export function getDateDaysAgo(days: number, timezone?: string): string {
  const now = new Date();
  now.setDate(now.getDate() - days);

  if (timezone) {
    try {
      const formatter = new Intl.DateTimeFormat('en-CA', {
        timeZone: timezone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      });
      return formatter.format(now);
    } catch {
      // Fallback
    }
  }

  return now.toISOString().split('T')[0];
}

/**
 * Get the start of the current week (Monday)
 */
export function getWeekStartDate(timezone?: string): string {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1); // Adjust for Sunday
  now.setDate(diff);

  if (timezone) {
    try {
      const formatter = new Intl.DateTimeFormat('en-CA', {
        timeZone: timezone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      });
      return formatter.format(now);
    } catch {
      // Fallback
    }
  }

  return now.toISOString().split('T')[0];
}

/**
 * Check if a date string is today
 */
export function isToday(dateStr: string, timezone?: string): boolean {
  return dateStr === getTodayDate(timezone);
}

/**
 * Check if a date string is yesterday
 */
export function isYesterday(dateStr: string, timezone?: string): boolean {
  return dateStr === getYesterdayDate(timezone);
}

/**
 * Check if a date string is in the past (before today)
 */
export function isPastDate(dateStr: string, timezone?: string): boolean {
  return dateStr < getTodayDate(timezone);
}

/**
 * Get milliseconds until midnight in user's timezone
 */
export function getMillisecondsUntilMidnight(timezone?: string): number {
  const now = new Date();

  if (timezone) {
    try {
      // Get current time in timezone
      const formatter = new Intl.DateTimeFormat('en-US', {
        timeZone: timezone,
        hour: 'numeric',
        minute: 'numeric',
        second: 'numeric',
        hour12: false,
      });
      const parts = formatter.formatToParts(now);
      const hours = parseInt(parts.find((p) => p.type === 'hour')?.value || '0');
      const minutes = parseInt(parts.find((p) => p.type === 'minute')?.value || '0');
      const seconds = parseInt(parts.find((p) => p.type === 'second')?.value || '0');

      // Calculate ms until midnight
      const msUntilMidnight =
        (24 - hours - 1) * 60 * 60 * 1000 +
        (60 - minutes - 1) * 60 * 1000 +
        (60 - seconds) * 1000;

      return msUntilMidnight;
    } catch {
      // Fallback
    }
  }

  // Default: use local time
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  return midnight.getTime() - now.getTime();
}

/**
 * Store the last active date
 */
export async function setLastActiveDate(date: string): Promise<void> {
  try {
    await AsyncStorage.setItem(LAST_ACTIVE_DATE_KEY, date);
  } catch (error) {
    console.warn('Failed to store last active date:', error);
  }
}

/**
 * Get the last active date
 */
export async function getLastActiveDate(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(LAST_ACTIVE_DATE_KEY);
  } catch {
    return null;
  }
}

/**
 * Check if we've crossed midnight since last activity
 * Returns true if a new day has started
 */
export async function hasNewDayStarted(timezone?: string): Promise<boolean> {
  const lastDate = await getLastActiveDate();
  const today = getTodayDate(timezone);

  if (!lastDate) {
    // First time - save today's date
    await setLastActiveDate(today);
    return false;
  }

  if (lastDate !== today) {
    // New day has started
    await setLastActiveDate(today);
    return true;
  }

  return false;
}

/**
 * Get date range for the last N days
 */
export function getDateRange(
  days: number,
  timezone?: string
): { startDate: string; endDate: string } {
  return {
    startDate: getDateDaysAgo(days - 1, timezone),
    endDate: getTodayDate(timezone),
  };
}

/**
 * Format a date for display
 */
export function formatDateForDisplay(
  dateStr: string,
  options: Intl.DateTimeFormatOptions = {}
): string {
  const date = new Date(dateStr + 'T00:00:00');
  const defaultOptions: Intl.DateTimeFormatOptions = {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  };
  return date.toLocaleDateString('en-US', { ...defaultOptions, ...options });
}

/**
 * Get relative day label (Today, Yesterday, or formatted date)
 */
export function getRelativeDayLabel(dateStr: string, timezone?: string): string {
  if (isToday(dateStr, timezone)) return 'Today';
  if (isYesterday(dateStr, timezone)) return 'Yesterday';
  return formatDateForDisplay(dateStr);
}

/**
 * Parse a date string and return date parts
 */
export function parseDateString(dateStr: string): {
  year: number;
  month: number;
  day: number;
} {
  const [year, month, day] = dateStr.split('-').map(Number);
  return { year, month, day };
}

/**
 * Calculate days between two date strings
 */
export function daysBetween(startDate: string, endDate: string): number {
  const start = new Date(startDate + 'T00:00:00');
  const end = new Date(endDate + 'T00:00:00');
  const diffTime = Math.abs(end.getTime() - start.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

/**
 * Get current time string (HH:MM:SS)
 */
export function getCurrentTime(timezone?: string): string {
  const now = new Date();

  if (timezone) {
    try {
      const formatter = new Intl.DateTimeFormat('en-GB', {
        timeZone: timezone,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      });
      return formatter.format(now);
    } catch {
      // Fallback
    }
  }

  return now.toTimeString().split(' ')[0];
}

/**
 * DailyDataManager - Class for managing daily data lifecycle
 */
export class DailyDataManager {
  private timezone: string;
  private midnightCallback?: () => void;
  private midnightTimer?: ReturnType<typeof setTimeout>;

  constructor(timezone: string = 'UTC') {
    this.timezone = timezone;
  }

  /**
   * Set the callback to run at midnight
   */
  onMidnight(callback: () => void): void {
    this.midnightCallback = callback;
    this.scheduleMidnightCallback();
  }

  /**
   * Schedule the midnight callback
   */
  private scheduleMidnightCallback(): void {
    if (this.midnightTimer) {
      clearTimeout(this.midnightTimer);
    }

    const msUntilMidnight = getMillisecondsUntilMidnight(this.timezone);

    // Add a small buffer (1 second) to ensure we're past midnight
    this.midnightTimer = setTimeout(() => {
      if (this.midnightCallback) {
        this.midnightCallback();
      }
      // Schedule the next midnight callback
      this.scheduleMidnightCallback();
    }, msUntilMidnight + 1000);
  }

  /**
   * Get today's date
   */
  getToday(): string {
    return getTodayDate(this.timezone);
  }

  /**
   * Get yesterday's date
   */
  getYesterday(): string {
    return getYesterdayDate(this.timezone);
  }

  /**
   * Clean up timers
   */
  cleanup(): void {
    if (this.midnightTimer) {
      clearTimeout(this.midnightTimer);
    }
  }
}

// Default instance with device timezone
let defaultManager: DailyDataManager | null = null;

export async function getDefaultDailyManager(): Promise<DailyDataManager> {
  if (!defaultManager) {
    const timezone = await getUserTimezone();
    defaultManager = new DailyDataManager(timezone);
  }
  return defaultManager;
}
