/**
 * ZENITH - Skeleton Loading Components
 * Shimmer effect loading placeholders
 */

import { useTheme } from '@/context/ThemeContext';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View, ViewStyle } from 'react-native';

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

// Base Skeleton with shimmer
export function Skeleton({
  width = '100%',
  height = 20,
  borderRadius = 8,
  style,
}: SkeletonProps) {
  const { isDark } = useTheme();
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(shimmerAnim, {
        toValue: 1,
        duration: 1500,
        useNativeDriver: true,
      })
    );
    animation.start();
    return () => animation.stop();
  }, [shimmerAnim]);

  const translateX = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-200, 200],
  });

  const baseColor = isDark ? '#1F1F2E' : '#E5E7EB';
  const shimmerColor = isDark ? '#2A2A3E' : '#F3F4F6';

  return (
    <View
      style={[
        {
          width: width as any,
          height,
          borderRadius,
          backgroundColor: baseColor,
          overflow: 'hidden',
        },
        style,
      ]}
    >
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          { transform: [{ translateX }] },
        ]}
      >
        <LinearGradient
          colors={['transparent', shimmerColor, 'transparent']}
          start={{ x: 0, y: 0.5 }}
          end={{ x: 1, y: 0.5 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
    </View>
  );
}

// Skeleton Card - for stat cards
export function SkeletonCard({ style }: { style?: ViewStyle }) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
        style,
      ]}
    >
      <Skeleton width={40} height={40} borderRadius={12} />
      <View style={styles.cardContent}>
        <Skeleton width={80} height={14} style={{ marginBottom: 8 }} />
        <Skeleton width={120} height={20} />
      </View>
    </View>
  );
}

// Skeleton List Item - for transaction/task lists
export function SkeletonListItem({ style }: { style?: ViewStyle }) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.listItem,
        { backgroundColor: colors.card, borderBottomColor: colors.border },
        style,
      ]}
    >
      <Skeleton width={44} height={44} borderRadius={12} />
      <View style={styles.listContent}>
        <Skeleton width="60%" height={16} style={{ marginBottom: 6 }} />
        <Skeleton width="40%" height={12} />
      </View>
      <Skeleton width={60} height={20} borderRadius={6} />
    </View>
  );
}

// Skeleton Stats Grid - for dashboard stats
export function SkeletonStatsGrid({ count = 3 }: { count?: number }) {
  return (
    <View style={styles.statsGrid}>
      {Array.from({ length: count }).map((_, i) => (
        <View key={i} style={styles.statItem}>
          <Skeleton width={32} height={32} borderRadius={16} style={{ marginBottom: 8 }} />
          <Skeleton width={50} height={24} style={{ marginBottom: 4 }} />
          <Skeleton width={70} height={12} />
        </View>
      ))}
    </View>
  );
}

// Health Stats Skeleton - for health module gradient card
export function SkeletonHealthStats() {
  return (
    <View style={styles.healthStats}>
      <Skeleton width={140} height={18} style={{ marginBottom: 16 }} />
      <SkeletonStatsGrid count={3} />
    </View>
  );
}

// Mood Card Skeleton - for mental health quick card
export function SkeletonMoodCard() {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.moodCard,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <Skeleton width={48} height={48} borderRadius={24} />
      <View style={styles.moodContent}>
        <Skeleton width={80} height={12} style={{ marginBottom: 6 }} />
        <Skeleton width={60} height={18} />
      </View>
      <View style={styles.moodStats}>
        <Skeleton width={40} height={20} borderRadius={4} style={{ marginRight: 8 }} />
        <Skeleton width={40} height={20} borderRadius={4} />
      </View>
    </View>
  );
}

// Section Card Skeleton - for health sections
export function SkeletonSectionCard() {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.sectionCard,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <Skeleton width={48} height={48} borderRadius={12} />
      <View style={styles.sectionContent}>
        <Skeleton width={120} height={16} style={{ marginBottom: 6 }} />
        <Skeleton width={160} height={13} />
      </View>
      <Skeleton width={32} height={32} borderRadius={8} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    gap: 14,
  },
  cardContent: {
    flex: 1,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    gap: 12,
  },
  listContent: {
    flex: 1,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  healthStats: {
    padding: 24,
    borderRadius: 20,
    backgroundColor: 'rgba(139, 92, 246, 0.3)',
  },
  moodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  moodContent: {
    flex: 1,
  },
  moodStats: {
    flexDirection: 'row',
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
  sectionContent: {
    flex: 1,
  },
});
