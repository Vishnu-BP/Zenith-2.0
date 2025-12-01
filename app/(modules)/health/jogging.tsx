/**
 * ZENITH - Jogging Activity Screen
 * Log and track jogging activities
 */

import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Flame,
  Footprints,
  MapPin,
  Plus,
  Trash2,
} from 'lucide-react-native';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import { useFitnessActivities } from '@/hooks/usePhysicalHealthV2';
import { IntensityLevel, INTENSITY_LEVELS, getIntensityConfig } from '@/lib/database.types';

export default function JoggingScreen() {
  const { colors, zenith } = useTheme();
  const router = useRouter();

  const { activities, todayActivities, stats, logActivity, deleteActivity, loading, refresh } = useFitnessActivities();

  const joggingActivities = activities.filter((a) => a.activity_type === 'jogging');
  const todayJogging = todayActivities.filter((a) => a.activity_type === 'jogging');

  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [duration, setDuration] = useState('');
  const [distance, setDistance] = useState('');
  const [intensity, setIntensity] = useState<IntensityLevel>('moderate');
  const [calories, setCalories] = useState('');
  const [notes, setNotes] = useState('');

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }, [refresh]);

  const handleLogJogging = async () => {
    if (!duration) {
      Alert.alert('Error', 'Please enter duration');
      return;
    }
    try {
      const today = new Date().toISOString().split('T')[0];
      await logActivity({
        date: today,
        activity_type: 'jogging',
        duration_minutes: parseInt(duration),
        intensity,
        distance_km: distance ? parseFloat(distance) : undefined,
        calories_burned: calories ? parseInt(calories) : undefined,
        notes: notes || undefined,
      });
      setModalVisible(false);
      resetForm();
      Alert.alert('Success', 'Jogging activity logged!');
    } catch (err) {
      Alert.alert('Error', 'Failed to log activity');
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete Activity', 'Are you sure you want to delete this activity?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => deleteActivity(id),
      },
    ]);
  };

  const resetForm = () => {
    setDuration('');
    setDistance('');
    setIntensity('moderate');
    setCalories('');
    setNotes('');
  };

  const totalMinutes = joggingActivities.reduce((sum, a) => sum + a.duration_minutes, 0);
  const totalDistance = joggingActivities.reduce((sum, a) => sum + (a.distance_km || 0), 0);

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
          <Text style={[styles.headerTitle, { color: colors.text }]}>Jogging</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            Track your runs
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => setModalVisible(true)}
          style={[styles.addButton, { backgroundColor: '#F97316' }]}
        >
          <Plus size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.tint} />
        }
      >
        {loading && !refreshing ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#F97316" />
          </View>
        ) : (
          <>
            {/* Stats Overview */}
            <LinearGradient
              colors={['#F97316', '#EA580C']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.statsCard}
            >
              <Text style={styles.statsTitle}>This Week</Text>
              <View style={styles.statsRow}>
                <View style={styles.statItem}>
                  <Clock size={18} color="#FFFFFF" />
                  <Text style={styles.statValue}>{totalMinutes}</Text>
                  <Text style={styles.statLabel}>minutes</Text>
                </View>
                <View style={styles.statItem}>
                  <MapPin size={18} color="#FFFFFF" />
                  <Text style={styles.statValue}>{totalDistance.toFixed(1)}</Text>
                  <Text style={styles.statLabel}>km</Text>
                </View>
                <View style={styles.statItem}>
                  <Footprints size={18} color="#FFFFFF" />
                  <Text style={styles.statValue}>{joggingActivities.length}</Text>
                  <Text style={styles.statLabel}>sessions</Text>
                </View>
              </View>
            </LinearGradient>

            {/* Today's Activities */}
            {todayJogging.length > 0 && (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Today</Text>
                {todayJogging.map((activity) => (
                  <View
                    key={activity.id}
                    style={[styles.activityCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                  >
                    <View style={styles.activityHeader}>
                      <View style={[styles.activityIcon, { backgroundColor: '#F9731615' }]}>
                        <Footprints size={20} color="#F97316" />
                      </View>
                      <View style={styles.activityInfo}>
                        <Text style={[styles.activityDuration, { color: colors.text }]}>
                          {activity.duration_minutes} minutes
                        </Text>
                        <View style={styles.activityMeta}>
                          {activity.distance_km && (
                            <Text style={[styles.activityMetaText, { color: colors.textSecondary }]}>
                              {activity.distance_km} km
                            </Text>
                          )}
                          <View
                            style={[
                              styles.intensityBadge,
                              { backgroundColor: getIntensityConfig(activity.intensity).color + '20' }
                            ]}
                          >
                            <Text
                              style={[
                                styles.intensityText,
                                { color: getIntensityConfig(activity.intensity).color }
                              ]}
                            >
                              {getIntensityConfig(activity.intensity).label}
                            </Text>
                          </View>
                        </View>
                      </View>
                      <TouchableOpacity onPress={() => handleDelete(activity.id)}>
                        <Trash2 size={18} color={colors.textSecondary} />
                      </TouchableOpacity>
                    </View>
                    {activity.notes && (
                      <Text style={[styles.activityNotes, { color: colors.textSecondary }]}>
                        {activity.notes}
                      </Text>
                    )}
                  </View>
                ))}
              </View>
            )}

            {/* Recent History */}
            {joggingActivities.length > 0 && (
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent Sessions</Text>
                {joggingActivities.slice(0, 10).map((activity) => (
                  <View
                    key={activity.id}
                    style={[styles.historyCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                  >
                    <View style={styles.historyRow}>
                      <View style={styles.historyLeft}>
                        <Text style={[styles.historyDate, { color: colors.textSecondary }]}>
                          {new Date(activity.date).toLocaleDateString('en-US', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </Text>
                        <Text style={[styles.historyDuration, { color: colors.text }]}>
                          {activity.duration_minutes} min
                        </Text>
                      </View>
                      <View style={styles.historyRight}>
                        {activity.distance_km && (
                          <Text style={[styles.historyDistance, { color: '#F97316' }]}>
                            {activity.distance_km} km
                          </Text>
                        )}
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            )}

            {joggingActivities.length === 0 && (
              <View style={styles.emptyContainer}>
                <Footprints size={48} color={colors.textSecondary} />
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                  No jogging activities yet
                </Text>
                <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>
                  Tap + to log your first run
                </Text>
              </View>
            )}
          </>
        )}
      </ScrollView>

      {/* Log Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Log Jogging</Text>

            <View style={[styles.modalInput, { backgroundColor: colors.iconBg, borderColor: colors.border }]}>
              <Clock size={18} color={colors.textSecondary} />
              <TextInput
                style={[styles.modalInputText, { color: colors.text }]}
                value={duration}
                onChangeText={setDuration}
                placeholder="Duration"
                placeholderTextColor={colors.textSecondary}
                keyboardType="number-pad"
              />
              <Text style={[styles.modalInputUnit, { color: colors.textSecondary }]}>minutes</Text>
            </View>

            <View style={[styles.modalInput, { backgroundColor: colors.iconBg, borderColor: colors.border }]}>
              <MapPin size={18} color={colors.textSecondary} />
              <TextInput
                style={[styles.modalInputText, { color: colors.text }]}
                value={distance}
                onChangeText={setDistance}
                placeholder="Distance (optional)"
                placeholderTextColor={colors.textSecondary}
                keyboardType="decimal-pad"
              />
              <Text style={[styles.modalInputUnit, { color: colors.textSecondary }]}>km</Text>
            </View>

            <Text style={[styles.inputLabel, { color: colors.text }]}>Intensity</Text>
            <View style={styles.intensityRow}>
              {INTENSITY_LEVELS.map((level) => (
                <TouchableOpacity
                  key={level.id}
                  onPress={() => setIntensity(level.id)}
                  style={[
                    styles.intensityButton,
                    {
                      backgroundColor: intensity === level.id ? level.color : colors.iconBg,
                    }
                  ]}
                >
                  <Text
                    style={[
                      styles.intensityButtonText,
                      { color: intensity === level.id ? '#FFFFFF' : colors.textSecondary }
                    ]}
                  >
                    {level.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={[styles.modalInput, { backgroundColor: colors.iconBg, borderColor: colors.border }]}>
              <Flame size={18} color={colors.textSecondary} />
              <TextInput
                style={[styles.modalInputText, { color: colors.text }]}
                value={calories}
                onChangeText={setCalories}
                placeholder="Calories (optional)"
                placeholderTextColor={colors.textSecondary}
                keyboardType="number-pad"
              />
              <Text style={[styles.modalInputUnit, { color: colors.textSecondary }]}>kcal</Text>
            </View>

            <View style={[styles.notesInput, { backgroundColor: colors.iconBg, borderColor: colors.border }]}>
              <TextInput
                style={[styles.notesInputText, { color: colors.text }]}
                value={notes}
                onChangeText={setNotes}
                placeholder="Notes (optional)"
                placeholderTextColor={colors.textSecondary}
                multiline
                numberOfLines={3}
              />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                onPress={() => {
                  setModalVisible(false);
                  resetForm();
                }}
                style={[styles.modalButton, { backgroundColor: colors.iconBg }]}
              >
                <Text style={[styles.modalButtonText, { color: colors.text }]}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleLogJogging}
                style={[styles.modalButton, { backgroundColor: '#F97316' }]}
              >
                <Text style={[styles.modalButtonText, { color: '#FFFFFF' }]}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  headerSubtitle: { fontSize: 13 },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { padding: 20, paddingBottom: 40 },
  loadingContainer: {
    padding: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Stats
  statsCard: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  statsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 14,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  statLabel: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.8)',
  },

  // Section
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 12,
  },

  // Activity Card
  activityCard: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 10,
  },
  activityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  activityIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityInfo: {
    flex: 1,
  },
  activityDuration: {
    fontSize: 16,
    fontWeight: '700',
  },
  activityMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
  },
  activityMetaText: {
    fontSize: 13,
  },
  intensityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  intensityText: {
    fontSize: 11,
    fontWeight: '600',
  },
  activityNotes: {
    fontSize: 13,
    marginTop: 10,
    fontStyle: 'italic',
  },

  // History
  historyCard: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  historyLeft: {},
  historyDate: {
    fontSize: 12,
    marginBottom: 2,
  },
  historyDuration: {
    fontSize: 15,
    fontWeight: '600',
  },
  historyRight: {},
  historyDistance: {
    fontSize: 15,
    fontWeight: '700',
  },

  // Empty
  emptyContainer: {
    padding: 60,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
  },
  emptySubtext: {
    fontSize: 13,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 20,
  },
  modalInput: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    marginBottom: 12,
    gap: 10,
  },
  modalInputText: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 12,
  },
  modalInputUnit: {
    fontSize: 13,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 4,
  },
  intensityRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  intensityButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  intensityButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  notesInput: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
  },
  notesInputText: {
    fontSize: 15,
    minHeight: 60,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
