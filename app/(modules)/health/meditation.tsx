/**
 * ZENITH - Meditation Timer
 * Simple countdown timer for meditation and exercise
 */

import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Pause,
  Play,
  RotateCcw,
  Timer,
} from 'lucide-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Vibration,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';

type TimerState = 'idle' | 'running' | 'paused' | 'completed';

export default function MeditationTimer() {
  const { colors, zenith } = useTheme();
  const router = useRouter();

  // Timer state
  const [duration, setDuration] = useState('10'); // minutes as string for input
  const [timeLeft, setTimeLeft] = useState(0); // seconds
  const [timerState, setTimerState] = useState<TimerState>('idle');
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Animation
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  // Calculate progress percentage
  const totalSeconds = parseInt(duration) * 60 || 0;
  const progress = totalSeconds > 0 ? ((totalSeconds - timeLeft) / totalSeconds) * 100 : 0;

  // Format time as MM:SS
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Start pulse animation when running
  useEffect(() => {
    if (timerState === 'running') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.05,
            duration: 1500,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.stopAnimation();
      pulseAnim.setValue(1);
    }
  }, [timerState]);

  // Timer countdown logic
  useEffect(() => {
    if (timerState === 'running' && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            // Timer completed
            clearInterval(intervalRef.current!);
            setTimerState('completed');
            // Haptic feedback and vibration
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            Vibration.vibrate([0, 500, 200, 500]); // Pattern vibration
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [timerState, timeLeft]);

  // Start timer
  const handleStart = useCallback(() => {
    Keyboard.dismiss();
    const mins = parseInt(duration);
    if (!mins || mins <= 0) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setTimeLeft(mins * 60);
    setTimerState('running');
  }, [duration]);

  // Pause timer
  const handlePause = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    setTimerState('paused');
  }, []);

  // Resume timer
  const handleResume = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTimerState('running');
  }, []);

  // Reset timer
  const handleReset = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    setTimeLeft(0);
    setTimerState('idle');
  }, []);

  // Get timer circle color based on state
  const getTimerColor = () => {
    switch (timerState) {
      case 'running':
        return '#8B5CF6'; // Purple
      case 'paused':
        return '#F59E0B'; // Amber
      case 'completed':
        return '#10B981'; // Green
      default:
        return colors.border;
    }
  };

  // Quick duration presets
  const presets = [5, 10, 15, 20, 30];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={[styles.backButton, { backgroundColor: colors.iconBg }]}
        >
          <ArrowLeft size={22} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Meditation Timer</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            Focus & breathe
          </Text>
        </View>
        <View style={[styles.headerIcon, { backgroundColor: '#8B5CF615' }]}>
          <Timer size={22} color="#8B5CF6" />
        </View>
      </View>

      <View style={styles.content}>
        {/* Timer Display */}
        <View style={styles.timerSection}>
          <Animated.View
            style={[
              styles.timerCircle,
              {
                borderColor: getTimerColor(),
                transform: [{ scale: pulseAnim }],
              },
            ]}
          >
            {/* Progress ring background */}
            <View
              style={[
                styles.progressRing,
                {
                  backgroundColor: `${getTimerColor()}15`,
                },
              ]}
            />

            {/* Timer display */}
            <Text style={[styles.timerText, { color: colors.text }]}>
              {timerState === 'idle' ? formatTime(parseInt(duration) * 60 || 0) : formatTime(timeLeft)}
            </Text>

            {/* State label */}
            <Text style={[styles.stateLabel, { color: getTimerColor() }]}>
              {timerState === 'idle' && 'Ready'}
              {timerState === 'running' && 'Meditating...'}
              {timerState === 'paused' && 'Paused'}
              {timerState === 'completed' && 'Complete!'}
            </Text>
          </Animated.View>
        </View>

        {/* Duration Input (only when idle) */}
        {timerState === 'idle' && (
          <View style={styles.inputSection}>
            <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>
              Duration (minutes)
            </Text>
            <TextInput
              style={[
                styles.durationInput,
                {
                  backgroundColor: colors.card,
                  borderColor: colors.border,
                  color: colors.text,
                },
              ]}
              value={duration}
              onChangeText={setDuration}
              keyboardType="numeric"
              placeholder="10"
              placeholderTextColor={colors.textTertiary}
              maxLength={3}
            />

            {/* Quick Presets */}
            <View style={styles.presetsRow}>
              {presets.map((mins) => (
                <TouchableOpacity
                  key={mins}
                  style={[
                    styles.presetButton,
                    {
                      backgroundColor: duration === mins.toString() ? '#8B5CF6' : colors.card,
                      borderColor: duration === mins.toString() ? '#8B5CF6' : colors.border,
                    },
                  ]}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setDuration(mins.toString());
                  }}
                >
                  <Text
                    style={[
                      styles.presetText,
                      { color: duration === mins.toString() ? '#FFFFFF' : colors.text },
                    ]}
                  >
                    {mins}m
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Controls */}
        <View style={styles.controlsSection}>
          {timerState === 'idle' && (
            <TouchableOpacity
              style={[styles.primaryButton, { backgroundColor: '#8B5CF6' }]}
              onPress={handleStart}
            >
              <Play size={28} color="#FFFFFF" fill="#FFFFFF" />
              <Text style={styles.primaryButtonText}>Start</Text>
            </TouchableOpacity>
          )}

          {timerState === 'running' && (
            <View style={styles.runningControls}>
              <TouchableOpacity
                style={[styles.secondaryButton, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={handleReset}
              >
                <RotateCcw size={24} color={colors.text} />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.primaryButton, { backgroundColor: '#F59E0B' }]}
                onPress={handlePause}
              >
                <Pause size={28} color="#FFFFFF" fill="#FFFFFF" />
                <Text style={styles.primaryButtonText}>Pause</Text>
              </TouchableOpacity>
            </View>
          )}

          {timerState === 'paused' && (
            <View style={styles.runningControls}>
              <TouchableOpacity
                style={[styles.secondaryButton, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={handleReset}
              >
                <RotateCcw size={24} color={colors.text} />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.primaryButton, { backgroundColor: '#8B5CF6' }]}
                onPress={handleResume}
              >
                <Play size={28} color="#FFFFFF" fill="#FFFFFF" />
                <Text style={styles.primaryButtonText}>Resume</Text>
              </TouchableOpacity>
            </View>
          )}

          {timerState === 'completed' && (
            <TouchableOpacity
              style={[styles.primaryButton, { backgroundColor: '#10B981' }]}
              onPress={handleReset}
            >
              <RotateCcw size={24} color="#FFFFFF" />
              <Text style={styles.primaryButtonText}>Start Again</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Tips */}
        <View style={[styles.tipCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.tipTitle, { color: colors.text }]}>Meditation Tips</Text>
          <Text style={[styles.tipText, { color: colors.textSecondary }]}>
            {timerState === 'running'
              ? 'Focus on your breath. Inhale slowly through your nose, exhale through your mouth.'
              : timerState === 'completed'
              ? 'Great session! Regular meditation improves focus and reduces stress.'
              : 'Find a quiet spot, sit comfortably, and close your eyes when ready.'}
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleContainer: { flex: 1 },
  headerTitle: { fontSize: 24, fontWeight: '700' },
  headerSubtitle: { fontSize: 14 },
  headerIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'space-between',
  },

  // Timer Section
  timerSection: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  timerCircle: {
    width: 260,
    height: 260,
    borderRadius: 130,
    borderWidth: 6,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  progressRing: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: 130,
  },
  timerText: {
    fontSize: 56,
    fontWeight: '300',
    fontVariant: ['tabular-nums'],
  },
  stateLabel: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 8,
  },

  // Input Section
  inputSection: {
    alignItems: 'center',
    gap: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  durationInput: {
    width: 120,
    height: 56,
    borderRadius: 16,
    borderWidth: 1,
    fontSize: 28,
    fontWeight: '600',
    textAlign: 'center',
  },
  presetsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  presetButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  presetText: {
    fontSize: 14,
    fontWeight: '600',
  },

  // Controls Section
  controlsSection: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
    paddingVertical: 18,
    borderRadius: 20,
    gap: 12,
    minWidth: 180,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },
  runningControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  secondaryButton: {
    width: 56,
    height: 56,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Tip Card
  tipCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
  },
  tipTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 6,
  },
  tipText: {
    fontSize: 13,
    lineHeight: 20,
  },
});
