/**
 * ZENITH - Health Module Layout
 */

import { Stack } from 'expo-router';
import React from 'react';

import { useTheme } from '@/context/ThemeContext';

export default function HealthLayout() {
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
      <Stack.Screen name="physical" />
      <Stack.Screen name="mental" />
      <Stack.Screen name="asthma" />
      <Stack.Screen name="medications" />
      <Stack.Screen name="medical-records" />
      <Stack.Screen name="exercise" />
      <Stack.Screen name="jogging" />
      <Stack.Screen name="walk" />
      <Stack.Screen name="yoga" />
      <Stack.Screen name="weekly-assessment" />
      <Stack.Screen name="meditation" />
    </Stack>
  );
}
