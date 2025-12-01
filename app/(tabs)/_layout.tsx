/**
 * ZENITH - Tab Layout
 * 4 main tabs: Home, AI Chat, Modules, Settings
 */

import { Tabs } from 'expo-router';
import {
  Grid3X3,
  Home,
  MessageSquare,
  Settings,
} from 'lucide-react-native';
import React from 'react';
import { Platform } from 'react-native';

import { useTheme } from '@/context/ThemeContext';

export default function TabLayout() {
  const { colors, zenith } = useTheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: zenith.primary.purple,
        tabBarInactiveTintColor: colors.tabIconDefault,
        headerShown: false,
        tabBarStyle: Platform.select({
          ios: {
            position: 'absolute',
            backgroundColor: colors.tabBar,
            borderTopWidth: 0,
            height: 88,
            paddingTop: 8,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: -4 },
            shadowOpacity: 0.05,
            shadowRadius: 8,
          },
          default: {
            backgroundColor: colors.tabBar,
            borderTopWidth: 1,
            borderTopColor: colors.tabBarBorder,
            height: 64,
            paddingBottom: 10,
            paddingTop: 10,
          },
        }),
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      {/* 1. HOME TAB */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <Home
              size={24}
              color={color}
              strokeWidth={focused ? 2.5 : 2}
            />
          ),
        }}
      />

      {/* 2. AI CHAT TAB */}
      <Tabs.Screen
        name="ai-chat"
        options={{
          title: 'AI',
          tabBarIcon: ({ color, focused }) => (
            <MessageSquare
              size={24}
              color={color}
              strokeWidth={focused ? 2.5 : 2}
            />
          ),
        }}
      />

      {/* 3. MODULES TAB */}
      <Tabs.Screen
        name="modules"
        options={{
          title: 'Modules',
          tabBarIcon: ({ color, focused }) => (
            <Grid3X3
              size={24}
              color={color}
              strokeWidth={focused ? 2.5 : 2}
            />
          ),
        }}
      />

      {/* 4. SETTINGS TAB */}
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color, focused }) => (
            <Settings
              size={24}
              color={color}
              strokeWidth={focused ? 2.5 : 2}
            />
          ),
        }}
      />

      {/* Hide history tab from tab bar (will be accessed from Mind module) */}
      <Tabs.Screen
        name="history"
        options={{
          href: null, // This hides it from the tab bar
        }}
      />
    </Tabs>
  );
}
