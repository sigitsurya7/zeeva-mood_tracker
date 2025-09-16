import { Tabs } from 'expo-router';
import React from 'react';

import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColorScheme } from '@/hooks/use-color-scheme';

import '@/assets/css/global.css';
import { StyleSheet, View } from 'react-native';

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <Tabs
      screenOptions={{
        tabBarInactiveTintColor: "#999",
        tabBarActiveTintColor: 'white',
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarShowLabel: false,
        tabBarStyle: styles.tapBar,
      }}>
      <Tabs.Screen
        name="calendar"
        options={{
          title: 'Explore',
          tabBarIcon: ({ color, size, focused }) => (
            <View style={{
              width: 40,
              height: 40,
              alignItems: 'center',
              marginTop: 20,
              padding: 5.8,
              borderRadius: 10,
              backgroundColor: focused ? '#3b82f6' : '',
            }}>
              <IconSymbol size={26} name="calendar" color={color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size, focused }) => (
            <View style={{
              width: 40,
              height: 40,
              alignItems: 'center',
              marginTop: 20,
              padding: 5.8,
              borderRadius: 10,
              backgroundColor: focused ? '#3b82f6' : '',
            }}>
              <IconSymbol size={26} name="house.fill" color={color} />
            </View>
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tapBar: {
    position: "absolute",
    bottom: 40,
    justifyContent: "center",
    alignSelf: "center",
    height: 63,
    marginHorizontal: 120,
    paddingHorizontal: 10,
    paddingVertical: 8,
    paddingBottom: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderTopWidth: 1,
    borderColor: "#333",
    borderTopColor: "#333",
  }
})
