import { Redirect, Stack } from 'expo-router';

export default function AuthLayout() {
  // Single-user app - always redirect to tabs
  return <Redirect href="/(tabs)" />;
}