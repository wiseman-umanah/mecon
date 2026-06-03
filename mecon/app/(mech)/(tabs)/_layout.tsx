import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useMechJob } from '../../../src/context/MechJobContext';
import { C } from '../../../src/constants/colors';

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

const ACCENT = '#e0611c';

const TAB_ICONS: Record<string, { active: IoniconName; inactive: IoniconName; label: string }> = {
  index:   { active: 'home',   inactive: 'home-outline',   label: 'Dashboard' },
  jobs:    { active: 'list',   inactive: 'list-outline',   label: 'Jobs' },
  earnings:{ active: 'wallet', inactive: 'wallet-outline', label: 'Earnings' },
  profile: { active: 'person', inactive: 'person-outline', label: 'Profile' },
};

export default function MechTabsLayout() {
  const { activeRequest } = useMechJob();

  return (
    <Tabs
      screenOptions={({ route }) => {
        const icons = TAB_ICONS[route.name] ?? { active: 'ellipse', inactive: 'ellipse-outline', label: route.name };
        const hasJob = route.name === 'jobs' && activeRequest != null;
        return {
          headerShown: false,
          tabBarStyle: styles.tabBar,
          tabBarActiveTintColor: ACCENT,
          tabBarInactiveTintColor: C.inkFaint,
          tabBarLabelStyle: styles.label,
          tabBarLabel: icons.label,
          tabBarIcon: ({ focused, color }) => (
            <View>
              <Ionicons name={focused ? icons.active : icons.inactive} size={24} color={color} />
              {hasJob && <View style={styles.badge} />}
            </View>
          ),
        };
      }}
    />
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: C.surface,
    borderTopWidth: 1.5,
    borderTopColor: C.line,
    height: 72,
    paddingBottom: 10,
    paddingTop: 8,
  },
  label: { fontSize: 11, fontWeight: '600', marginTop: 2 },
  badge: {
    position: 'absolute', top: -3, right: -8,
    width: 10, height: 10, borderRadius: 5,
    backgroundColor: ACCENT,
    borderWidth: 2, borderColor: C.surface,
  },
});
