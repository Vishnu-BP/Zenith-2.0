/**
 * ZENITH - Modules Layout
 * Stack navigator for all feature modules
 */

import { Stack } from 'expo-router';
import React from 'react';

import { useTheme } from '@/context/ThemeContext';

export default function ModulesLayout() {
  const { colors } = useTheme();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        gestureEnabled: true,
        gestureDirection: 'horizontal',
        contentStyle: {
          backgroundColor: colors.background,
        },
      }}
    >
      {/* Mind Module */}
      <Stack.Screen name="mind" />

      {/* Documents Module */}
      <Stack.Screen name="documents" />

      {/* Finance Module */}
      <Stack.Screen name="finance" />

      {/* Goals Module */}
      <Stack.Screen name="goals" />

      {/* Activity Module */}
      <Stack.Screen name="activity" />

      {/* Health Module */}
      <Stack.Screen name="health" />
    </Stack>
  );
}
