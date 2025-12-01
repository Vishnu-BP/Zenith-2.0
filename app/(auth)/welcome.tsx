/**
 * ZENITH - Welcome/Onboarding Screen
 * "Reach Your Peak"
 */

import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import {
  ArrowRight,
  Brain,
  Heart,
  Mountain,
  Sparkles,
  Target,
  Wallet,
  Zap,
} from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  FlatList,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// ZENITH Brand Colors
const ZENITH_PURPLE = '#6B46C1';
const ZENITH_PURPLE_LIGHT = '#8B5CF6';
const ZENITH_GOLD = '#F6AD55';

// Onboarding slides
const SLIDES = [
  {
    id: '1',
    title: 'Your Life, Organized',
    description:
      'Track finances, goals, health, and more—all in one powerful app designed to help you thrive.',
    icon: Target,
    gradient: [ZENITH_PURPLE, ZENITH_PURPLE_LIGHT],
  },
  {
    id: '2',
    title: 'AI-Powered Insights',
    description:
      'Get personalized suggestions and discover patterns across all aspects of your life.',
    icon: Sparkles,
    gradient: [ZENITH_PURPLE_LIGHT, '#EC4899'],
  },
  {
    id: '3',
    title: 'Track Everything',
    description:
      'Finance, goals, health, documents, activities—six powerful modules at your fingertips.',
    icon: Wallet,
    gradient: ['#10B981', '#059669'],
  },
  {
    id: 'welcome',
    title: 'Welcome to ZENITH',
    description: 'Reach Your Peak. Your journey to a better life starts today.',
    icon: Mountain,
    gradient: [ZENITH_PURPLE, ZENITH_GOLD],
  },
];

// Animated Icon Component
const AnimatedIcon = ({
  Icon,
  gradient,
  size = 120,
  delay = 0,
}: {
  Icon: any;
  gradient: string[];
  size?: number;
  delay?: number;
}) => {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Entrance animation
    Animated.sequence([
      Animated.delay(delay),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();

    // Continuous rotation
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 20000,
        useNativeDriver: true,
      })
    ).start();

    // Pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const rotation = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Animated.View
      style={[
        styles.iconContainer,
        {
          transform: [{ scale: scaleAnim }, { scale: pulseAnim }, { rotate: rotation }],
        },
      ]}
    >
      <LinearGradient
        colors={gradient as [string, string]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.iconGradient, { width: size, height: size, borderRadius: size / 2 }]}
      >
        <Icon size={size * 0.4} color="#fff" strokeWidth={2.5} />
      </LinearGradient>
    </Animated.View>
  );
};

export default function WelcomeScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;
  const slidesRef = useRef<FlatList>(null);

  const viewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems && viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index);
    }
  }).current;

  const viewConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

  const renderItem = ({ item }: { item: (typeof SLIDES)[0] }) => {
    // FINAL WELCOME SLIDE
    if (item.id === 'welcome') {
      return (
        <View style={[styles.slide, { width }]}>
          <View style={styles.welcomeContainer}>
            <View style={styles.heroIconContainer}>
              <AnimatedIcon Icon={item.icon} gradient={item.gradient} size={200} delay={200} />
            </View>

            <Text style={styles.welcomeTitle}>{item.title}</Text>
            <Text style={styles.welcomeTagline}>Reach Your Peak</Text>
            <Text style={styles.welcomeDesc}>{item.description}</Text>

            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={styles.primaryButton}
                activeOpacity={0.8}
                onPress={() => router.push('/(auth)/sign-in')}
              >
                <LinearGradient
                  colors={[ZENITH_PURPLE, ZENITH_PURPLE_LIGHT]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.primaryButtonGradient}
                >
                  <Text style={styles.primaryButtonText}>Sign In</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.secondaryButton}
                activeOpacity={0.8}
                onPress={() => router.push('/(auth)/sign-up')}
              >
                <Text style={styles.secondaryButtonText}>Create Account</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      );
    }

    // STANDARD ONBOARDING SLIDES
    return (
      <View style={[styles.slide, { width }]}>
        <View style={styles.iconWrapper}>
          <AnimatedIcon Icon={item.icon} gradient={item.gradient} size={240} />
        </View>

        <View style={styles.textContainer}>
          <Text style={[styles.title, { color: item.gradient[0] }]}>{item.title}</Text>
          <Text style={styles.description}>{item.description}</Text>
        </View>
      </View>
    );
  };

  const handleNext = () => {
    if (currentIndex < SLIDES.length - 1) {
      const nextIndex = currentIndex + 1;
      slidesRef.current?.scrollToOffset({
        offset: nextIndex * width,
        animated: true,
      });
      setCurrentIndex(nextIndex);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Logo */}
      <View style={styles.logoContainer}>
        <Text style={styles.logoText}>ZENITH</Text>
      </View>

      {/* SLIDER */}
      <View style={{ flex: 3 }}>
        <FlatList
          data={SLIDES}
          renderItem={renderItem}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          bounces={false}
          keyExtractor={(item) => item.id}
          getItemLayout={(_, index) => ({
            length: width,
            offset: width * index,
            index,
          })}
          onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
            useNativeDriver: false,
          })}
          onViewableItemsChanged={viewableItemsChanged}
          viewabilityConfig={viewConfig}
          ref={slidesRef}
          scrollEventThrottle={16}
        />
      </View>

      {/* FOOTER - Hide on last slide */}
      {currentIndex < SLIDES.length - 1 && (
        <View style={styles.footer}>
          <View style={styles.paginator}>
            {SLIDES.map((_, i) => {
              const inputRange = [(i - 1) * width, i * width, (i + 1) * width];
              const dotWidth = scrollX.interpolate({
                inputRange,
                outputRange: [8, 24, 8],
                extrapolate: 'clamp',
              });
              const opacity = scrollX.interpolate({
                inputRange,
                outputRange: [0.3, 1, 0.3],
                extrapolate: 'clamp',
              });

              return (
                <Animated.View
                  key={i.toString()}
                  style={[
                    styles.dot,
                    { width: dotWidth, opacity, backgroundColor: ZENITH_PURPLE },
                  ]}
                />
              );
            })}
          </View>

          <TouchableOpacity style={styles.nextButton} onPress={handleNext} activeOpacity={0.8}>
            <LinearGradient
              colors={[ZENITH_PURPLE, ZENITH_PURPLE_LIGHT]}
              style={styles.nextButtonGradient}
            >
              <ArrowRight color="#fff" size={24} />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  logoContainer: {
    paddingTop: 16,
    paddingHorizontal: 24,
  },
  logoText: {
    fontSize: 24,
    fontWeight: '800',
    color: ZENITH_PURPLE,
    letterSpacing: 2,
  },
  slide: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },

  // Standard Slide
  iconWrapper: {
    width: 320,
    height: 320,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconGradient: {
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 8,
  },
  textContainer: {
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    marginBottom: 16,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 24,
  },

  // Welcome Slide
  welcomeContainer: {
    alignItems: 'center',
    width: '100%',
  },
  heroIconContainer: {
    width: 280,
    height: 280,
    marginBottom: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  welcomeTitle: {
    fontSize: 36,
    fontWeight: '800',
    color: ZENITH_PURPLE,
    marginBottom: 4,
    textAlign: 'center',
  },
  welcomeTagline: {
    fontSize: 18,
    fontWeight: '600',
    color: ZENITH_GOLD,
    marginBottom: 12,
  },
  welcomeDesc: {
    fontSize: 16,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 48,
    lineHeight: 24,
    paddingHorizontal: 20,
  },

  buttonContainer: {
    width: '100%',
    gap: 16,
  },
  primaryButton: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: ZENITH_PURPLE,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryButtonGradient: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  secondaryButton: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: ZENITH_PURPLE,
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: ZENITH_PURPLE,
    fontSize: 18,
    fontWeight: '700',
  },

  // Footer
  footer: {
    height: 100,
    justifyContent: 'space-between',
    paddingHorizontal: 32,
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 20,
  },
  paginator: {
    flexDirection: 'row',
    height: 64,
    alignItems: 'center',
  },
  dot: {
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  nextButton: {},
  nextButtonGradient: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: ZENITH_PURPLE,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
});
