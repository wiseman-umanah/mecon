import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useJob } from '../../../src/context/JobContext';
import { C } from '../../../src/constants/colors';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

const TAB_ICONS: Record<string, { active: IoniconName; inactive: IoniconName; label: string }> = {
  index:   { active: 'home',   inactive: 'home-outline',   label: 'Home' },
  requests:{ active: 'list',   inactive: 'list-outline',   label: 'Requests' },
  profile: { active: 'person', inactive: 'person-outline', label: 'Profile' },
};

export default function TabsLayout() {
  const { bottom } = useSafeAreaInsets();
  const { state } = useJob();
  const hasActiveJob = state.activeJob != null && state.activeJob.status < 5;

  // Tab bar content height + safe area bottom inset
  const tabH = 56 + bottom;

  return (
    <Tabs
      screenOptions={({ route }) => {
        const icons = TAB_ICONS[route.name] ?? { active: 'ellipse', inactive: 'ellipse-outline', label: route.name };
        return {
          headerShown: false,
          tabBarHideOnKeyboard: true,
          tabBarStyle: {
            backgroundColor: C.surface,
            borderTopWidth: 1.5,
            borderTopColor: C.line,
            height: tabH,
            paddingTop: 8,
            paddingBottom: bottom + 8,
          },
          tabBarActiveTintColor: C.primary,
          tabBarInactiveTintColor: C.inkFaint,
          tabBarLabelStyle: styles.label,
          tabBarLabel: icons.label,
          tabBarIcon: ({ focused, color }) => (
            <View>
              <Ionicons
                name={focused ? icons.active : icons.inactive}
                size={24}
                color={color}
              />
              {route.name === 'requests' && hasActiveJob && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>1</Text>
                </View>
              )}
            </View>
          ),
        };
      }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="requests" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  label:     { fontSize: 11, fontWeight: '600', marginTop: 2 },
  badge:     {
    position: 'absolute', top: -3, right: -8,
    minWidth: 16, height: 16, paddingHorizontal: 3,
    borderRadius: 8, backgroundColor: C.accent,
    alignItems: 'center', justifyContent: 'center',
  },
  badgeText: { color: '#fff', fontSize: 10, fontWeight: '800' },
});
