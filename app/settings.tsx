import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, SafeAreaView, Switch, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '../src/theme/colors';
import { Layout } from '../src/theme/layout';
import { IconButton } from '../src/components/IconButton';
import { loadSettings, saveSettings, UserSettings } from '../src/state/storage';
import { soundManager } from '../src/audio/soundManager';

export default function SettingsScreen() {
  const router = useRouter();
  const [settings, setSettingsState] = useState<UserSettings>({
    soundEnabled: true,
    hapticsEnabled: true,
    selectedMode: 'classic',
  });

  useEffect(() => {
    loadSettings().then(setSettingsState);
  }, []);

  const toggleSound = (val: boolean) => {
    const updated = { ...settings, soundEnabled: val };
    setSettingsState(updated);
    saveSettings(updated);
    soundManager.setMuted(!val);
  };

  const toggleHaptics = (val: boolean) => {
    const updated = { ...settings, hapticsEnabled: val };
    setSettingsState(updated);
    saveSettings(updated);
    soundManager.setHapticsEnabled(val);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Top Header */}
      <View style={styles.header}>
        <IconButton
          label="← Back"
          onPress={() => router.back()}
          style={styles.backButton}
        />
        <Text style={styles.title}>Settings</Text>
        <View style={{ width: 70 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Audio & Haptic Controls */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>PREFERENCES</Text>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Sound Effects</Text>
            <Switch
              value={settings.soundEnabled}
              onValueChange={toggleSound}
              trackColor={{ false: '#2D2E70', true: Colors.indigo }}
              thumbColor={settings.soundEnabled ? Colors.tileGlow : '#888'}
            />
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Haptic Feedback</Text>
            <Switch
              value={settings.hapticsEnabled}
              onValueChange={toggleHaptics}
              trackColor={{ false: '#2D2E70', true: Colors.indigo }}
              thumbColor={settings.hapticsEnabled ? Colors.tileGlow : '#888'}
            />
          </View>
        </View>

        {/* How to Play Card */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>HOW TO PLAY</Text>
          <View style={styles.card}>
            <Text style={styles.paragraph}>
              • <Text style={styles.bold}>The Goal:</Text> Light up every single cottage in the 5x5 village.
            </Text>
            <Text style={styles.paragraph}>
              • <Text style={styles.bold}>Tapping:</Text> Tapping a house toggles its light and its adjacent neighbors (up, down, left, right).
            </Text>
            <Text style={styles.paragraph}>
              • <Text style={styles.bold}>Classic Mode (K=2):</Text> Houses cycle between Unlit (0) and Lit (1).
            </Text>
            <Text style={styles.paragraph}>
              • <Text style={styles.bold}>Colors Mode (K=3):</Text> Houses cycle from Unlit (0) → Coral (1) → Warm Lit (2).
            </Text>
            <Text style={styles.paragraph}>
              • <Text style={styles.bold}>Hints & Par:</Text> Par is the minimum number of taps needed. You have up to 3 hints per puzzle.
            </Text>
          </View>
        </View>

        {/* About Card */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>ABOUT</Text>
          <View style={styles.card}>
            <Text style={styles.paragraph}>
              <Text style={styles.bold}>Nightlight Village v1.0.0</Text>
            </Text>
            <Text style={styles.paragraph}>
              A calm, cozy, guaranteed-solvable lights-out puzzle game for Android & iOS.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: {
    backgroundColor: 'rgba(29, 32, 79, 0.85)',
    paddingHorizontal: 12,
    minHeight: 40,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.text,
  },
  content: {
    padding: 20,
    gap: 20,
  },
  section: {
    gap: 8,
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textMuted,
    letterSpacing: 1,
    marginLeft: 4,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.cardBg,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: Layout.borderRadius.md,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  rowLabel: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
  card: {
    backgroundColor: Colors.cardBg,
    padding: 16,
    borderRadius: Layout.borderRadius.md,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    gap: 8,
  },
  paragraph: {
    color: Colors.text,
    fontSize: 14,
    lineHeight: 20,
  },
  bold: {
    fontWeight: '700',
    color: Colors.tileGlow,
  },
});
