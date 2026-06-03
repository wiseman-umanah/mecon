import { Stack } from 'expo-router';

export default function AppLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="notifications" />
      <Stack.Screen name="vehicles" />
      <Stack.Screen name="favorites" />
      <Stack.Screen name="flow/request" options={{ presentation: 'modal' }} />
      <Stack.Screen name="flow/tracking" />
      <Stack.Screen name="flow/estimate" />
      <Stack.Screen name="flow/payment" />
      <Stack.Screen name="flow/success" options={{ gestureEnabled: false }} />
      <Stack.Screen name="job/[id]" />
    </Stack>
  );
}
