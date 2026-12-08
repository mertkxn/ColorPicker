import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ColorCraftProvider } from '@/context/ColorCraftContext';

export default function RootLayout() {
  return (
    <ColorCraftProvider>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
      </Stack>
    </ColorCraftProvider>
  );
}
