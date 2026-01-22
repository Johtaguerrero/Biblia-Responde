import React from 'react';
import { Tabs } from 'expo-router';
import { BookOpen, Home, Settings, Heart } from 'lucide-react-native';
import { useBibleTheme } from '../../context/ThemeContext';
import { View } from 'react-native';

export default function TabLayout() {
  const { colors, theme } = useBibleTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.accent,
          borderTopWidth: 2,
          height: 70, // Barra mais alta para toque fácil
          paddingBottom: 10,
          paddingTop: 10,
        },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: theme === 'dark' ? '#5C4B40' : '#8A6B1F',
        tabBarLabelStyle: {
          fontSize: 12,
          fontFamily: 'Inter-Bold',
          marginTop: 4,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Início',
          tabBarIcon: ({ color, size }) => <Home color={color} size={size + 4} />,
        }}
      />
      <Tabs.Screen
        name="prayers"
        options={{
          title: 'Orações',
          tabBarIcon: ({ color, size }) => <Heart color={color} size={size + 4} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Ajustes',
          tabBarIcon: ({ color, size }) => <Settings color={color} size={size + 4} />,
        }}
      />
    </Tabs>
  );
}