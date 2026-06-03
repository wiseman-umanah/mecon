import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      {/* Customer flow */}
      <Stack.Screen name="index" />
      <Stack.Screen name="otp" />
      <Stack.Screen name="name" />
      <Stack.Screen name="google-phone" />

      {/* Mechanic flow */}
      <Stack.Screen name="mech-onboarding" />
      <Stack.Screen name="mech-landing" />
      <Stack.Screen name="mech-login" />

      {/* Legacy screens (unused in main flows but kept) */}
      <Stack.Screen name="landing" />
      <Stack.Screen name="login" />
      <Stack.Screen name="signup" />
    </Stack>
  );
}
