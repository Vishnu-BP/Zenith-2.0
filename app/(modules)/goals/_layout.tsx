/**
 * ZENITH - Goals Module Layout
 */

import { Stack } from 'expo-router';
import React from 'react';

import { useTheme } from '@/context/ThemeContext';

export default function GoalsLayout() {
  const { colors } = useTheme();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="new" />
      <Stack.Screen name="[id]" />
    </Stack>
  );
}
