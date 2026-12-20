import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Tabs, usePathname } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../src/context/AuthContext';
import { COLORS, RADII } from '../../src/theme/tokens';

type IoniconName = keyof typeof Ionicons.glyphMap;

function TabIcon({
  name,
  focusedName,
  focused,
}: {
  name: IoniconName;
  focusedName: IoniconName;
  focused: boolean;
}) {
  return (
    <View style={[tabStyles.wrap, focused && tabStyles.wrapActive]}>
      <Ionicons
        name={focused ? focusedName : name}
        size={22}
        color={focused ? COLORS.primary : COLORS.textSecondary}
      />
      {focused && <View style={tabStyles.dot} />}
    </View>
  );
}

export default function TabsLayout() {
  const { setQuickActionOpen } = useAuth();
  const pathname = usePathname();

  // Hide the FAB on Events and Referrals screens — they have their own primary actions
  const hideFab = pathname.includes('/events') || pathname.includes('/referrals');

  return (
    <View style={styles.root}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarStyle: styles.tabBar,
          tabBarShowLabel: true,
          tabBarActiveTintColor: COLORS.primary,
          tabBarInactiveTintColor: COLORS.textSecondary,
          tabBarLabelStyle: styles.label,
        }}
      >
        <Tabs.Screen
          name="home"
          options={{
            title: 'Home',
            tabBarIcon: ({ focused }) => (
              <TabIcon name="home-outline" focusedName="home" focused={focused} />
            ),
          }}
        />
        <Tabs.Screen
          name="network"
          options={{
            title: 'Network',
            tabBarIcon: ({ focused }) => (
              <TabIcon name="people-outline" focusedName="people" focused={focused} />
            ),
          }}
        />
        <Tabs.Screen name="quick-action" options={{ href: null }} />
        <Tabs.Screen
          name="referrals"
          options={{
            title: 'Referrals',
            tabBarIcon: ({ focused }) => (
              <TabIcon name="git-compare-outline" focusedName="git-compare" focused={focused} />
            ),
          }}
        />
        <Tabs.Screen
          name="events"
          options={{
            title: 'Events',
            tabBarIcon: ({ focused }) => (
              <TabIcon name="calendar-outline" focusedName="calendar" focused={focused} />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Profile',
            tabBarIcon: ({ focused }) => (
              <TabIcon name="person-outline" focusedName="person" focused={focused} />
            ),
          }}
        />
      </Tabs>

      {/* Floating Action Button — hidden on Events + Referrals */}
      {!hideFab && (
        <Pressable
          accessibilityLabel="Quick actions"
          onPress={() => setQuickActionOpen(true)}
          style={({ pressed }) => [
            styles.fab,
            pressed && { transform: [{ scale: 0.92 }], opacity: 0.9 },
          ]}
        >
          <Ionicons name="add" size={28} color={COLORS.white} />
        </Pressable>
      )}
    </View>
  );
}

const tabStyles = StyleSheet.create({
  wrap: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 44,
    height: 32,
    borderRadius: 10,
    position: 'relative',
  },
  wrapActive: {
    backgroundColor: COLORS.primarySoft,
  },
  dot: {
    position: 'absolute',
    bottom: -5,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.primary,
  },
});

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.background },
  tabBar: {
    backgroundColor: COLORS.white,
    borderTopColor: COLORS.border,
    borderTopWidth: 1,
    height: 68,
    paddingBottom: 10,
    paddingTop: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 12,
  },
  label: {
    fontSize: 10.5,
    fontWeight: '600',
    marginTop: 2,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 82,
    width: 52,
    height: 52,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.40,
    shadowRadius: 14,
    elevation: 10,
  },
});
