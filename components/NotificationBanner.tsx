/**
 * ZENITH - In-App Notification Banner
 * Shows reminder banners for upcoming important dates
 */

import { useTheme } from '@/context/ThemeContext';
import {
  dismissReminder,
  getActiveReminders,
  InAppReminder,
} from '@/lib/notifications.service';
import { useFocusEffect } from '@react-navigation/native';
import { X } from 'lucide-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface NotificationBannerProps {
  onPress?: (reminder: InAppReminder) => void;
}

export function NotificationBanner({ onPress }: NotificationBannerProps) {
  const { colors } = useTheme();
  const [reminders, setReminders] = useState<InAppReminder[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const slideAnim = useRef(new Animated.Value(-100)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  const loadReminders = useCallback(async () => {
    const active = await getActiveReminders();
    setReminders(active);
  }, []);

  // Load reminders on mount and when screen gains focus
  useFocusEffect(
    useCallback(() => {
      loadReminders();
    }, [loadReminders])
  );

  // Animate in when reminders change
  useEffect(() => {
    if (reminders.length > 0) {
      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: 0,
          tension: 50,
          friction: 8,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: -100,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [reminders.length, slideAnim, opacityAnim]);

  const handleDismiss = async (reminderId: string) => {
    await dismissReminder(reminderId);

    // Animate out
    Animated.timing(opacityAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      loadReminders();
      opacityAnim.setValue(1);
    });
  };

  const handlePress = () => {
    if (reminders[currentIndex] && onPress) {
      onPress(reminders[currentIndex]);
    }
  };

  // Cycle through reminders every 5 seconds if there are multiple
  useEffect(() => {
    if (reminders.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % reminders.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [reminders.length]);

  if (reminders.length === 0) return null;

  const currentReminder = reminders[currentIndex];
  if (!currentReminder) return null;

  const getBannerColor = () => {
    switch (currentReminder.type) {
      case 'birthday':
        return '#EC4899';
      case 'anniversary':
        return '#EF4444';
      case 'milestone':
        return '#8B5CF6';
      default:
        return '#3B82F6';
    }
  };

  const bannerColor = getBannerColor();

  return (
    <Animated.View
      style={[
        styles.container,
        {
          backgroundColor: bannerColor,
          transform: [{ translateY: slideAnim }],
          opacity: opacityAnim,
        },
      ]}
    >
      <TouchableOpacity
        style={styles.content}
        onPress={handlePress}
        activeOpacity={0.8}
      >
        <View style={styles.textContainer}>
          <Text style={styles.title} numberOfLines={1}>
            {currentReminder.title}
          </Text>
          <Text style={styles.body} numberOfLines={2}>
            {currentReminder.body}
          </Text>
        </View>

        {reminders.length > 1 && (
          <View style={styles.indicator}>
            <Text style={styles.indicatorText}>
              {currentIndex + 1}/{reminders.length}
            </Text>
          </View>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.dismissButton}
        onPress={() => handleDismiss(currentReminder.id)}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <X size={18} color="#FFFFFF" />
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginHorizontal: 16,
    marginTop: 8,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  body: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 18,
  },
  indicator: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    marginLeft: 8,
  },
  indicatorText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  dismissButton: {
    padding: 4,
    marginLeft: 8,
  },
});

export default NotificationBanner;
