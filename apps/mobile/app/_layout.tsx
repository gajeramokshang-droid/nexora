import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '../src/context/AuthContext';
import { DrawerOverlay } from '../src/components/DrawerOverlay';
import { QuickActionModal } from '../src/components/QuickActionModal';
import { COLORS } from '../src/theme/tokens';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="dark" backgroundColor={COLORS.background} />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: COLORS.background },
          }}
        />
        <DrawerOverlay />
        <QuickActionModal />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
