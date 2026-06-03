import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { Slot, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from '../src/context/AuthContext';
import { JobProvider } from '../src/context/JobContext';
import { VehiclesProvider } from '../src/context/VehiclesContext';
import { ToastProvider } from '../src/context/ToastContext';
import { C } from '../src/constants/colors';

function AuthGuard() {
  const { state } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (state.hydrating) return;

    const inAuth = segments[0] === '(auth)';
    const inApp  = segments[0] === '(app)';
    const inMech = segments[0] === '(mech)';

    if (!state.user && !inAuth) {
      router.replace('/(auth)/');
    } else if (state.user && !state.user.isMechanic && !inApp) {
      router.replace('/(app)/(tabs)/');
    } else if (state.user && state.user.isMechanic && !inMech) {
      router.replace('/(mech)/(tabs)/');
    }
  }, [state.hydrating, state.user, segments]);

  if (state.hydrating) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.bg }}>
        <ActivityIndicator size="large" color={C.primary} />
      </View>
    );
  }

  return <Slot />;
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AuthProvider>
          <JobProvider>
            <VehiclesProvider>
              <ToastProvider>
                <StatusBar style="auto" />
                <AuthGuard />
              </ToastProvider>
            </VehiclesProvider>
          </JobProvider>
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
