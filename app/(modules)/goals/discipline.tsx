/**
 * ZENITH - Discipline Tracker Screen
 */

import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import { ArrowLeft, Check, Square, Settings, ChevronRight } from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDisciplineLog, useDisciplineStats } from '@/hooks/useDiscipline';
import { useTheme } from '@/context/ThemeContext';

export default function DisciplineScreen() {
  const { colors, zenith } = useTheme();
  const router = useRouter();
  const today = new Date().toISOString().split('T')[0];

  const { todayTasks, isLoading: logLoading, refresh: refreshLog, toggleTask } = useDisciplineLog(today);
  const { stats, isLoading: statsLoading, refresh: refreshStats } = useDisciplineStats();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refreshLog(), refreshStats()]);
    setRefreshing(false);
  }, [refreshLog, refreshStats]);

  useFocusEffect(
    useCallback(() => {
      onRefresh();
    }, [onRefresh])
  );

  const isLoading = logLoading || statsLoading;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={[styles.backButton, { backgroundColor: colors.iconBg }]}>
          <ArrowLeft size={22} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Discipline Tracker</Text>
        <TouchableOpacity onPress={() => router.push('/(modules)/goals/discipline-settings')} style={[styles.settingsButton, { backgroundColor: colors.iconBg }]}>
          <Settings size={22} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.tint} />}
      >
        {isLoading && !stats ? (
          <ActivityIndicator size="large" color={zenith.modules.goals.primary} style={{ marginTop: 50 }} />
        ) : (
          <>
            <View style={[styles.statsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 10 }]}>Weekly Progress</Text>
              <View style={styles.chartContainer}>
                {stats?.byDay.map((day, index) => (
                  <View key={index} style={styles.barWrapper}>
                    <View style={[styles.bar, { backgroundColor: colors.iconBg }]}>
                      <View style={[styles.barFill, { height: `${day.percentage}%`, backgroundColor: zenith.modules.goals.primary }]} />
                    </View>
                    <Text style={[styles.barLabel, { color: colors.textSecondary }]}>{new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })}</Text>
                  </View>
                ))}
              </View>
               <Text style={[styles.statsSummary, { color: colors.textSecondary }]}>
                You completed <Text style={{fontWeight: 'bold', color: zenith.modules.goals.primary}}>{stats?.completedCount}</Text> out of {stats?.totalCount} tasks this week.
              </Text>
            </View>

            <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 24, marginBottom: 12 }]}>Today's Tasks</Text>

            {todayTasks.map(task => (
              <TouchableOpacity
                key={task.id}
                onPress={() => toggleTask(task.id, task.is_completed)}
                style={[styles.taskItem, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                {task.is_completed ? (
                  <Check size={24} color={zenith.modules.goals.primary} />
                ) : (
                  <Square size={24} color={colors.textSecondary} />
                )}
                <Text style={[styles.taskTitle, { color: colors.text }]}>{task.title}</Text>
              </TouchableOpacity>
            ))}
          </>
        )}
      </ScrollView>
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
    justifyContent: 'space-between',
  },
  backButton: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 20, fontWeight: '700' },
  settingsButton: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  content: { padding: 20 },
  statsCard: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 24,
  },
  sectionTitle: { fontSize: 18, fontWeight: '700' },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    height: 120,
    alignItems: 'flex-end',
    gap: 10,
    marginVertical: 15,
  },
  barWrapper: { alignItems: 'center', gap: 6 },
  bar: {
    width: 20,
    height: '100%',
    borderRadius: 6,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  barFill: { width: '100%' },
  barLabel: { fontSize: 11 },
  statsSummary: {
    textAlign: 'center',
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
    gap: 12,
  },
  taskTitle: {
    fontSize: 16,
    flex: 1,
  },
});
