/**
 * ZENITH - Notifications Service
 * Handle push notifications for birthday and important date reminders
 * Includes fallback for Expo Go (which doesn't support push notifications)
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { ImportantDate } from './database.types';
import { getImportantDates } from './relationships.service';

// Storage key for in-app reminders
const IN_APP_REMINDERS_KEY = 'zenith_in_app_reminders';

// Check if we're running in Expo Go (which doesn't support push notifications in SDK 53+)
const isExpoGo = Constants.appOwnership === 'expo';

// Configure notification handler (only if not in Expo Go)
if (!isExpoGo) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

// =============================================================================
// IN-APP REMINDER TYPES
// =============================================================================

export interface InAppReminder {
  id: string;
  title: string;
  body: string;
  type: 'birthday' | 'anniversary' | 'holiday' | 'milestone' | 'reminder' | 'other';
  date: string;
  eventDate: string;
  dismissed: boolean;
  importantDateId: string;
}

// =============================================================================
// PERMISSIONS
// =============================================================================

export async function requestNotificationPermissions(): Promise<boolean> {
  // Skip for Expo Go
  if (isExpoGo) {
    console.log('Running in Expo Go - push notifications not available, using in-app reminders');
    return false;
  }

  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.log('Notification permissions not granted');
      return false;
    }

    // Android specific channel setup
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('reminders', {
        name: 'Reminders',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#8B5CF6',
      });
    }

    return true;
  } catch (error) {
    console.log('Error requesting notification permissions:', error);
    return false;
  }
}

// =============================================================================
// IN-APP REMINDERS (Works in Expo Go)
// =============================================================================

/**
 * Get all in-app reminders
 */
export async function getInAppReminders(): Promise<InAppReminder[]> {
  try {
    const stored = await AsyncStorage.getItem(IN_APP_REMINDERS_KEY);
    if (!stored) return [];
    return JSON.parse(stored);
  } catch (error) {
    console.error('Error getting in-app reminders:', error);
    return [];
  }
}

/**
 * Save in-app reminders
 */
async function saveInAppReminders(reminders: InAppReminder[]): Promise<void> {
  try {
    await AsyncStorage.setItem(IN_APP_REMINDERS_KEY, JSON.stringify(reminders));
  } catch (error) {
    console.error('Error saving in-app reminders:', error);
  }
}

/**
 * Create an in-app reminder for an important date
 */
export async function createInAppReminder(
  importantDate: ImportantDate,
  contactName?: string
): Promise<InAppReminder | null> {
  try {
    // Calculate notification date (1 day before at 9:00 AM)
    const eventDate = new Date(importantDate.date);
    const notificationDate = new Date(eventDate);

    // Handle recurring dates
    if (importantDate.is_recurring) {
      const today = new Date();
      notificationDate.setFullYear(today.getFullYear());

      if (notificationDate < today) {
        notificationDate.setFullYear(today.getFullYear() + 1);
      }
    }

    // Set to 1 day before
    notificationDate.setDate(notificationDate.getDate() - 1);
    notificationDate.setHours(9, 0, 0, 0);

    // Build notification content
    let title = '';
    let body = '';

    switch (importantDate.type) {
      case 'birthday':
        title = '🎂 Birthday Tomorrow!';
        body = contactName
          ? `${contactName}'s birthday is tomorrow. Don't forget to wish them!`
          : `${importantDate.title} is tomorrow!`;
        break;
      case 'anniversary':
        title = '💕 Anniversary Tomorrow!';
        body = contactName
          ? `Your anniversary with ${contactName} is tomorrow.`
          : `${importantDate.title} is tomorrow!`;
        break;
      case 'milestone':
        title = '🎯 Milestone Tomorrow!';
        body = `${importantDate.title} is tomorrow.`;
        break;
      default:
        title = '📅 Reminder for Tomorrow';
        body = `${importantDate.title} is tomorrow.`;
    }

    const reminder: InAppReminder = {
      id: `reminder_${importantDate.id}_${Date.now()}`,
      title,
      body,
      type: importantDate.type,
      date: notificationDate.toISOString(),
      eventDate: eventDate.toISOString(),
      dismissed: false,
      importantDateId: importantDate.id,
    };

    // Save to storage
    const existing = await getInAppReminders();
    // Remove any existing reminder for this date
    const filtered = existing.filter((r) => r.importantDateId !== importantDate.id);
    await saveInAppReminders([...filtered, reminder]);

    return reminder;
  } catch (error) {
    console.error('Error creating in-app reminder:', error);
    return null;
  }
}

/**
 * Get active reminders that should be shown (not dismissed, date is today or past)
 */
export async function getActiveReminders(): Promise<InAppReminder[]> {
  const reminders = await getInAppReminders();
  const now = new Date();

  return reminders.filter((reminder) => {
    if (reminder.dismissed) return false;
    const reminderDate = new Date(reminder.date);
    // Show if reminder date is today or in the past (but event hasn't happened yet)
    const eventDate = new Date(reminder.eventDate);
    return reminderDate <= now && eventDate >= now;
  });
}

/**
 * Get upcoming reminders (for displaying in UI)
 */
export async function getUpcomingReminders(): Promise<InAppReminder[]> {
  const reminders = await getInAppReminders();
  const now = new Date();
  const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  return reminders
    .filter((reminder) => {
      const eventDate = new Date(reminder.eventDate);
      return eventDate >= now && eventDate <= thirtyDaysFromNow;
    })
    .sort((a, b) => new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime());
}

/**
 * Dismiss a reminder
 */
export async function dismissReminder(reminderId: string): Promise<void> {
  const reminders = await getInAppReminders();
  const updated = reminders.map((r) => (r.id === reminderId ? { ...r, dismissed: true } : r));
  await saveInAppReminders(updated);
}

/**
 * Clear old dismissed reminders (cleanup)
 */
export async function cleanupOldReminders(): Promise<void> {
  const reminders = await getInAppReminders();
  const now = new Date();

  // Keep only reminders where the event hasn't passed yet, or recent ones (last 7 days)
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  const filtered = reminders.filter((reminder) => {
    const eventDate = new Date(reminder.eventDate);
    return eventDate >= sevenDaysAgo;
  });

  await saveInAppReminders(filtered);
}

// =============================================================================
// PUSH NOTIFICATIONS (Development Build only)
// =============================================================================

/**
 * Schedule a push notification for an important date (1 day before)
 * Falls back to in-app reminder if push notifications aren't available
 */
export async function scheduleImportantDateReminder(
  importantDate: ImportantDate,
  contactName?: string
): Promise<string | null> {
  // Always create in-app reminder as backup
  await createInAppReminder(importantDate, contactName);

  // Skip push notification for Expo Go
  if (isExpoGo) {
    return null;
  }

  try {
    const hasPermission = await requestNotificationPermissions();
    if (!hasPermission) return null;

    // Calculate notification date (1 day before at 9:00 AM)
    const eventDate = new Date(importantDate.date);
    const notificationDate = new Date(eventDate);

    // Handle recurring dates
    if (importantDate.is_recurring) {
      const today = new Date();
      notificationDate.setFullYear(today.getFullYear());

      if (notificationDate < today) {
        notificationDate.setFullYear(today.getFullYear() + 1);
      }
    }

    // Set to 1 day before at 9:00 AM
    notificationDate.setDate(notificationDate.getDate() - 1);
    notificationDate.setHours(9, 0, 0, 0);

    // Don't schedule if the notification date is in the past
    if (notificationDate <= new Date()) {
      return null;
    }

    // Build notification content
    let title = '';
    let body = '';

    switch (importantDate.type) {
      case 'birthday':
        title = 'Birthday Tomorrow! 🎂';
        body = contactName
          ? `${contactName}'s birthday is tomorrow. Don't forget to wish them!`
          : `${importantDate.title} is tomorrow!`;
        break;
      case 'anniversary':
        title = 'Anniversary Tomorrow! 💕';
        body = contactName
          ? `Your anniversary with ${contactName} is tomorrow.`
          : `${importantDate.title} is tomorrow!`;
        break;
      case 'milestone':
        title = 'Milestone Tomorrow! 🎯';
        body = `${importantDate.title} is tomorrow.`;
        break;
      default:
        title = 'Reminder for Tomorrow 📅';
        body = `${importantDate.title} is tomorrow.`;
    }

    // Schedule the notification
    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data: { importantDateId: importantDate.id, type: importantDate.type },
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: notificationDate,
      },
    });

    return notificationId;
  } catch (error) {
    console.log('Push notification not available, using in-app reminder:', error);
    return null;
  }
}

/**
 * Cancel a scheduled notification
 */
export async function cancelNotification(notificationId: string): Promise<void> {
  if (isExpoGo) return;

  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch (error) {
    console.log('Error cancelling notification:', error);
  }
}

/**
 * Cancel all scheduled notifications
 */
export async function cancelAllNotifications(): Promise<void> {
  if (isExpoGo) return;

  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch (error) {
    console.log('Error cancelling all notifications:', error);
  }
}

/**
 * Schedule notifications for all upcoming important dates
 */
export async function scheduleAllUpcomingReminders(): Promise<void> {
  try {
    // Cleanup old reminders first
    await cleanupOldReminders();

    // Cancel existing push notifications to avoid duplicates
    await cancelAllNotifications();

    // Get all important dates
    const dates = await getImportantDates({ upcoming: true });

    for (const date of dates) {
      await scheduleImportantDateReminder(date);
    }

    console.log(`Scheduled ${dates.length} upcoming reminders`);
  } catch (error) {
    console.error('Error scheduling all reminders:', error);
  }
}

/**
 * Get all scheduled notifications (for debugging)
 */
export async function getScheduledNotifications(): Promise<Notifications.NotificationRequest[]> {
  if (isExpoGo) return [];

  try {
    return await Notifications.getAllScheduledNotificationsAsync();
  } catch {
    return [];
  }
}

// =============================================================================
// NOTIFICATION LISTENERS
// =============================================================================

/**
 * Add listener for when notification is received while app is foregrounded
 */
export function addNotificationReceivedListener(
  callback: (notification: Notifications.Notification) => void
): Notifications.Subscription | null {
  if (isExpoGo) return null;

  try {
    return Notifications.addNotificationReceivedListener(callback);
  } catch {
    return null;
  }
}

/**
 * Add listener for when user interacts with notification
 */
export function addNotificationResponseListener(
  callback: (response: Notifications.NotificationResponse) => void
): Notifications.Subscription | null {
  if (isExpoGo) return null;

  try {
    return Notifications.addNotificationResponseReceivedListener(callback);
  } catch {
    return null;
  }
}

/**
 * Remove notification listener subscription
 */
export function removeNotificationSubscription(subscription: Notifications.Subscription | null): void {
  if (subscription) {
    subscription.remove();
  }
}

/**
 * Check if push notifications are available
 */
export function isPushNotificationsAvailable(): boolean {
  return !isExpoGo;
}
