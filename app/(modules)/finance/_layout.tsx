/**
 * ZENITH - Finance Module Layout
 */

import { Stack } from 'expo-router';
import React from 'react';

import { useTheme } from '@/context/ThemeContext';

export default function FinanceLayout() {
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
      <Stack.Screen name="add-transaction" />
      <Stack.Screen name="accounts" />
      <Stack.Screen name="budgets" />
      <Stack.Screen name="analytics" />
      <Stack.Screen name="transactions" />
    </Stack>
  );
}
