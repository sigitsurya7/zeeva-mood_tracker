import { Link, Tabs } from 'expo-router';
import React from 'react';

import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColorScheme } from '@/hooks/use-color-scheme';

import '@/assets/css/global.css';
import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
    <>
      <Tabs
        screenOptions={{
          tabBarInactiveTintColor: "#999",
          tabBarActiveTintColor: 'white',
          headerShown: false,
          tabBarButton: HapticTab,
          tabBarShowLabel: false,
          tabBarStyle: [styles.tapBar, { backgroundColor: colorScheme === 'light' ? "white" : '#1c3b30' }],
        }}>
          <Tabs.Screen
            name="index"
            options={{
              title: 'Home',
              tabBarIcon: ({ color, size, focused }) => (
                <View style={{
                  width: 42,
                  height: 42,
                  alignItems: 'center',
                  marginTop: 24,
                  paddingTop: 6,
                  padding: 5.8,
                  borderRadius: 10,
                  backgroundColor: focused ? '#3B8B7A' : '',
                }}>
                  <IconSymbol size={26} name="house.fill" color={color == 'white' ? color :( colorScheme === 'light' ? '#1C3B30' : '#c1e1c5')} />
                </View>
              ),
            }}
          />
        <Tabs.Screen
          name="calendar"
          options={{
            title: 'Explore',
            tabBarIcon: ({ color, size, focused }) => (
              <View style={{
                width: 42,
                height: 42,
                alignItems: 'center',
                marginTop: 24,
                paddingTop: 6,
                padding: 5.8,
                borderRadius: 10,
                backgroundColor: focused ? '#3B8B7A' : '',
              }}>
                <IconSymbol size={26} name="calendar" color={color == 'white' ? color :( colorScheme === 'light' ? '#1C3B30' : '#c1e1c5')} />
              </View>
            ),
          }}
        />
      </Tabs>

      <TouchableOpacity style={[styles.fab, { backgroundColor: colorScheme === 'light' ? "#3B8B7A" : '#1c3b30' }]}>
        <Link href={'/modal'}>
            <Ionicons name="add" size={28} color={`${colorScheme === 'light' ? 'white' : 'white'}`} />
        </Link>
      </TouchableOpacity>
    </>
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
    borderWidth: 0,
    borderTopWidth: 0,
    borderColor: "#333",
    borderTopColor: "#333",
  },
  fab: {
    position: "absolute",
    right: 50,
    bottom: 40,
    width: 63,
    height: 63,
    borderWidth: 0,
    borderTopWidth: 0,
    borderRadius: 20,
    borderColor: "#333",
    borderTopColor: "#333",
    justifyContent: "center",
    alignItems: "center",
    elevation: 8,
  },
})
