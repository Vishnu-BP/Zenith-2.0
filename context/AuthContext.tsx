/**
 * ZENITH - Auth Context
 * Biometric authentication for app security
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AppState, AppStateStatus } from 'react-native';

// Context value type
interface AuthContextValue {
  isAuthenticated: boolean;
  isLoading: boolean;
  isBiometricAvailable: boolean;
  isBiometricEnabled: boolean;
  biometricType: LocalAuthentication.AuthenticationType | null;
  authenticate: () => Promise<boolean>;
  enableBiometric: () => Promise<void>;
  disableBiometric: () => Promise<void>;
}

// Create context
const AuthContext = createContext<AuthContextValue | null>(null);

// Storage key
const BIOMETRIC_ENABLED_KEY = 'zenith_biometric_enabled';

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isBiometricAvailable, setIsBiometricAvailable] = useState(false);
  const [isBiometricEnabled, setIsBiometricEnabled] = useState(false);
  const [biometricType, setBiometricType] = useState<LocalAuthentication.AuthenticationType | null>(null);

  // Check biometric availability on mount
  useEffect(() => {
    const checkBiometrics = async () => {
      try {
        // Check if hardware supports biometrics
        const compatible = await LocalAuthentication.hasHardwareAsync();

        if (compatible) {
          // Check if biometrics are enrolled
          const enrolled = await LocalAuthentication.isEnrolledAsync();
          setIsBiometricAvailable(enrolled);

          if (enrolled) {
            // Get the type of biometric available
            const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
            if (types.length > 0) {
              // Prefer fingerprint, then facial recognition
              if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
                setBiometricType(LocalAuthentication.AuthenticationType.FINGERPRINT);
              } else if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
                setBiometricType(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION);
              } else {
                setBiometricType(types[0]);
              }
            }
          }
        }

        // Load saved preference
        const enabled = await AsyncStorage.getItem(BIOMETRIC_ENABLED_KEY);
        const isEnabled = enabled === 'true';
        setIsBiometricEnabled(isEnabled);

        // If biometric is not enabled or not available, auto-authenticate
        if (!isEnabled || !compatible) {
          setIsAuthenticated(true);
        }
      } catch (error) {
        console.warn('Error checking biometrics:', error);
        setIsAuthenticated(true); // Allow access on error
      } finally {
        setIsLoading(false);
      }
    };

    checkBiometrics();
  }, []);

  // Handle app state changes (lock when going to background)
  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (nextAppState === 'background' && isBiometricEnabled) {
        // Lock the app when it goes to background
        setIsAuthenticated(false);
      }
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription?.remove();
  }, [isBiometricEnabled]);

  // Authenticate using biometrics
  const authenticate = useCallback(async (): Promise<boolean> => {
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Unlock ZENITH',
        fallbackLabel: 'Use PIN',
        disableDeviceFallback: false,
        cancelLabel: 'Cancel',
      });

      if (result.success) {
        setIsAuthenticated(true);
        return true;
      }

      return false;
    } catch (error) {
      console.warn('Authentication error:', error);
      return false;
    }
  }, []);

  // Enable biometric authentication
  const enableBiometric = useCallback(async () => {
    try {
      await AsyncStorage.setItem(BIOMETRIC_ENABLED_KEY, 'true');
      setIsBiometricEnabled(true);
    } catch (error) {
      console.warn('Error enabling biometric:', error);
    }
  }, []);

  // Disable biometric authentication
  const disableBiometric = useCallback(async () => {
    try {
      await AsyncStorage.setItem(BIOMETRIC_ENABLED_KEY, 'false');
      setIsBiometricEnabled(false);
      setIsAuthenticated(true); // Auto-authenticate when disabled
    } catch (error) {
      console.warn('Error disabling biometric:', error);
    }
  }, []);

  const value: AuthContextValue = {
    isAuthenticated,
    isLoading,
    isBiometricAvailable,
    isBiometricEnabled,
    biometricType,
    authenticate,
    enableBiometric,
    disableBiometric,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use auth
export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
