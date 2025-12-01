/**
 * ZENITH - Health Module Dashboard
 * Physical health, mental wellness, asthma management
 */

import { useFocusEffect } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  Brain,
  ChartLine,
  ChevronRight,
  Dumbbell,
  FileHeart,
  Moon,
  Plus,
  Scale,
  Stethoscope,
  Timer,
  Wind,
  Zap,
} from 'lucide-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SkeletonHealthStats, SkeletonMoodCard, SkeletonSectionCard } from '@/components/ui/Skeleton';

import { useTheme } from '@/context/ThemeContext';
import { useHealthSummary } from '@/hooks/useHealth';

export default function HealthDashboard() {
  const { colors, zenith } = useTheme();
  const router = useRouter();
  const { summary, isLoading, refresh } = useHealthSummary();
  const [refreshing, setRefreshing] = useState(false);

  // Stagger animations
  const sectionAnims = useRef(
    Array.from({ length: 6 }, () => new Animated.Value(0))
  ).current;
  const statsAnim = useRef(new Animated.Value(0)).current;

  useFocusEffect(
    useCallback(() => {
      refresh();
      // Reset and play animations on focus
      statsAnim.setValue(0);
      sectionAnims.forEach((anim) => anim.setValue(0));

      Animated.sequence([
        Animated.spring(statsAnim, {
          toValue: 1,
          friction: 8,
          tension: 40,
          useNativeDriver: true,
        }),
        Animated.stagger(
          80,
          sectionAnims.map((anim) =>
            Animated.spring(anim, {
              toValue: 1,
              friction: 8,
              tension: 40,
              useNativeDriver: true,
            })
          )
        ),
      ]).start();
    }, [refresh])
  );

  const onRefresh = useCallback(async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }, [refresh]);

  // Animated pressable card
  const AnimatedCard = ({
    children,
    onPress,
    style,
    animValue,
    index = 0,
  }: {
    children: React.ReactNode;
    onPress: () => void;
    style?: any;
    animValue?: Animated.Value;
    index?: number;
  }) => {
    const scaleAnim = useRef(new Animated.Value(1)).current;

    const handlePressIn = () => {
      Animated.spring(scaleAnim, {
        toValue: 0.97,
        useNativeDriver: true,
        speed: 50,
        bounciness: 4,
      }).start();
    };

    const handlePressOut = () => {
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        speed: 50,
        bounciness: 4,
      }).start();
    };

    const wrapperStyle = animValue
      ? {
          opacity: animValue,
          transform: [
            {
              translateY: animValue.interpolate({
                inputRange: [0, 1],
                outputRange: [30, 0],
              }),
            },
          ],
        }
      : {};

    return (
      <Animated.View style={wrapperStyle}>
        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            onPress();
          }}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
        >
          <Animated.View style={[style, { transform: [{ scale: scaleAnim }] }]}>
            {children}
          </Animated.View>
        </Pressable>
      </Animated.View>
    );
  };

  // Helper to get mood emoji
  const getMoodEmoji = (score?: number) => {
    if (!score) return { emoji: '😐', label: 'Not logged' };
    if (score >= 8) return { emoji: '😊', label: 'Great' };
    if (score >= 6) return { emoji: '🙂', label: 'Good' };
    if (score >= 4) return { emoji: '😐', label: 'Okay' };
    if (score >= 2) return { emoji: '😔', label: 'Low' };
    return { emoji: '😢', label: 'Struggling' };
  };

  // Get breathing status from asthma logs
  const getBreathingStatus = () => {
    if (!summary?.recentAsthmaLogs?.length) return { label: 'No data', color: colors.textSecondary };
    const latestLog = summary.recentAsthmaLogs[0];
    if (latestLog.severity === 'severe') return { label: 'Severe', color: '#EF4444' };
    if (latestLog.severity === 'moderate') return { label: 'Moderate', color: '#F59E0B' };
    return { label: 'Good', color: '#10B981' };
  };

  const HealthSection = ({
    icon: Icon,
    title,
    subtitle,
    color,
    onPress,
    animValue,
  }: {
    icon: any;
    title: string;
    subtitle: string;
    color: string;
    onPress: () => void;
    animValue?: Animated.Value;
  }) => (
    <AnimatedCard
      onPress={onPress}
      style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      animValue={animValue}
    >
      <View style={[styles.sectionIcon, { backgroundColor: `${color}15` }]}>
        <Icon size={24} color={color} />
      </View>
      <View style={styles.sectionContent}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{title}</Text>
        <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
          {subtitle}
        </Text>
      </View>
      <View style={[styles.sectionArrow, { backgroundColor: `${color}15` }]}>
        <Activity size={16} color={color} />
      </View>
    </AnimatedCard>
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
          <Text style={[styles.headerTitle, { color: colors.text }]}>Health</Text>
          <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
            Track your wellness
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => router.push('/(modules)/health/physical')}
          style={[styles.analyticsButton, { backgroundColor: colors.iconBg }]}
        >
          <ChartLine size={22} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.tint} />
        }
      >
        {isLoading && !summary ? (
          <View style={styles.loadingContainer}>
            <SkeletonHealthStats />
            <View style={{ height: 24 }} />
            <SkeletonMoodCard />
            <View style={{ height: 24 }} />
            <SkeletonSectionCard />
            <SkeletonSectionCard />
            <SkeletonSectionCard />
          </View>
        ) : (
          <>
            {/* Quick Stats */}
            <Animated.View
              style={{
                opacity: statsAnim,
                transform: [
                  {
                    translateY: statsAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [30, 0],
                    }),
                  },
                  {
                    scale: statsAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.9, 1],
                    }),
                  },
                ],
              }}
            >
              <LinearGradient
                colors={zenith.modules.health.gradient as [string, string]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.statsCard}
              >
                <Text style={styles.statsTitle}>Today&apos;s Overview</Text>
                <View style={styles.statsGrid}>
                  <View style={styles.statItem}>
                    <Wind size={20} color="#FFFFFF" />
                    <Text style={styles.statValue}>
                      {summary?.asthmaStats?.avgRescueInhalerPuffs
                        ? summary.asthmaStats.avgRescueInhalerPuffs.toFixed(1)
                        : '--'}
                    </Text>
                    <Text style={styles.statLabel}>Avg Puffs</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Scale size={20} color="#FFFFFF" />
                    <Text style={styles.statValue}>
                      {summary?.todayPhysical?.weight_kg ? `${summary.todayPhysical.weight_kg}` : '--'}
                    </Text>
                    <Text style={styles.statLabel}>Weight (kg)</Text>
                  </View>
                  <View style={styles.statItem}>
                    <Wind size={20} color="#FFFFFF" />
                    <Text style={styles.statValue}>{getBreathingStatus().label}</Text>
                    <Text style={styles.statLabel}>Breathing</Text>
                  </View>
                </View>
              </LinearGradient>
            </Animated.View>

            {/* Mental Health Quick Card */}
            {summary?.todayMental && (
              <AnimatedCard
                onPress={() => router.push('/(modules)/health/mental')}
                style={[styles.mentalQuickCard, { backgroundColor: colors.card, borderColor: colors.border }]}
                animValue={sectionAnims[0]}
              >
                <View style={styles.mentalQuickContent}>
                  <Text style={styles.mentalQuickEmoji}>
                    {getMoodEmoji(summary.todayMental.mood_score).emoji}
                  </Text>
                  <View style={styles.mentalQuickInfo}>
                    <Text style={[styles.mentalQuickLabel, { color: colors.textSecondary }]}>
                      Today&apos;s Mood
                    </Text>
                    <Text style={[styles.mentalQuickValue, { color: colors.text }]}>
                      {getMoodEmoji(summary.todayMental.mood_score).label}
                    </Text>
                  </View>
                </View>
                <View style={styles.mentalQuickStats}>
                  {summary.todayMental.energy_level && (
                    <View style={styles.mentalQuickStat}>
                      <Zap size={14} color="#F59E0B" />
                      <Text style={[styles.mentalQuickStatText, { color: colors.textSecondary }]}>
                        {summary.todayMental.energy_level}/10
                      </Text>
                    </View>
                  )}
                  {summary.todayMental.sleep_quality && (
                    <View style={styles.mentalQuickStat}>
                      <Moon size={14} color="#8B5CF6" />
                      <Text style={[styles.mentalQuickStatText, { color: colors.textSecondary }]}>
                        {summary.todayMental.sleep_quality}/10
                      </Text>
                    </View>
                  )}
                </View>
                <ChevronRight size={20} color={colors.textSecondary} />
              </AnimatedCard>
            )}

        {/* Health Sections */}
        <Text style={[styles.sectionHeader, { color: colors.text }]}>Health Tracking</Text>

        <HealthSection
          icon={Dumbbell}
          title="Physical Health"
          subtitle="Weight, vitals, workouts"
          color="#10B981"
          onPress={() => router.push('/(modules)/health/physical')}
          animValue={sectionAnims[0]}
        />

        <HealthSection
          icon={Brain}
          title="Mental Health"
          subtitle="Mood, stress, energy"
          color="#8B5CF6"
          onPress={() => router.push('/(modules)/health/mental')}
          animValue={sectionAnims[1]}
        />

        <HealthSection
          icon={Timer}
          title="Meditation Timer"
          subtitle="Focus & breathe"
          color="#EC4899"
          onPress={() => router.push('/(modules)/health/meditation')}
          animValue={sectionAnims[2]}
        />

        {/* Asthma Management - Special Section */}
        <Text style={[styles.sectionHeader, { color: colors.text, marginTop: 8 }]}>
          Condition Management
        </Text>

        <AnimatedCard
          onPress={() => router.push('/(modules)/health/asthma')}
          style={[styles.asthmaCard, { backgroundColor: colors.card, borderColor: colors.border }]}
          animValue={sectionAnims[3]}
        >
          <LinearGradient
            colors={['#3B82F6', '#1D4ED8']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.asthmaGradient}
          >
            <Wind size={28} color="#FFFFFF" />
          </LinearGradient>
          <View style={styles.asthmaContent}>
            <Text style={[styles.asthmaTitle, { color: colors.text }]}>
              Asthma Management
            </Text>
            <Text style={[styles.asthmaSubtitle, { color: colors.textSecondary }]}>
              Track triggers, symptoms & medication
            </Text>
            <View style={styles.asthmaTags}>
              <View style={[styles.asthmaTag, { backgroundColor: '#DBEAFE' }]}>
                <Text style={[styles.asthmaTagText, { color: '#1D4ED8' }]}>Triggers</Text>
              </View>
              <View style={[styles.asthmaTag, { backgroundColor: '#FEE2E2' }]}>
                <Text style={[styles.asthmaTagText, { color: '#DC2626' }]}>Symptoms</Text>
              </View>
              <View style={[styles.asthmaTag, { backgroundColor: '#D1FAE5' }]}>
                <Text style={[styles.asthmaTagText, { color: '#059669' }]}>Meds</Text>
              </View>
            </View>
          </View>
        </AnimatedCard>

        {/* Medical Records */}
        <Text style={[styles.sectionHeader, { color: colors.text, marginTop: 8 }]}>
          Medical Records
        </Text>

        <HealthSection
          icon={FileHeart}
          title="Medical Records Vault"
          subtitle="Store prescriptions & reports"
          color="#EF4444"
          onPress={() => router.push('/(modules)/health/medical-records')}
          animValue={sectionAnims[4]}
        />

        {/* Active Medications */}
        {summary?.activeMedications && summary.activeMedications.length > 0 && (
          <>
            <Text style={[styles.sectionHeader, { color: colors.text, marginTop: 8 }]}>
              Active Medications
            </Text>
            <View style={[styles.medsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              {summary.activeMedications.slice(0, 3).map((med, index) => (
                <View
                  key={med.id}
                  style={[
                    styles.medItem,
                    index < Math.min(summary.activeMedications.length, 3) - 1 && {
                      borderBottomWidth: 1,
                      borderBottomColor: colors.border,
                    },
                  ]}
                >
                  <View style={[styles.medIcon, { backgroundColor: '#DBEAFE' }]}>
                    <Wind size={16} color="#3B82F6" />
                  </View>
                  <View style={styles.medInfo}>
                    <Text style={[styles.medName, { color: colors.text }]}>{med.name}</Text>
                    <Text style={[styles.medDosage, { color: colors.textSecondary }]}>
                      {med.dosage} • {med.frequency}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={[styles.logDoseBtn, { backgroundColor: zenith.modules.health.primary }]}
                    onPress={() => router.push('/(modules)/health/asthma')}
                  >
                    <Plus size={14} color="#FFFFFF" />
                  </TouchableOpacity>
                </View>
              ))}
              {summary.activeMedications.length > 3 && (
                <TouchableOpacity
                  style={styles.viewAllMeds}
                  onPress={() => router.push('/(modules)/health/asthma')}
                >
                  <Text style={[styles.viewAllText, { color: zenith.modules.health.primary }]}>
                    View all {summary.activeMedications.length} medications
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </>
        )}

        {/* Asthma Stats Summary */}
        {summary?.asthmaStats && summary.asthmaStats.totalLogs > 0 && (
          <View style={[styles.asthmaStatsCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <View style={styles.asthmaStatsHeader}>
              <AlertCircle size={18} color="#3B82F6" />
              <Text style={[styles.asthmaStatsTitle, { color: colors.text }]}>
                Last 30 Days Asthma Summary
              </Text>
            </View>
            <View style={styles.asthmaStatsGrid}>
              <View style={styles.asthmaStatItem}>
                <Text style={[styles.asthmaStatValue, { color: colors.text }]}>
                  {summary.asthmaStats.totalLogs}
                </Text>
                <Text style={[styles.asthmaStatLabel, { color: colors.textSecondary }]}>
                  Total Logs
                </Text>
              </View>
              <View style={styles.asthmaStatItem}>
                <Text style={[styles.asthmaStatValue, { color: '#EF4444' }]}>
                  {summary.asthmaStats.severityBreakdown.severe}
                </Text>
                <Text style={[styles.asthmaStatLabel, { color: colors.textSecondary }]}>
                  Severe
                </Text>
              </View>
              <View style={styles.asthmaStatItem}>
                <Text style={[styles.asthmaStatValue, { color: colors.text }]}>
                  {summary.asthmaStats.avgRescueInhalerPuffs.toFixed(1)}
                </Text>
                <Text style={[styles.asthmaStatLabel, { color: colors.textSecondary }]}>
                  Avg Puffs
                </Text>
              </View>
            </View>
            {summary.asthmaStats.topTriggers.length > 0 && (
              <View style={styles.topTriggersRow}>
                <Text style={[styles.topTriggersLabel, { color: colors.textSecondary }]}>
                  Top triggers:
                </Text>
                <Text style={[styles.topTriggersValue, { color: colors.text }]}>
                  {summary.asthmaStats.topTriggers.slice(0, 3).join(', ')}
                </Text>
              </View>
            )}
          </View>
        )}

        {/* Health Tip */}
        <View style={[styles.tipCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Stethoscope size={24} color={zenith.modules.health.primary} />
          <View style={styles.tipContent}>
            <Text style={[styles.tipTitle, { color: colors.text }]}>Health Reminder</Text>
            <Text style={[styles.tipText, { color: colors.textSecondary }]}>
              Regular tracking helps you identify patterns and manage your health better.
            </Text>
          </View>
        </View>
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
  analyticsButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { padding: 20, paddingBottom: 40 },
  statsCard: {
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
  },
  statsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
    gap: 6,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  sectionHeader: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  sectionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
    gap: 14,
  },
  sectionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionContent: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  sectionSubtitle: {
    fontSize: 13,
  },
  sectionArrow: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  asthmaCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 12,
    gap: 16,
  },
  asthmaGradient: {
    width: 60,
    height: 60,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  asthmaContent: {
    flex: 1,
  },
  asthmaTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 4,
  },
  asthmaSubtitle: {
    fontSize: 13,
    marginBottom: 10,
  },
  asthmaTags: {
    flexDirection: 'row',
    gap: 8,
  },
  asthmaTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  asthmaTagText: {
    fontSize: 11,
    fontWeight: '600',
  },
  tipCard: {
    flexDirection: 'row',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  tipContent: {
    flex: 1,
  },
  tipTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
  },
  tipText: {
    fontSize: 13,
    lineHeight: 18,
  },
  // Loading
  loadingContainer: {
    padding: 60,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: 14,
  },
  // Mental Health Quick Card
  mentalQuickCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 24,
    gap: 12,
  },
  mentalQuickContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  mentalQuickEmoji: {
    fontSize: 32,
  },
  mentalQuickInfo: {
    flex: 1,
  },
  mentalQuickLabel: {
    fontSize: 12,
  },
  mentalQuickValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  mentalQuickStats: {
    flexDirection: 'row',
    gap: 12,
  },
  mentalQuickStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  mentalQuickStatText: {
    fontSize: 12,
  },
  // Medications Card
  medsCard: {
    borderRadius: 14,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 12,
  },
  medItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  medIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  medInfo: {
    flex: 1,
  },
  medName: {
    fontSize: 15,
    fontWeight: '600',
  },
  medDosage: {
    fontSize: 12,
    marginTop: 2,
  },
  logDoseBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewAllMeds: {
    padding: 12,
    alignItems: 'center',
  },
  viewAllText: {
    fontSize: 13,
    fontWeight: '600',
  },
  // Asthma Stats Card
  asthmaStatsCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginTop: 8,
  },
  asthmaStatsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  asthmaStatsTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  asthmaStatsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  asthmaStatItem: {
    alignItems: 'center',
  },
  asthmaStatValue: {
    fontSize: 24,
    fontWeight: '700',
  },
  asthmaStatLabel: {
    fontSize: 11,
    marginTop: 2,
  },
  topTriggersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  topTriggersLabel: {
    fontSize: 12,
  },
  topTriggersValue: {
    fontSize: 12,
    fontWeight: '500',
    flex: 1,
  },
});
