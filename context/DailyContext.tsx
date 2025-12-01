/**
 * ZENITH - Daily Context
 * Provides daily date management, midnight refresh, and day-change detection
 * Ensures all components refresh when a new day starts (12:00 AM)
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';

import {
  getMillisecondsUntilMidnight,
  getTodayDate,
  getYesterdayDate,
  getUserTimezone,
  hasNewDayStarted,
  setLastActiveDate,
} from '@/lib/daily.service';

// Context value type
interface DailyContextValue {
  // Current dates
  today: string;
  yesterday: string;
  timezone: string;

  // State
  isNewDay: boolean;
  lastRefreshTime: Date | null;

  // Functions
  refreshDaily: () => Promise<void>;
  registerRefreshCallback: (id: string, callback: () => void) => void;
  unregisterRefreshCallback: (id: string) => void;

  // Utilities
  isToday: (date: string) => boolean;
  isYesterday: (date: string) => boolean;
}

// Create context
const DailyContext = createContext<DailyContextValue | null>(null);

// Storage key for last refresh
const LAST_REFRESH_KEY = 'zenith_last_daily_refresh';

export const DailyProvider = ({ children }: { children: React.ReactNode }) => {
  const [timezone, setTimezone] = useState<string>('UTC');
  const [today, setToday] = useState<string>(() => getTodayDate());
  const [yesterday, setYesterday] = useState<string>(() => getYesterdayDate());
  const [isNewDay, setIsNewDay] = useState(false);
  const [lastRefreshTime, setLastRefreshTime] = useState<Date | null>(null);

  // Store refresh callbacks from various hooks/components
  const refreshCallbacks = useRef<Map<string, () => void>>(new Map());
  const midnightTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Initialize timezone
  useEffect(() => {
    const init = async () => {
      const tz = await getUserTimezone();
      setTimezone(tz);
      setToday(getTodayDate(tz));
      setYesterday(getYesterdayDate(tz));

      // Check if new day started since last app use
      const newDay = await hasNewDayStarted(tz);
      if (newDay) {
        setIsNewDay(true);
        // Trigger refresh for all registered callbacks
        triggerAllRefreshCallbacks();
      }

      // Update last active date
      await setLastActiveDate(getTodayDate(tz));
    };

    init();
  }, []);

  // Schedule midnight refresh
  const scheduleMidnightRefresh = useCallback(() => {
    if (midnightTimer.current) {
      clearTimeout(midnightTimer.current);
    }

    const msUntilMidnight = getMillisecondsUntilMidnight(timezone);

    // Schedule callback for midnight + 1 second buffer
    midnightTimer.current = setTimeout(async () => {
      console.log('[DailyContext] Midnight reached - refreshing daily data');

      // Update dates
      const newToday = getTodayDate(timezone);
      const newYesterday = getYesterdayDate(timezone);
      setToday(newToday);
      setYesterday(newYesterday);
      setIsNewDay(true);

      // Update last active date
      await setLastActiveDate(newToday);

      // Trigger all refresh callbacks
      triggerAllRefreshCallbacks();

      // Save refresh time
      setLastRefreshTime(new Date());
      await AsyncStorage.setItem(LAST_REFRESH_KEY, new Date().toISOString());

      // Schedule next midnight refresh
      scheduleMidnightRefresh();
    }, msUntilMidnight + 1000);

    console.log(
      `[DailyContext] Midnight refresh scheduled in ${Math.round(msUntilMidnight / 1000 / 60)} minutes`
    );
  }, [timezone]);

  // Set up midnight timer
  useEffect(() => {
    scheduleMidnightRefresh();

    return () => {
      if (midnightTimer.current) {
        clearTimeout(midnightTimer.current);
      }
    };
  }, [scheduleMidnightRefresh]);

  // Handle app state changes (coming back from background)
  useEffect(() => {
    const handleAppStateChange = async (nextAppState: AppStateStatus) => {
      if (nextAppState === 'active') {
        // Check if day changed while app was in background
        const newDay = await hasNewDayStarted(timezone);
        if (newDay) {
          console.log('[DailyContext] New day detected on app resume');
          const newToday = getTodayDate(timezone);
          const newYesterday = getYesterdayDate(timezone);
          setToday(newToday);
          setYesterday(newYesterday);
          setIsNewDay(true);

          // Trigger all refresh callbacks
          triggerAllRefreshCallbacks();

          // Reschedule midnight refresh
          scheduleMidnightRefresh();
        }
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription?.remove();
  }, [timezone, scheduleMidnightRefresh]);

  // Trigger all registered refresh callbacks
  const triggerAllRefreshCallbacks = useCallback(() => {
    console.log(`[DailyContext] Triggering ${refreshCallbacks.current.size} refresh callbacks`);
    refreshCallbacks.current.forEach((callback, id) => {
      try {
        callback();
        console.log(`[DailyContext] Refreshed: ${id}`);
      } catch (error) {
        console.warn(`[DailyContext] Failed to refresh ${id}:`, error);
      }
    });
  }, []);

  // Manual refresh function
  const refreshDaily = useCallback(async () => {
    const newToday = getTodayDate(timezone);
    const newYesterday = getYesterdayDate(timezone);
    setToday(newToday);
    setYesterday(newYesterday);
    setIsNewDay(false);
    setLastRefreshTime(new Date());

    await setLastActiveDate(newToday);
    await AsyncStorage.setItem(LAST_REFRESH_KEY, new Date().toISOString());

    triggerAllRefreshCallbacks();
  }, [timezone, triggerAllRefreshCallbacks]);

  // Register a refresh callback
  const registerRefreshCallback = useCallback((id: string, callback: () => void) => {
    refreshCallbacks.current.set(id, callback);
  }, []);

  // Unregister a refresh callback
  const unregisterRefreshCallback = useCallback((id: string) => {
    refreshCallbacks.current.delete(id);
  }, []);

  // Check if a date is today
  const checkIsToday = useCallback(
    (date: string) => date === today,
    [today]
  );

  // Check if a date is yesterday
  const checkIsYesterday = useCallback(
    (date: string) => date === yesterday,
    [yesterday]
  );

  const value: DailyContextValue = {
    today,
    yesterday,
    timezone,
    isNewDay,
    lastRefreshTime,
    refreshDaily,
    registerRefreshCallback,
    unregisterRefreshCallback,
    isToday: checkIsToday,
    isYesterday: checkIsYesterday,
  };

  return (
    <DailyContext.Provider value={value}>
      {children}
    </DailyContext.Provider>
  );
};

// Custom hook to use daily context
export const useDaily = (): DailyContextValue => {
  const context = useContext(DailyContext);
  if (!context) {
    throw new Error('useDaily must be used within a DailyProvider');
  }
  return context;
};

// Hook to register for daily refresh
export const useDailyRefresh = (id: string, callback: () => void) => {
  const { registerRefreshCallback, unregisterRefreshCallback } = useDaily();

  useEffect(() => {
    registerRefreshCallback(id, callback);
    return () => unregisterRefreshCallback(id);
  }, [id, callback, registerRefreshCallback, unregisterRefreshCallback]);
};
