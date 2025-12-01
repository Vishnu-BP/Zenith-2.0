/**
 * ZENITH - Crisis Support Screen
 * Breathing exercises, grounding techniques, and emergency support
 */

import { useRouter } from 'expo-router';
import {
  Anchor,
  Ear,
  Eye,
  Hand,
  Heart,
  Phone,
  ShieldCheck,
  Sparkles,
  Wind,
  X,
} from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Linking,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';

// Motivation quotes
const MOTIVATION = [
  "This urge will pass. You are stronger than it.",
  "Think about why you started this journey.",
  "One minute at a time. You can do anything for one minute.",
  "Recovery is not a straight line. Stay the course.",
  "You deserve a life free from this.",
  "Focus on your breath, not the noise in your head.",
  "Every moment you resist makes you stronger.",
  "Your future self will thank you for this moment.",
];

// Default reasons (user can customize later)
const REASONS = [
  { text: "For my family and loved ones", icon: Heart },
  { text: "To feel healthy and energized", icon: Sparkles },
  { text: "To be proud of myself", icon: ShieldCheck },
  { text: "For my future goals and dreams", icon: Eye },
];

// Grounding technique - 5-4-3-2-1
const GROUNDING_STEPS = [
  { count: 5, sense: 'SEE', icon: Eye, color: '#3B82F6', prompt: 'Name 5 things you can see around you' },
  { count: 4, sense: 'TOUCH', icon: Hand, color: '#10B981', prompt: 'Name 4 things you can physically feel' },
  { count: 3, sense: 'HEAR', icon: Ear, color: '#8B5CF6', prompt: 'Name 3 things you can hear right now' },
  { count: 2, sense: 'SMELL', icon: Wind, color: '#F59E0B', prompt: 'Name 2 things you can smell' },
  { count: 1, sense: 'TASTE', icon: Heart, color: '#EF4444', prompt: 'Name 1 thing you can taste' },
];

// Emergency contacts
const EMERGENCY_CONTACTS = [
  { name: 'Crisis Helpline', number: '100', description: 'Suicide & Crisis Lifeline (US)' },
  { name: 'SACHIN', number: '6362585378', description: 'Dost for Mental Health' },
];

type Mode = 'breathe' | 'grounding' | 'reasons' | 'emergency';

export default function CrisisScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const [textIndex, setTextIndex] = useState(0);
  const [mode, setMode] = useState<Mode>('breathe');
  const [groundingStep, setGroundingStep] = useState(0);
  const [breathPhase, setBreathPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');

  // Breathing Animation Loop
  useEffect(() => {
    let phaseTimeout: ReturnType<typeof setTimeout>;

    const runBreathCycle = () => {
      // Inhale (4 seconds)
      setBreathPhase('inhale');
      Animated.timing(scaleAnim, {
        toValue: 1.8,
        duration: 4000,
        useNativeDriver: true,
      }).start(() => {
        // Hold (2 seconds)
        setBreathPhase('hold');
        phaseTimeout = setTimeout(() => {
          // Exhale (4 seconds)
          setBreathPhase('exhale');
          Animated.timing(scaleAnim, {
            toValue: 1,
            duration: 4000,
            useNativeDriver: true,
          }).start(() => {
            runBreathCycle();
          });
        }, 2000);
      });
    };

    runBreathCycle();

    const interval = setInterval(() => {
      setTextIndex((prev) => (prev + 1) % MOTIVATION.length);
    }, 8000);

    return () => {
      scaleAnim.stopAnimation();
      clearTimeout(phaseTimeout);
      clearInterval(interval);
    };
  }, []);

  const handleCall = (number: string) => {
    const phoneNumber = Platform.OS === 'ios' ? `telprompt:${number}` : `tel:${number}`;
    Linking.openURL(phoneNumber);
  };

  const nextGroundingStep = () => {
    if (groundingStep < GROUNDING_STEPS.length - 1) {
      setGroundingStep(groundingStep + 1);
    } else {
      setGroundingStep(0);
    }
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 24,
      paddingVertical: 16,
    },
    headerSubtitle: {
      color: colors.textSecondary,
      fontSize: 14,
      fontWeight: '600',
      textTransform: 'uppercase',
      letterSpacing: 1,
    },
    headerTitle: {
      color: colors.text,
      fontSize: 28,
      fontWeight: '800',
    },
    closeBtn: {
      padding: 10,
      backgroundColor: colors.iconBg,
      borderRadius: 50,
    },
    tabsContainer: {
      paddingHorizontal: 16,
      marginBottom: 16,
    },
    tabsBackground: {
      flexDirection: 'row',
      padding: 4,
      borderRadius: 16,
      backgroundColor: colors.iconBg,
    },
    tab: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingVertical: 10,
      borderRadius: 12,
    },
    activeTab: {
      backgroundColor: colors.card,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 3,
      elevation: 3,
    },
    tabText: {
      color: colors.textSecondary,
      fontWeight: '600',
      fontSize: 12,
    },
    activeTabText: {
      color: colors.text,
      fontWeight: '700',
    },
    content: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
      padding: 20,
    },
    // Breathe styles
    centerContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'space-around',
    },
    instructionContainer: {
      alignItems: 'center',
      marginTop: 20,
    },
    instructionLabel: {
      color: colors.text,
      fontSize: 22,
      fontWeight: '700',
    },
    instructionSub: {
      color: colors.textSecondary,
      fontSize: 16,
      marginTop: 5,
    },
    breathPhaseText: {
      color: '#0EA5E9',
      fontSize: 18,
      fontWeight: '700',
      marginTop: 12,
      textTransform: 'uppercase',
      letterSpacing: 2,
    },
    circleWrapper: {
      height: 280,
      justifyContent: 'center',
      alignItems: 'center',
      position: 'relative',
    },
    breathingCircle: {
      width: 200,
      height: 200,
      borderRadius: 100,
      backgroundColor: isDark ? '#1E3A5F' : '#BAE6FD',
      position: 'absolute',
    },
    breathingCircleCore: {
      width: 200,
      height: 200,
      borderRadius: 100,
      backgroundColor: isDark ? '#0EA5E9' : '#7DD3FC',
      opacity: 0.4,
      position: 'absolute',
    },
    centerAnchor: {
      width: 60,
      height: 60,
      backgroundColor: '#0EA5E9',
      borderRadius: 30,
      justifyContent: 'center',
      alignItems: 'center',
      elevation: 10,
      shadowColor: '#0EA5E9',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 10,
    },
    quoteContainer: {
      paddingHorizontal: 30,
      height: 100,
      justifyContent: 'center',
    },
    quote: {
      color: colors.textSecondary,
      fontSize: 17,
      textAlign: 'center',
      fontStyle: 'italic',
      lineHeight: 26,
      fontWeight: '500',
    },
    // Grounding styles
    groundingContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 20,
    },
    groundingTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 8,
    },
    groundingSubtitle: {
      fontSize: 14,
      color: colors.textSecondary,
      marginBottom: 30,
      textAlign: 'center',
    },
    groundingCard: {
      width: '100%',
      backgroundColor: colors.card,
      borderRadius: 24,
      padding: 32,
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 12,
      elevation: 4,
    },
    groundingIcon: {
      width: 80,
      height: 80,
      borderRadius: 40,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 20,
    },
    groundingCount: {
      fontSize: 48,
      fontWeight: '800',
      color: colors.text,
    },
    groundingSense: {
      fontSize: 20,
      fontWeight: '700',
      marginTop: 8,
    },
    groundingPrompt: {
      fontSize: 16,
      color: colors.textSecondary,
      textAlign: 'center',
      marginTop: 16,
      lineHeight: 24,
    },
    groundingProgress: {
      flexDirection: 'row',
      gap: 8,
      marginTop: 24,
    },
    groundingDot: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: colors.border,
    },
    groundingDotActive: {
      backgroundColor: '#0EA5E9',
    },
    nextButton: {
      backgroundColor: '#0EA5E9',
      paddingHorizontal: 40,
      paddingVertical: 16,
      borderRadius: 16,
      marginTop: 30,
    },
    nextButtonText: {
      color: '#fff',
      fontSize: 16,
      fontWeight: '700',
    },
    // Reasons styles
    reasonsContainer: {
      flex: 1,
      paddingTop: 10,
    },
    reasonsTitle: {
      fontSize: 20,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 20,
    },
    reasonCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
      backgroundColor: colors.card,
      paddingVertical: 18,
      paddingHorizontal: 20,
      borderRadius: 16,
      marginBottom: 12,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
      elevation: 2,
      borderWidth: 1,
      borderColor: colors.border,
    },
    reasonIconContainer: {
      backgroundColor: '#FEE2E2',
      padding: 12,
      borderRadius: 14,
    },
    reasonText: {
      color: colors.text,
      fontSize: 16,
      fontWeight: '600',
      flex: 1,
    },
    subtext: {
      color: colors.textSecondary,
      textAlign: 'center',
      marginTop: 30,
      fontSize: 14,
      lineHeight: 22,
    },
    // Emergency styles
    emergencyContainer: {
      flex: 1,
      paddingTop: 10,
    },
    emergencyTitle: {
      fontSize: 20,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 8,
    },
    emergencySubtitle: {
      fontSize: 14,
      color: colors.textSecondary,
      marginBottom: 24,
    },
    emergencyCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 20,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    emergencyName: {
      fontSize: 18,
      fontWeight: '700',
      color: colors.text,
    },
    emergencyDesc: {
      fontSize: 13,
      color: colors.textSecondary,
      marginTop: 4,
    },
    callButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
      backgroundColor: '#10B981',
      paddingVertical: 14,
      borderRadius: 12,
      marginTop: 16,
    },
    callButtonText: {
      color: '#fff',
      fontSize: 16,
      fontWeight: '700',
    },
    emergencyNote: {
      backgroundColor: isDark ? '#1E293B' : '#FEF3C7',
      padding: 16,
      borderRadius: 12,
      marginTop: 20,
    },
    emergencyNoteText: {
      color: isDark ? '#FCD34D' : '#92400E',
      fontSize: 14,
      lineHeight: 22,
    },
    // Footer
    footer: {
      padding: 20,
      paddingBottom: Platform.OS === 'ios' ? 0 : 20,
    },
    exitButton: {
      backgroundColor: '#10B981',
      padding: 18,
      borderRadius: 16,
      alignItems: 'center',
      shadowColor: '#10B981',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 5,
    },
    exitText: {
      color: '#fff',
      fontSize: 17,
      fontWeight: 'bold',
      letterSpacing: 0.5,
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} backgroundColor={colors.background} />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerSubtitle}>Stay Strong</Text>
          <Text style={styles.headerTitle}>SOS Support</Text>
        </View>
        <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
          <X color={colors.textSecondary} size={24} />
        </TouchableOpacity>
      </View>

      {/* Tab Switcher */}
      <View style={styles.tabsContainer}>
        <View style={styles.tabsBackground}>
          <TouchableOpacity
            onPress={() => setMode('breathe')}
            style={[styles.tab, mode === 'breathe' && styles.activeTab]}
          >
            <Wind color={mode === 'breathe' ? '#0EA5E9' : colors.textSecondary} size={16} strokeWidth={2.5} />
            <Text style={[styles.tabText, mode === 'breathe' && styles.activeTabText]}>Breathe</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setMode('grounding')}
            style={[styles.tab, mode === 'grounding' && styles.activeTab]}
          >
            <Anchor color={mode === 'grounding' ? '#0EA5E9' : colors.textSecondary} size={16} strokeWidth={2.5} />
            <Text style={[styles.tabText, mode === 'grounding' && styles.activeTabText]}>Ground</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setMode('reasons')}
            style={[styles.tab, mode === 'reasons' && styles.activeTab]}
          >
            <Heart color={mode === 'reasons' ? '#EF4444' : colors.textSecondary} size={16} strokeWidth={2.5} />
            <Text style={[styles.tabText, mode === 'reasons' && styles.activeTabText]}>Why</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setMode('emergency')}
            style={[styles.tab, mode === 'emergency' && styles.activeTab]}
          >
            <Phone color={mode === 'emergency' ? '#10B981' : colors.textSecondary} size={16} strokeWidth={2.5} />
            <Text style={[styles.tabText, mode === 'emergency' && styles.activeTabText]}>Help</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.content}>
        {mode === 'breathe' ? (
          // BREATHING VIEW
          <View style={styles.centerContainer}>
            <View style={styles.instructionContainer}>
              <Text style={styles.instructionLabel}>Focus on the circle</Text>
              <Text style={styles.instructionSub}>Follow the rhythm with your breath</Text>
              <Text style={styles.breathPhaseText}>
                {breathPhase === 'inhale' ? 'Breathe In...' : breathPhase === 'hold' ? 'Hold...' : 'Breathe Out...'}
              </Text>
            </View>

            <View style={styles.circleWrapper}>
              <Animated.View
                style={[
                  styles.breathingCircle,
                  {
                    transform: [{ scale: scaleAnim }],
                    opacity: scaleAnim.interpolate({
                      inputRange: [1, 1.8],
                      outputRange: [0.6, 0],
                    }),
                  },
                ]}
              />
              <Animated.View
                style={[
                  styles.breathingCircleCore,
                  { transform: [{ scale: scaleAnim }] },
                ]}
              />
              <View style={styles.centerAnchor}>
                <Anchor color="#fff" size={24} />
              </View>
            </View>

            <View style={styles.quoteContainer}>
              <Text style={styles.quote}>&quot;{MOTIVATION[textIndex]}&quot;</Text>
            </View>
          </View>
        ) : mode === 'grounding' ? (
          // GROUNDING VIEW (5-4-3-2-1 Technique)
          <View style={styles.groundingContainer}>
            <Text style={styles.groundingTitle}>5-4-3-2-1 Grounding</Text>
            <Text style={styles.groundingSubtitle}>
              Use your senses to anchor yourself in the present moment
            </Text>

            <View style={styles.groundingCard}>
              <View style={[styles.groundingIcon, { backgroundColor: `${GROUNDING_STEPS[groundingStep].color}20` }]}>
                {React.createElement(GROUNDING_STEPS[groundingStep].icon, {
                  size: 36,
                  color: GROUNDING_STEPS[groundingStep].color,
                })}
              </View>
              <Text style={styles.groundingCount}>{GROUNDING_STEPS[groundingStep].count}</Text>
              <Text style={[styles.groundingSense, { color: GROUNDING_STEPS[groundingStep].color }]}>
                {GROUNDING_STEPS[groundingStep].sense}
              </Text>
              <Text style={styles.groundingPrompt}>{GROUNDING_STEPS[groundingStep].prompt}</Text>

              <View style={styles.groundingProgress}>
                {GROUNDING_STEPS.map((_, index) => (
                  <View
                    key={index}
                    style={[
                      styles.groundingDot,
                      index <= groundingStep && styles.groundingDotActive,
                    ]}
                  />
                ))}
              </View>
            </View>

            <TouchableOpacity style={styles.nextButton} onPress={nextGroundingStep}>
              <Text style={styles.nextButtonText}>
                {groundingStep === GROUNDING_STEPS.length - 1 ? 'Start Over' : 'Next'}
              </Text>
            </TouchableOpacity>
          </View>
        ) : mode === 'reasons' ? (
          // REASONS VIEW
          <ScrollView style={styles.reasonsContainer} showsVerticalScrollIndicator={false}>
            <Text style={styles.reasonsTitle}>Why I am doing this</Text>
            {REASONS.map((reason, index) => (
              <View key={index} style={styles.reasonCard}>
                <View style={styles.reasonIconContainer}>
                  <reason.icon color="#EF4444" size={22} />
                </View>
                <Text style={styles.reasonText}>{reason.text}</Text>
              </View>
            ))}
            <Text style={styles.subtext}>
              Remember your &quot;Why&quot; — it&apos;s stronger than any urge.{'\n'}
              You&apos;ve come this far for a reason.
            </Text>
          </ScrollView>
        ) : (
          // EMERGENCY VIEW
          <ScrollView style={styles.emergencyContainer} showsVerticalScrollIndicator={false}>
            <Text style={styles.emergencyTitle}>Need to talk?</Text>
            <Text style={styles.emergencySubtitle}>
              Professional help is available 24/7. You are not alone.
            </Text>

            {EMERGENCY_CONTACTS.map((contact, index) => (
              <View key={index} style={styles.emergencyCard}>
                <Text style={styles.emergencyName}>{contact.name}</Text>
                <Text style={styles.emergencyDesc}>{contact.description}</Text>
                <TouchableOpacity
                  style={styles.callButton}
                  onPress={() => handleCall(contact.number)}
                >
                  <Phone color="#fff" size={20} />
                  <Text style={styles.callButtonText}>Call {contact.number}</Text>
                </TouchableOpacity>
              </View>
            ))}

            <View style={styles.emergencyNote}>
              <Text style={styles.emergencyNoteText}>
                If you&apos;re in immediate danger, please call your local emergency services (911 in the US).
              </Text>
            </View>
          </ScrollView>
        )}
      </View>

      {/* Bottom Button */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.exitButton} onPress={() => router.back()}>
          <Text style={styles.exitText}>I&apos;m Feeling Better</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
