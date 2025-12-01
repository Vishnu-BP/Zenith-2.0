/**
 * ZENITH - Root Layout
 * Personal Life OS - "Reach Your Peak"
 * Single-user app with optional biometric authentication
 */

import LockScreen from '@/components/LockScreen';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { DailyProvider } from '@/context/DailyContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { scheduleAllUpcomingReminders } from '@/lib/notifications.service';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';

// Inner component that uses auth context
function RootLayoutContent() {
  const { isAuthenticated, isLoading, isBiometricEnabled } = useAuth();

  // Schedule notifications for upcoming important dates on app start
  useEffect(() => {
    scheduleAllUpcomingReminders();
  }, []);

  // Show loading spinner while checking auth state
  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0F0F1A' }}>
        <ActivityIndicator size="large" color="#8B5CF6" />
      </View>
    );
  }

  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        {/* Main App (Tabs: Home, AI, Modules, Settings) */}
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

        {/* Feature Modules */}
        <Stack.Screen
          name="(modules)"
          options={{
            headerShown: false,
            animation: 'slide_from_right',
          }}
        />

        {/* Crisis/SOS Screen */}
        <Stack.Screen
          name="crisis"
          options={{
            presentation: 'modal',
            animation: 'slide_from_bottom',
          }}
        />

        {/* Generic Modal */}
        <Stack.Screen name="modal" options={{ presentation: 'modal' }} />

        {/* Auth screens hidden - single user app */}
        <Stack.Screen
          name="(auth)"
          options={{ headerShown: false }}
        />
      </Stack>
      <StatusBar style="auto" />

      {/* Lock Screen Overlay */}
      {isBiometricEnabled && !isAuthenticated && <LockScreen />}
    </>
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <DailyProvider>
        <AuthProvider>
          <RootLayoutContent />
        </AuthProvider>
      </DailyProvider>
    </ThemeProvider>
  );
}