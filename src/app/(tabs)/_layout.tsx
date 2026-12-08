import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Tabs } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AppHeader from '@/components/AppHeader';
import { useColorCraft } from '@/context/ColorCraftContext';

export default function TabsLayout() {
  const { selectedColor } = useColorCraft();

  const content = (
    <>
      <AppHeader selectedColor={selectedColor} />
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: '#3B82F6',
          tabBarInactiveTintColor: '#64748B',
          tabBarStyle: styles.tabBar,
          tabBarLabelStyle: styles.tabLabel,
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Renk Seçici',
            tabBarIcon: ({ color, focused }) => (
              <Ionicons
                name={focused ? 'color-palette' : 'color-palette-outline'}
                size={20}
                color={typeof color === 'string' ? color : '#64748B'}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="studio"
          options={{
            title: 'Logo Stüdyosu',
            tabBarIcon: ({ color, focused }) => (
              <Ionicons
                name={focused ? 'shapes' : 'shapes-outline'}
                size={20}
                color={typeof color === 'string' ? color : '#64748B'}
              />
            ),
          }}
        />
        <Tabs.Screen
          name="export"
          options={{
            title: 'Palet Kodları',
            tabBarIcon: ({ color, focused }) => (
              <Ionicons
                name={focused ? 'code-slash' : 'code-slash-outline'}
                size={20}
                color={typeof color === 'string' ? color : '#64748B'}
              />
            ),
          }}
        />
      </Tabs>
    </>
  );

  if (Platform.OS === 'web') {
    return <View style={styles.webContainer}>{content}</View>;
  }

  return (
    <SafeAreaView style={styles.nativeSafeArea} edges={['top', 'left', 'right']}>
      {content}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  nativeSafeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  webContainer: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    ...(Platform.OS === 'web'
      ? ({
          minHeight: '100vh',
          paddingTop: 'env(safe-area-inset-top, 0px)',
          paddingLeft: 'env(safe-area-inset-left, 0px)',
          paddingRight: 'env(safe-area-inset-right, 0px)',
        } as object)
      : {}),
  },
  tabBar: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    height: Platform.OS === 'ios' ? 84 : 64,
    paddingTop: 6,
    paddingBottom: Platform.OS === 'ios' ? 24 : 8,
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
});
