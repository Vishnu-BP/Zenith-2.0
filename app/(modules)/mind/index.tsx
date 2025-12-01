/**
 * ZENITH - Mind Module Dashboard
 * Central hub for mental wellness features
 */

import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  BookOpen,
  ChartLine,
  Flame,
  Heart,
  PenLine,
  ShieldAlert,
  Smile,
} from 'lucide-react-native';
import React, { useCallback } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import { useMoodEntries, useRecoveryEntries } from '@/hooks/useHealth';
import { MoodEntry } from '@/lib/database.types';

// Mood labels for display
const MOOD_LABELS: Record<number, { emoji: string; label: string }> = {
  1: { emoji: '😢', label: 'Struggling' },
  3: { emoji: '😔', label: 'Low' },
  5: { emoji: '😐', label: 'Okay' },
  7: { emoji: '🙂', label: 'Good' },
  9: { emoji: '😊', label: 'Great' },
};

const getMoodDisplay = (score: number) => {
  // Find closest mood
  const scores = [1, 3, 5, 7, 9];
  const closest = scores.reduce((prev, curr) =>
    Math.abs(curr - score) < Math.abs(prev - score) ? curr : prev
  );
  return MOOD_LABELS[closest];
};

export default function MindDashboard() {
  const { colors, zenith } = useTheme();
  const router = useRouter();

  // Fetch real data
  const { entries: moodEntries, todayEntry, isLoading: moodLoading, refresh: refreshMood } = useMoodEntries({ limit: 5 });
  const { streak, isLoading: recoveryLoading, refresh: refreshRecovery } = useRecoveryEntries({ limit: 1 });

  const isLoading = moodLoading || recoveryLoading;

  // Refresh on focus
  useFocusEffect(
    useCallback(() => {
      refreshMood();
      refreshRecovery();
    }, [])
  );

  // Quick action card component
  const QuickAction = ({
    icon: Icon,
    title,
    subtitle,
    color,
    onPress,
  }: {
    icon: any;
    title: string;
    subtitle: string;
    color: string;
    onPress: () => void;
  }) => (
    <TouchableOpacity
      style={[styles.quickAction, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View style={[styles.quickActionIcon, { backgroundColor: `${color}15` }]}>
        <Icon size={22} color={color} />
      </View>
      <View style={styles.quickActionText}>
        <Text style={[styles.quickActionTitle, { color: colors.text }]}>{title}</Text>
        <Text style={[styles.quickActionSubtitle, { color: colors.textSecondary }]}>
          {subtitle}
        </Text>
      </View>
    </TouchableOpacity>
  );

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
          <Text style={[styles.headerTitle, { color: colors.text }]}>Mind</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            Mental wellness hub
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => router.push('/crisis')}
          style={[styles.sosButton]}
        >
          <ShieldAlert size={22} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Mood Check Card */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => router.push('/(modules)/mind/mood-checkin')}
        >
          <LinearGradient
            colors={zenith.modules.mind.gradient as [string, string]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.moodCard}
          >
            <View style={styles.moodCardHeader}>
              <Smile size={28} color="#FFFFFF" />
              <Text style={styles.moodCardTitle}>How are you feeling?</Text>
            </View>
            <Text style={styles.moodCardSubtitle}>
              Tap to log your current mood
            </Text>
            <View style={styles.moodEmojis}>
              {['😢', '😕', '😐', '🙂', '😄'].map((emoji, idx) => (
                <View key={idx} style={styles.emojiCircle}>
                  <Text style={styles.emoji}>{emoji}</Text>
                </View>
              ))}
            </View>
          </LinearGradient>
        </TouchableOpacity>

        {/* Streak Card */}
        <View style={[styles.streakCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.streakLeft}>
            <View style={[styles.flameContainer, { backgroundColor: '#FEF3C7' }]}>
              <Flame size={24} color="#F59E0B" />
            </View>
            <View>
              <Text style={[styles.streakLabel, { color: colors.textSecondary }]}>
                Recovery Streak
              </Text>
              <Text style={[styles.streakValue, { color: colors.text }]}>
                {streak} days
              </Text>
            </View>
          </View>
          <TouchableOpacity
            style={[styles.logButton, { backgroundColor: zenith.modules.mind.primary }]}
            onPress={() => router.push('/(modules)/mind/relapse')}
          >
            <Text style={styles.logButtonText}>Log Entry</Text>
          </TouchableOpacity>
        </View>

        {/* Quick Actions */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Quick Actions</Text>
        <View style={styles.quickActionsGrid}>
          <QuickAction
            icon={PenLine}
            title="Journal"
            subtitle="Write your thoughts"
            color="#8B5CF6"
            onPress={() => router.push('/(modules)/mind/journal')}
          />
          <QuickAction
            icon={BookOpen}
            title="Entries"
            subtitle="View history"
            color="#3B82F6"
            onPress={() => router.push('/(modules)/mind/relapse')}
          />
          <QuickAction
            icon={ChartLine}
            title="Analytics"
            subtitle="Mood patterns"
            color="#10B981"
            onPress={() => router.push('/(modules)/mind/analytics')}
          />
          <QuickAction
            icon={Heart}
            title="Crisis Help"
            subtitle="Breathing & support"
            color="#EF4444"
            onPress={() => router.push('/crisis')}
          />
        </View>

        {/* Recent Entries Preview */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent Mood Entries</Text>

        {isLoading ? (
          <View style={[styles.recentCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <ActivityIndicator size="small" color={zenith.modules.mind.primary} />
          </View>
        ) : moodEntries.length === 0 ? (
          <View style={[styles.recentCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              No recent entries. Start tracking your mood!
            </Text>
          </View>
        ) : (
          <View style={styles.entriesList}>
            {/* Today's mood highlight */}
            {todayEntry && (
              <View style={[styles.todayCard, { backgroundColor: `${zenith.modules.mind.primary}15`, borderColor: zenith.modules.mind.primary }]}>
                <View style={styles.todayHeader}>
                  <Text style={styles.todayEmoji}>{getMoodDisplay(todayEntry.mood_score).emoji}</Text>
                  <View style={styles.todayInfo}>
                    <Text style={[styles.todayLabel, { color: zenith.modules.mind.primary }]}>Today&apos;s Mood</Text>
                    <Text style={[styles.todayMood, { color: colors.text }]}>
                      {getMoodDisplay(todayEntry.mood_score).label}
                    </Text>
                  </View>
                </View>
                {todayEntry.note && (
                  <Text style={[styles.todayNote, { color: colors.textSecondary }]} numberOfLines={2}>
                    {todayEntry.note}
                  </Text>
                )}
              </View>
            )}

            {/* Recent entries list */}
            {moodEntries.slice(0, 3).map((entry: MoodEntry) => {
              const moodInfo = getMoodDisplay(entry.mood_score);
              const isToday = entry.date === new Date().toISOString().split('T')[0];
              if (isToday) return null; // Skip today's entry since it's shown above

              return (
                <View
                  key={entry.id}
                  style={[styles.entryRow, { backgroundColor: colors.card, borderColor: colors.border }]}
                >
                  <Text style={styles.entryEmoji}>{moodInfo.emoji}</Text>
                  <View style={styles.entryInfo}>
                    <Text style={[styles.entryDate, { color: colors.text }]}>
                      {new Date(entry.date).toLocaleDateString('en-US', {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </Text>
                    <Text style={[styles.entryMood, { color: colors.textSecondary }]}>
                      {moodInfo.label}
                    </Text>
                  </View>
                  {entry.note && (
                    <Text style={[styles.entryNote, { color: colors.textSecondary }]} numberOfLines={1}>
                      {entry.note}
                    </Text>
                  )}
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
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
  headerTitleContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: 14,
  },
  sosButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EF4444',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  moodCard: {
    borderRadius: 20,
    padding: 24,
    marginBottom: 16,
  },
  moodCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  moodCardTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  moodCardSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 16,
  },
  moodEmojis: {
    flexDirection: 'row',
    gap: 12,
  },
  emojiCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 22,
  },
  streakCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 24,
  },
  streakLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  flameContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  streakLabel: {
    fontSize: 13,
  },
  streakValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  logButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  logButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  quickAction: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  quickActionIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionText: {
    flex: 1,
  },
  quickActionTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  quickActionSubtitle: {
    fontSize: 12,
  },
  recentCard: {
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 80,
  },
  emptyText: {
    fontSize: 14,
  },
  entriesList: {
    gap: 12,
  },
  todayCard: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1.5,
  },
  todayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  todayEmoji: {
    fontSize: 36,
  },
  todayInfo: {
    flex: 1,
  },
  todayLabel: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  todayMood: {
    fontSize: 18,
    fontWeight: '700',
  },
  todayNote: {
    fontSize: 13,
    marginTop: 10,
    lineHeight: 18,
  },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    gap: 12,
  },
  entryEmoji: {
    fontSize: 24,
  },
  entryInfo: {
    flex: 1,
  },
  entryDate: {
    fontSize: 14,
    fontWeight: '600',
  },
  entryMood: {
    fontSize: 12,
  },
  entryNote: {
    fontSize: 12,
    maxWidth: '30%',
  },
});
