import React from 'react';
import { Tabs } from 'expo-router';
import { View, StyleSheet, Platform } from 'react-native';
import { MiniPlayer } from '../../components/MiniPlayer';
import { COLORS } from '../../constants/theme';
import { HomeIcon, SearchIcon, LibraryIcon } from '../../components/SvgIcons';

export default function TabLayout() {
  return (
    <View style={styles.container}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: COLORS.amberGlow,
          tabBarInactiveTintColor: '#64748B',
          tabBarStyle: styles.tabBar,
          tabBarLabelStyle: styles.tabLabel,
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'الرئيسية',
            tabBarIcon: ({ color, focused }) => (
              <HomeIcon
                size={22}
                color={focused ? COLORS.amberGlow : '#64748B'}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="search"
          options={{
            title: 'بحث',
            tabBarIcon: ({ color, focused }) => (
              <SearchIcon
                size={22}
                color={focused ? COLORS.amberGlow : '#64748B'}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="library"
          options={{
            title: 'مكتبتي',
            tabBarIcon: ({ color, focused }) => (
              <LibraryIcon
                size={22}
                color={focused ? COLORS.amberGlow : '#64748B'}
              />
            ),
          }}
        />
      </Tabs>

      {/* Persistent Mini-Player floating docked right above bottom tab bar */}
      <MiniPlayer />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#090D16',
  },
  tabBar: {
    backgroundColor: 'rgba(15, 23, 42, 0.96)',
    borderTopColor: 'rgba(51, 65, 85, 0.4)',
    borderTopWidth: 1,
    height: Platform.OS === 'ios' ? 84 : 70,
    paddingBottom: Platform.OS === 'ios' ? 28 : 10,
    paddingTop: 8,
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    elevation: 16,
  },
  tabLabel: {
    fontFamily: 'Cairo_600SemiBold',
    fontSize: 11,
    marginTop: -2,
  },
});
