/**
 * ZENITH - AI Chat Screen
 * Unified AI companion for all queries
 * Features haptic feedback and model info on response
 */

import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import {
  AlertCircle,
  Bot,
  CheckCircle,
  Mic,
  Send,
  Sparkles,
  User,
  Zap,
} from 'lucide-react-native';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/context/ThemeContext';
import { getAIResponse, getModelDisplayName } from '@/lib/ai.service';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  isError?: boolean;
  modelUsed?: string;
}

const INITIAL_MESSAGE: Message = {
  id: '1',
  role: 'assistant',
  content: "Hello! I'm your ZENITH AI companion. I can help you with:\n\n• Tracking your spending and budgets\n• Managing your goals and tasks\n• Understanding your mood patterns\n• Finding your documents\n• Health insights and tips\n\nHow can I help you today?",
  timestamp: new Date(),
};

// Animated loading dots component
const LoadingDots = ({ color }: { color: string }) => {
  const dot1 = useRef(new Animated.Value(0)).current;
  const dot2 = useRef(new Animated.Value(0)).current;
  const dot3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animate = (dot: Animated.Value, delay: number) => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(dot, {
            toValue: 1,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(dot, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };

    animate(dot1, 0);
    animate(dot2, 150);
    animate(dot3, 300);
  }, []);

  const dotStyle = (animValue: Animated.Value) => ({
    opacity: animValue.interpolate({
      inputRange: [0, 1],
      outputRange: [0.3, 1],
    }),
    transform: [
      {
        scale: animValue.interpolate({
          inputRange: [0, 1],
          outputRange: [1, 1.2],
        }),
      },
    ],
  });

  return (
    <View style={styles.dotsContainer}>
      <Animated.View style={[styles.dot, { backgroundColor: color }, dotStyle(dot1)]} />
      <Animated.View style={[styles.dot, { backgroundColor: color }, dotStyle(dot2)]} />
      <Animated.View style={[styles.dot, { backgroundColor: color }, dotStyle(dot3)]} />
    </View>
  );
};

export default function AIChatScreen() {
  const { colors, zenith, isDark } = useTheme();
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentModel, setCurrentModel] = useState<string | null>(null);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');
  const flatListRef = useRef<FlatList>(null);
  const notificationAnim = useRef(new Animated.Value(0)).current;

  // Show notification toast
  const showNotificationToast = (message: string) => {
    setNotificationMessage(message);
    setShowNotification(true);

    Animated.sequence([
      Animated.timing(notificationAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.delay(2500),
      Animated.timing(notificationAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setShowNotification(false);
    });
  };

  const sendMessage = async () => {
    if (!inputText.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputText.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    const userInput = inputText.trim();
    setInputText('');
    setIsLoading(true);
    setCurrentModel(null);

    // Scroll to bottom
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);

    try {
      // Build conversation history for context
      const conversationHistory = messages
        .filter((m) => m.id !== '1') // Exclude initial greeting
        .map((m) => ({
          role: m.role as 'user' | 'assistant',
          content: m.content,
        }));

      // Add current user message
      conversationHistory.push({ role: 'user', content: userInput });

      let modelUsed = '';

      // Get AI response with multi-model fallback
      const response = await getAIResponse(conversationHistory, (model) => {
        modelUsed = model;
        setCurrentModel(model);
      });

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
        timestamp: new Date(),
        modelUsed,
      };
      setMessages((prev) => [...prev, assistantMessage]);

      // Haptic feedback on success
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      // Show notification toast
      const modelName = getModelDisplayName(modelUsed);
      showNotificationToast(`Response received via ${modelName}`);
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: error instanceof Error ? error.message : 'Something went wrong. Please try again.',
        timestamp: new Date(),
        isError: true,
      };
      setMessages((prev) => [...prev, errorMessage]);

      // Haptic feedback on error
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setIsLoading(false);
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isUser = item.role === 'user';
    const isError = item.isError;

    return (
      <View style={[styles.messageRow, isUser && styles.messageRowUser]}>
        {/* Avatar */}
        {!isUser && (
          <View style={[styles.avatar, { backgroundColor: isError ? '#FEE2E2' : zenith.primary.purple }]}>
            {isError ? (
              <AlertCircle size={20} color="#EF4444" />
            ) : (
              <Bot size={20} color="#FFFFFF" />
            )}
          </View>
        )}

        {/* Message Bubble */}
        <View style={styles.messageContainer}>
          <View
            style={[
              styles.messageBubble,
              isUser
                ? { backgroundColor: zenith.primary.purple }
                : isError
                  ? { backgroundColor: '#FEF2F2', borderColor: '#FECACA', borderWidth: 1 }
                  : { backgroundColor: colors.card, borderColor: colors.border, borderWidth: 1 },
            ]}
          >
            <Text
              style={[
                styles.messageText,
                { color: isUser ? '#FFFFFF' : isError ? '#DC2626' : colors.text },
              ]}
            >
              {item.content}
            </Text>
          </View>
          {/* Model badge for AI messages */}
          {!isUser && item.modelUsed && (
            <View style={styles.modelBadge}>
              <Zap size={10} color={colors.textTertiary} />
              <Text style={[styles.modelBadgeText, { color: colors.textTertiary }]}>
                {getModelDisplayName(item.modelUsed)}
              </Text>
            </View>
          )}
        </View>

        {/* User Avatar */}
        {isUser && (
          <View style={[styles.avatar, { backgroundColor: colors.iconBg }]}>
            <User size={20} color={colors.icon} />
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
      {/* Notification Toast */}
      {showNotification && (
        <Animated.View
          style={[
            styles.notificationToast,
            {
              backgroundColor: zenith.primary.purple,
              opacity: notificationAnim,
              transform: [
                {
                  translateY: notificationAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-50, 0],
                  }),
                },
              ],
            },
          ]}
        >
          <CheckCircle size={16} color="#FFFFFF" />
          <Text style={styles.notificationText}>{notificationMessage}</Text>
        </Animated.View>
      )}

      {/* Header */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <View style={styles.headerLeft}>
          <LinearGradient
            colors={[zenith.primary.purple, zenith.primary.purpleLight]}
            style={styles.headerIcon}
          >
            <Sparkles size={20} color="#FFFFFF" />
          </LinearGradient>
          <View>
            <Text style={[styles.headerTitle, { color: colors.text }]}>ZENITH AI</Text>
            <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>
              {isLoading && currentModel
                ? `Connecting to ${getModelDisplayName(currentModel)}...`
                : 'Multi-model AI assistant'}
            </Text>
          </View>
        </View>
      </View>

      {/* Messages */}
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.messagesList}
        showsVerticalScrollIndicator={false}
      />

      {/* Loading Indicator */}
      {isLoading && (
        <View style={styles.loadingContainer}>
          <View style={[styles.loadingBubble, { backgroundColor: colors.card }]}>
            <LoadingDots color={zenith.primary.purple} />
            <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
              {currentModel ? `Trying ${getModelDisplayName(currentModel)}` : 'Finding available model'}
            </Text>
          </View>
        </View>
      )}

      {/* Input Area */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <View style={[styles.inputContainer, { backgroundColor: colors.background, borderTopColor: colors.border }]}>
          <View style={[styles.inputWrapper, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <TextInput
              style={[styles.input, { color: colors.text }]}
              placeholder="Ask me anything..."
              placeholderTextColor={colors.textTertiary}
              value={inputText}
              onChangeText={setInputText}
              multiline
              maxLength={500}
              onSubmitEditing={sendMessage}
            />
            <TouchableOpacity
              style={[styles.micButton, { backgroundColor: colors.iconBg }]}
              activeOpacity={0.7}
            >
              <Mic size={20} color={colors.icon} />
            </TouchableOpacity>
          </View>
          <TouchableOpacity
            style={[
              styles.sendButton,
              { backgroundColor: inputText.trim() && !isLoading ? zenith.primary.purple : colors.iconBg },
            ]}
            onPress={sendMessage}
            disabled={!inputText.trim() || isLoading}
            activeOpacity={0.7}
          >
            <Send size={20} color={inputText.trim() && !isLoading ? '#FFFFFF' : colors.icon} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  notificationToast: {
    position: 'absolute',
    top: 60,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    zIndex: 1000,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  notificationText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: 13,
  },
  messagesList: {
    padding: 20,
    paddingBottom: 100,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: 16,
    gap: 10,
  },
  messageRowUser: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  messageContainer: {
    maxWidth: '75%',
  },
  messageBubble: {
    padding: 14,
    borderRadius: 18,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
  },
  modelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
    marginLeft: 4,
  },
  modelBadgeText: {
    fontSize: 10,
    fontWeight: '500',
  },
  loadingContainer: {
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  loadingBubble: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 18,
    marginLeft: 46,
  },
  loadingText: {
    fontSize: 13,
  },
  dotsContainer: {
    flexDirection: 'row',
    gap: 4,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: Platform.OS === 'ios' ? 24 : 12,
    gap: 10,
    borderTopWidth: 1,
  },
  inputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-end',
    borderRadius: 24,
    borderWidth: 1,
    paddingLeft: 16,
    paddingRight: 6,
    paddingVertical: 6,
    minHeight: 48,
  },
  input: {
    flex: 1,
    fontSize: 16,
    maxHeight: 100,
    paddingVertical: 8,
  },
  micButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
