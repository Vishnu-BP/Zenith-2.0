/**
 * ZENITH - Modules Grid Screen
 * Hub for accessing all feature modules
 */

import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  BookOpen,
  Brain,
  CheckSquare,
  FileText,
  Heart,
  Target,
  Users,
  Wallet,
} from 'lucide-react-native';
import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import { ModuleConfig } from '@/constants/theme';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48 - 16) / 2; // 48 = padding, 16 = gap

// Icon mapping
const IconMap = {
  BookOpen,
  Brain,
  CheckSquare,
  FileText,
  Heart,
  Target,
  Users,
  Wallet,
};

interface ModuleCardProps {
  id: string;
  title: string;
  description: string;
  icon: keyof typeof IconMap;
  gradient: string[];
  route: string;
  onPress: () => void;
  index: number;
  animValue: Animated.Value;
}

const ModuleCard = ({ title, description, icon, gradient, onPress, animValue }: ModuleCardProps) => {
  const { shadows } = useTheme();
  const Icon = IconMap[icon];
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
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

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  return (
    <Animated.View
      style={{
        opacity: animValue,
        transform: [
          {
            translateY: animValue.interpolate({
              inputRange: [0, 1],
              outputRange: [40, 0],
            }),
          },
          {
            scale: animValue.interpolate({
              inputRange: [0, 1],
              outputRange: [0.8, 1],
            }),
          },
        ],
      }}
    >
      <Pressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <Animated.View
          style={[
            styles.cardContainer,
            shadows.md,
            { transform: [{ scale: scaleAnim }] },
          ]}
        >
          <LinearGradient
            colors={gradient as [string, string]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.card}
          >
            <View style={styles.iconContainer}>
              <Icon size={32} color="#FFFFFF" strokeWidth={2} />
            </View>
            <Text style={styles.cardTitle}>{title}</Text>
            <Text style={styles.cardDescription}>{description}</Text>
          </LinearGradient>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
};

export default function ModulesScreen() {
  const { colors } = useTheme();
  const router = useRouter();

  // Stagger animations for module cards
  const cardAnims = useRef(
    Array.from({ length: 8 }, () => new Animated.Value(0))
  ).current;

  useEffect(() => {
    Animated.stagger(
      80,
      cardAnims.map((anim) =>
        Animated.spring(anim, {
          toValue: 1,
          friction: 8,
          tension: 40,
          useNativeDriver: true,
        })
      )
    ).start();
  }, []);

  const modules = [
    {
      ...ModuleConfig.mind,
      gradient: ['#8B5CF6', '#6B46C1'],
    },
    {
      ...ModuleConfig.documents,
      gradient: ['#3B82F6', '#1D4ED8'],
    },
    {
      ...ModuleConfig.finance,
      gradient: ['#10B981', '#059669'],
    },
    {
      ...ModuleConfig.goals,
      gradient: ['#F59E0B', '#D97706'],
    },
    {
      ...ModuleConfig.activity,
      gradient: ['#EC4899', '#DB2777'],
    },
    {
      ...ModuleConfig.health,
      gradient: ['#EF4444', '#DC2626'],
    },
    {
      ...ModuleConfig.relationships,
      gradient: ['#EC4899', '#DB2777'],
    },
    {
      ...ModuleConfig.learning,
      gradient: ['#8B5CF6', '#7C3AED'],
    },
  ];

  const handleModulePress = (route: string) => {
    router.push(route as any);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Modules</Text>
        <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
          Access all ZENITH features
        </Text>
      </View>

      {/* Modules Grid */}
      <ScrollView
        contentContainerStyle={styles.grid}
        showsVerticalScrollIndicator={false}
      >
        {modules.map((module, index) => (
          <ModuleCard
            key={module.id}
            id={module.id}
            title={module.title}
            description={module.description}
            icon={module.icon as keyof typeof IconMap}
            gradient={module.gradient}
            route={module.route}
            onPress={() => handleModulePress(module.route)}
            index={index}
            animValue={cardAnims[index]}
          />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 24,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 16,
    marginTop: 4,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 24,
    gap: 16,
    paddingBottom: 100,
  },
  cardContainer: {
    width: CARD_WIDTH,
    borderRadius: 20,
    overflow: 'hidden',
  },
  card: {
    width: '100%',
    aspectRatio: 1,
    padding: 20,
    justifyContent: 'flex-end',
  },
  iconContainer: {
    position: 'absolute',
    top: 20,
    left: 20,
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  cardDescription: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
  },
});
