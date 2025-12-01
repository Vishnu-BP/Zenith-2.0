/**
 * ZENITH - Mind Module Layout
 * Mood tracking, journal, relapse tracker, crisis support
 */

import { Stack } from 'expo-router';
import React from 'react';

import { useTheme } from '@/context/ThemeContext';

export default function MindLayout() {
  const { colors } = useTheme();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: {
          backgroundColor: colors.background,
        },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="mood-checkin" />
      <Stack.Screen name="journal" />
      <Stack.Screen name="relapse" />
      <Stack.Screen name="analytics" />
    </Stack>
  );
}
