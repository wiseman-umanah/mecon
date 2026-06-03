import { Stack } from 'expo-router';
import { MechJobProvider } from '../../src/context/MechJobContext';

export default function MechLayout() {
  return (
    <MechJobProvider>
      <Stack screenOptions={{ headerShown: false, gestureEnabled: false, animation: 'slide_from_right' }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="flow/incoming" options={{ presentation: 'modal', gestureEnabled: false }} />
        <Stack.Screen name="flow/navigate" />
        <Stack.Screen name="flow/estimate" />
        <Stack.Screen name="flow/awaiting" />
        <Stack.Screen name="flow/working" />
        <Stack.Screen name="flow/complete" options={{ gestureEnabled: false }} />
      </Stack>
    </MechJobProvider>
  );
}
