/**
 * ZENITH - Home Dashboard
 * Personal Life OS Overview
 */

import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  Activity,
  ArrowRight,
  Bot,
  Brain,
  Calendar,
  CheckCircle,
  ChevronRight,
  Circle,
  DollarSign,
  FileText,
  Flame,
  Heart,
  MessageCircle,
  Send,
  Sparkles,
  Target,
  TrendingUp,
  X,
  Zap,
} from 'lucide-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import NotificationBanner from '@/components/NotificationBanner';
import { useTheme } from '@/context/ThemeContext';
import { useActivitySummary } from '@/hooks/useActivity';
import { useGoalsSummary } from '@/hooks/useGoals';
import { useHealthSummary } from '@/hooks/useHealth';
import { getQuickAIResponse } from '@/lib/ai.service';

const GREETINGS = {
  morning: 'Good morning',
  afternoon: 'Good afternoon',
  evening: 'Good evening',
  night: 'Good night',
};

const MOTIVATIONAL_QUOTES = [
  "Small progress is still progress.",
  "Today is a new opportunity.",
  "You're building something great.",
  "One step at a time.",
  "Focus on what matters most.",
];

export default function HomeScreen() {
  const router = useRouter();
  const { colors, zenith, isDark } = useTheme();

  const [refreshing, setRefreshing] = useState(false);
  const [quote] = useState(MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)]);

  // Data Hooks
  const { summary: activitySummary, refresh: refreshActivity } = useActivitySummary();
  const { summary: goalsSummary, refresh: refreshGoals } = useGoalsSummary();
  const { summary: healthSummary, refresh: refreshHealth } = useHealthSummary();

  // Mini Chat State
  const [showMiniChat, setShowMiniChat] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatResponse, setChatResponse] = useState<string | null>(null);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  // Stagger animations for cards
  const statsAnims = useRef(
    Array.from({ length: 4 }, () => new Animated.Value(0))
  ).current;
  const moduleAnims = useRef(
    Array.from({ length: 4 }, () => new Animated.Value(0))
  ).current;

  useEffect(() => {
    // Main fade in
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();

    // Stagger stats cards
    Animated.stagger(
      80,
      statsAnims.map((anim) =>
        Animated.spring(anim, {
          toValue: 1,
          friction: 8,
          tension: 40,
          useNativeDriver: true,
        })
      )
    ).start();

    // Stagger module cards with delay
    setTimeout(() => {
      Animated.stagger(
        100,
        moduleAnims.map((anim) =>
          Animated.spring(anim, {
            toValue: 1,
            friction: 8,
            tension: 40,
            useNativeDriver: true,
          })
        )
      ).start();
    }, 300);
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return GREETINGS.morning;
    if (hour >= 12 && hour < 17) return GREETINGS.afternoon;
    if (hour >= 17 && hour < 21) return GREETINGS.evening;
    return GREETINGS.night;
  };

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric'
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([
      refreshActivity(),
      refreshGoals(),
      refreshHealth(),
    ]);
    setRefreshing(false);
  }, [refreshActivity, refreshGoals, refreshHealth]);

  const sendQuickChat = async () => {
    if (!chatInput.trim() || chatLoading) return;

    const userQuestion = chatInput.trim();
    setChatInput('');
    setChatLoading(true);
    setChatError(null);
    setChatResponse(null);

    try {
      const response = await getQuickAIResponse(userQuestion);
      setChatResponse(response);
    } catch (error) {
      setChatError(error instanceof Error ? error.message : 'Failed to get response');
    } finally {
      setChatLoading(false);
    }
  };

  const closeMiniChat = () => {
    setShowMiniChat(false);
    setChatInput('');
    setChatResponse(null);
    setChatError(null);
  };

  // Get mood from today's mental health entry or default
  const getMoodValue = () => {
    if (healthSummary?.todayMental?.mood_score) {
      const moodScore = healthSummary.todayMental.mood_score;
      if (moodScore >= 8) return 'Great';
      if (moodScore >= 6) return 'Good';
      if (moodScore >= 4) return 'Okay';
      if (moodScore >= 2) return 'Low';
      return 'Bad';
    }
    return '--';
  };

  // Get tasks count for today
  const getTasksValue = () => {
    if (activitySummary?.taskStats) {
      const { todayCount, completed, pending } = activitySummary.taskStats;
      if (todayCount > 0) {
        return `${completed}/${todayCount}`;
      }
      return pending > 0 ? `${pending}` : '0';
    }
    return '--';
  };

  // Get goals progress
  const getGoalsValue = () => {
    if (goalsSummary?.avgProgress !== undefined) {
      return `${Math.round(goalsSummary.avgProgress)}%`;
    }
    return '--';
  };

  // Calculate streak (days of consecutive activity)
  const getStreakValue = () => {
    // For now, show active goals count as a proxy for engagement
    if (goalsSummary?.activeGoals !== undefined) {
      return `${goalsSummary.activeGoals}`;
    }
    return '0';
  };

  // Quick Stats Data - connected to real data
  const quickStats = [
    { label: 'Mood', value: getMoodValue(), icon: Brain, color: zenith.modules.mind.primary },
    { label: 'Tasks', value: getTasksValue(), icon: Activity, color: zenith.modules.activity.primary },
    { label: 'Goals', value: getGoalsValue(), icon: Target, color: zenith.modules.goals.primary },
    { label: 'Active', value: getStreakValue(), icon: Flame, color: '#F59E0B' },
  ];

  // Module Quick Access
  const modules = [
    {
      id: 'mind',
      title: 'Mind',
      subtitle: 'Track your mood',
      icon: Brain,
      gradient: zenith.modules.mind.gradient,
      route: '/(modules)/mind'
    },
    {
      id: 'finance',
      title: 'Finance',
      subtitle: 'Manage money',
      icon: DollarSign,
      gradient: zenith.modules.finance.gradient,
      route: '/(modules)/finance'
    },
    {
      id: 'goals',
      title: 'Goals',
      subtitle: 'Track progress',
      icon: Target,
      gradient: zenith.modules.goals.gradient,
      route: '/(modules)/goals'
    },
    {
      id: 'health',
      title: 'Health',
      subtitle: 'Stay healthy',
      icon: Heart,
      gradient: zenith.modules.health.gradient,
      route: '/(modules)/health'
    },
  ];

  // Animated card press effect
  const AnimatedCard = ({
    children,
    onPress,
    style,
  }: {
    children: React.ReactNode;
    onPress: () => void;
    style?: any;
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

    return (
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
    );
  };

  const ModuleCard = ({ item, index }: { item: typeof modules[0]; index: number }) => (
    <Animated.View
      style={{
        width: '48%',
        opacity: moduleAnims[index],
        transform: [
          {
            translateY: moduleAnims[index].interpolate({
              inputRange: [0, 1],
              outputRange: [30, 0],
            }),
          },
          {
            scale: moduleAnims[index].interpolate({
              inputRange: [0, 1],
              outputRange: [0.9, 1],
            }),
          },
        ],
      }}
    >
      <AnimatedCard
        onPress={() => router.push(item.route as any)}
        style={styles.moduleCard}
      >
        <LinearGradient
          colors={item.gradient as [string, string]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.moduleCardGradient}
        >
          <item.icon size={24} color="#FFFFFF" />
          <View style={styles.moduleCardContent}>
            <Text style={styles.moduleCardTitle}>{item.title}</Text>
            <Text style={styles.moduleCardSubtitle}>{item.subtitle}</Text>
          </View>
          <View style={styles.moduleCardArrow}>
            <ArrowRight size={16} color="rgba(255,255,255,0.8)" />
          </View>
        </LinearGradient>
      </AnimatedCard>
    </Animated.View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header */}
        <Animated.View
          style={[
            styles.header,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
          ]}
        >
          <View>
            <View style={styles.dateRow}>
              <Sparkles size={14} color={zenith.primary.purple} />
              <Text style={[styles.dateText, { color: colors.textSecondary }]}>
                {today.toUpperCase()}
              </Text>
            </View>
            <Text style={[styles.greeting, { color: colors.text }]}>
              {getGreeting()}, Vishnu
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push('/(tabs)/settings')}
            activeOpacity={0.8}
          >
            <View style={[styles.avatar, { backgroundColor: zenith.primary.purple }]}>
              <Text style={styles.avatarText}>V</Text>
            </View>
          </TouchableOpacity>
        </Animated.View>

        {/* In-App Notification Banner */}
        <NotificationBanner
          onPress={() => router.push('/(modules)/relationships/important-dates')}
        />

        {/* Welcome Card with Mini Chat */}
        <Animated.View style={{ opacity: fadeAnim }}>
          <LinearGradient
            colors={[zenith.primary.purple, zenith.primary.purpleLight]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.welcomeCard}
          >
            <View style={styles.welcomeContent}>
              <View style={styles.welcomeBadge}>
                <Zap size={14} color="#FCD34D" />
                <Text style={styles.welcomeBadgeText}>ZENITH</Text>
              </View>

              {!showMiniChat ? (
                <>
                  <Text style={styles.welcomeQuote}>&quot;{quote}&quot;</Text>
                  <TouchableOpacity
                    style={styles.welcomeButton}
                    onPress={() => setShowMiniChat(true)}
                  >
                    <MessageCircle size={16} color={zenith.primary.purple} />
                    <Text style={styles.welcomeButtonText}>Quick Chat</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <View style={styles.miniChatContainer}>
                  <View style={styles.miniChatHeader}>
                    <Bot size={18} color="#FFFFFF" />
                    <Text style={styles.miniChatTitle}>Ask ZENITH AI</Text>
                    <TouchableOpacity onPress={closeMiniChat} style={styles.miniChatClose}>
                      <X size={18} color="rgba(255,255,255,0.8)" />
                    </TouchableOpacity>
                  </View>

                  {/* Chat Input */}
                  <View style={styles.miniChatInputRow}>
                    <TextInput
                      style={styles.miniChatInput}
                      placeholder="Ask anything..."
                      placeholderTextColor="rgba(255,255,255,0.5)"
                      value={chatInput}
                      onChangeText={setChatInput}
                      onSubmitEditing={sendQuickChat}
                      editable={!chatLoading}
                    />
                    <TouchableOpacity
                      style={[styles.miniChatSend, !chatInput.trim() && styles.miniChatSendDisabled]}
                      onPress={sendQuickChat}
                      disabled={!chatInput.trim() || chatLoading}
                    >
                      {chatLoading ? (
                        <ActivityIndicator size="small" color="#FFFFFF" />
                      ) : (
                        <Send size={16} color="#FFFFFF" />
                      )}
                    </TouchableOpacity>
                  </View>

                  {/* Response Area */}
                  {chatLoading && (
                    <View style={styles.miniChatResponse}>
                      <Text style={styles.miniChatResponseText}>Thinking...</Text>
                    </View>
                  )}

                  {chatResponse && (
                    <View style={styles.miniChatResponse}>
                      <Text style={styles.miniChatResponseText} numberOfLines={6}>
                        {chatResponse}
                      </Text>
                      <TouchableOpacity
                        style={styles.miniChatFullButton}
                        onPress={() => {
                          closeMiniChat();
                          router.push('/(tabs)/ai-chat');
                        }}
                      >
                        <Text style={styles.miniChatFullButtonText}>Continue in full chat</Text>
                        <ArrowRight size={14} color={zenith.primary.purple} />
                      </TouchableOpacity>
                    </View>
                  )}

                  {chatError && (
                    <View style={[styles.miniChatResponse, styles.miniChatError]}>
                      <Text style={styles.miniChatErrorText}>{chatError}</Text>
                    </View>
                  )}
                </View>
              )}
            </View>
            <View style={styles.welcomeDecor}>
              <Sparkles size={60} color="rgba(255,255,255,0.15)" />
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Quick Stats */}
        <View style={styles.statsGrid}>
          {quickStats.map((stat, index) => (
            <Animated.View
              key={stat.label}
              style={{
                flex: 1,
                opacity: statsAnims[index],
                transform: [
                  {
                    translateY: statsAnims[index].interpolate({
                      inputRange: [0, 1],
                      outputRange: [20, 0],
                    }),
                  },
                  {
                    scale: statsAnims[index].interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.8, 1],
                    }),
                  },
                ],
              }}
            >
              <AnimatedCard
                onPress={() => {
                  // Navigate to relevant module based on stat
                  if (stat.label === 'Mood') router.push('/(modules)/mind');
                  else if (stat.label === 'Tasks') router.push('/(modules)/activity');
                  else if (stat.label === 'Goals') router.push('/(modules)/goals');
                  else router.push('/(modules)/activity');
                }}
                style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              >
                <View style={[styles.statIcon, { backgroundColor: `${stat.color}15` }]}>
                  <stat.icon size={18} color={stat.color} />
                </View>
                <Text style={[styles.statValue, { color: colors.text }]}>{stat.value}</Text>
                <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{stat.label}</Text>
              </AnimatedCard>
            </Animated.View>
          ))}
        </View>

        {/* Quick Access Modules */}
        <Animated.View style={{ opacity: fadeAnim }}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Quick Access</Text>
            <TouchableOpacity
              style={styles.seeAllButton}
              onPress={() => router.push('/(tabs)/modules')}
            >
              <Text style={[styles.seeAllText, { color: zenith.primary.purple }]}>All Modules</Text>
              <ChevronRight size={16} color={zenith.primary.purple} />
            </TouchableOpacity>
          </View>
          <View style={styles.modulesGrid}>
            {modules.map((module, index) => (
              <ModuleCard key={module.id} item={module} index={index} />
            ))}
          </View>
        </Animated.View>

        {/* Today's Focus */}
        <Animated.View style={{ opacity: fadeAnim }}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Today&apos;s Focus</Text>
            <View style={[styles.focusBadge, { backgroundColor: `${zenith.modules.activity.primary}15` }]}>
              <Calendar size={14} color={zenith.modules.activity.primary} />
            </View>
          </View>
          <View style={[styles.focusCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            {activitySummary?.todaysTasks && activitySummary.todaysTasks.length > 0 ? (
              <View style={styles.tasksList}>
                {activitySummary.todaysTasks.slice(0, 5).map((task) => (
                  <View key={task.id} style={styles.taskItem}>
                    {task.status === 'completed' ? (
                      <CheckCircle size={20} color={zenith.modules.activity.primary} />
                    ) : (
                      <Circle size={20} color={colors.textTertiary} />
                    )}
                    <Text
                      style={[
                        styles.taskTitle,
                        { color: colors.text },
                        task.status === 'completed' && styles.taskCompleted,
                      ]}
                      numberOfLines={1}
                    >
                      {task.title}
                    </Text>
                  </View>
                ))}
                {activitySummary.todaysTasks.length > 5 && (
                  <Text style={[styles.moreTasksText, { color: colors.textSecondary }]}>
                    +{activitySummary.todaysTasks.length - 5} more tasks
                  </Text>
                )}
                <TouchableOpacity
                  style={[styles.focusButton, { backgroundColor: zenith.modules.activity.light }]}
                  onPress={() => router.push('/(modules)/activity')}
                >
                  <Text style={[styles.focusButtonText, { color: zenith.modules.activity.primary }]}>
                    View All Tasks
                  </Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.focusEmpty}>
                <Activity size={32} color={colors.textTertiary} />
                <Text style={[styles.focusEmptyTitle, { color: colors.textSecondary }]}>
                  No tasks for today
                </Text>
                <Text style={[styles.focusEmptySubtitle, { color: colors.textTertiary }]}>
                  Add tasks in the Activity module
                </Text>
                <TouchableOpacity
                  style={[styles.focusButton, { backgroundColor: zenith.modules.activity.light }]}
                  onPress={() => router.push('/(modules)/activity')}
                >
                  <Text style={[styles.focusButtonText, { color: zenith.modules.activity.primary }]}>
                    Go to Activity
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </Animated.View>

        {/* Quick Actions Row */}
        <Animated.View style={{ opacity: fadeAnim }}>
          <View style={styles.quickActionsRow}>
            <TouchableOpacity
              style={[styles.quickActionCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => router.push('/(modules)/documents')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: `${zenith.modules.documents.primary}15` }]}>
                <FileText size={20} color={zenith.modules.documents.primary} />
              </View>
              <Text style={[styles.quickActionTitle, { color: colors.text }]}>Documents</Text>
              <Text style={[styles.quickActionSub, { color: colors.textSecondary }]}>View files</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.quickActionCard, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={() => router.push('/(modules)/finance/analytics')}
            >
              <View style={[styles.quickActionIcon, { backgroundColor: `${zenith.modules.finance.primary}15` }]}>
                <TrendingUp size={20} color={zenith.modules.finance.primary} />
              </View>
              <Text style={[styles.quickActionTitle, { color: colors.text }]}>Analytics</Text>
              <Text style={[styles.quickActionSub, { color: colors.textSecondary }]}>View stats</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 100 },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  dateText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  greeting: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },

  // Welcome Card
  welcomeCard: {
    borderRadius: 24,
    padding: 24,
    marginBottom: 24,
    overflow: 'hidden',
    position: 'relative',
  },
  welcomeContent: {
    zIndex: 1,
  },
  welcomeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'flex-start',
    marginBottom: 16,
  },
  welcomeBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
  },
  welcomeQuote: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
    lineHeight: 26,
    marginBottom: 20,
    fontStyle: 'italic',
  },
  welcomeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  welcomeButtonText: {
    fontSize: 14,
    fontWeight: '700',
  },
  welcomeDecor: {
    position: 'absolute',
    right: 20,
    bottom: 20,
  },

  // Stats Grid
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 28,
  },
  statCard: {
    flex: 1,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    gap: 6,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
  },

  // Section Header
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  seeAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '600',
  },

  // Modules Grid
  modulesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 28,
  },
  moduleCard: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  moduleCardGradient: {
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  moduleCardContent: {
    flex: 1,
  },
  moduleCardTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  moduleCardSubtitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    marginTop: 2,
  },
  moduleCardArrow: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Focus Card
  focusBadge: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  focusCard: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 24,
  },
  focusEmpty: {
    padding: 32,
    alignItems: 'center',
    gap: 8,
  },
  focusEmptyTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 4,
  },
  focusEmptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
  },
  focusButton: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 12,
  },
  focusButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  tasksList: {
    padding: 16,
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  taskTitle: {
    fontSize: 15,
    fontWeight: '500',
    flex: 1,
  },
  taskCompleted: {
    textDecorationLine: 'line-through',
    opacity: 0.6,
  },
  moreTasksText: {
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
    paddingVertical: 8,
  },

  // Quick Actions Row
  quickActionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  quickActionCard: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    gap: 8,
  },
  quickActionIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  quickActionSub: {
    fontSize: 12,
  },

  // Mini Chat Widget
  miniChatContainer: {
    marginTop: 8,
  },
  miniChatHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  miniChatTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
  },
  miniChatClose: {
    padding: 4,
  },
  miniChatInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  miniChatInput: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: '#FFFFFF',
    fontSize: 15,
  },
  miniChatSend: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniChatSendDisabled: {
    opacity: 0.5,
  },
  miniChatResponse: {
    marginTop: 12,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 12,
    padding: 14,
  },
  miniChatResponseText: {
    color: '#FFFFFF',
    fontSize: 14,
    lineHeight: 20,
  },
  miniChatFullButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginTop: 12,
  },
  miniChatFullButtonText: {
    fontSize: 12,
    fontWeight: '600',
  },
  miniChatError: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
  },
  miniChatErrorText: {
    color: '#FEE2E2',
    fontSize: 14,
  },
});
