import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View, StyleSheet } from 'react-native';
import { Colors } from '../src/theme/colors';
import { loadSettings } from '../src/state/storage';
import { soundManager } from '../src/audio/soundManager';

export default function RootLayout() {
  useEffect(() => {
    // Initialize sound and haptics preferences on app startup
    loadSettings().then((settings) => {
      soundManager.setMuted(!settings.soundEnabled);
      soundManager.setHapticsEnabled(settings.hapticsEnabled);
    });
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.bg },
          animation: 'fade',
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="game" />
        <Stack.Screen name="daily" />
        <Stack.Screen name="settings" />
      </Stack>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
});
