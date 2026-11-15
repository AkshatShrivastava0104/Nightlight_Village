import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, SafeAreaView } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Colors } from '../src/theme/colors';
import { Layout } from '../src/theme/layout';
import { IconButton } from '../src/components/IconButton';
import { loadStreak } from '../src/state/storage';

const OWL_HERO = require('../assets/images/owl_hero.png');
const BG_IMAGE = require('../assets/images/bg_game.png');
const ICON_SETTINGS = require('../assets/images/icon_settings.png');
const ICON_DAILY = require('../assets/images/icon_daily.png');

export default function HomeScreen() {
  const router = useRouter();
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    loadStreak().then((data) => setStreak(data.streak));
  }, []);

  return (
    <View style={styles.container}>
      <Image source={BG_IMAGE} style={StyleSheet.absoluteFillObject} contentFit="cover" />

      <SafeAreaView style={styles.safeArea}>
        {/* Top bar with Settings */}
        <View style={styles.topBar}>
          <View style={styles.streakBadge}>
            <Text style={styles.streakText}>🔥 {streak}</Text>
          </View>
          <IconButton
            icon={ICON_SETTINGS}
            onPress={() => router.push('/settings')}
            style={styles.iconBtn}
          />
        </View>

        {/* Hero Section */}
        <View style={styles.heroSection}>
          <Image source={OWL_HERO} style={styles.heroOwl} contentFit="contain" />
          <Text style={styles.title}>Nightlight Village</Text>
          <Text style={styles.subtitle}>Light up every cottage in the valley</Text>
        </View>

        {/* Navigation Buttons */}
        <View style={styles.menu}>
          <IconButton
            label="Play Classic (2 Colors)"
            onPress={() => router.push({ pathname: '/game', params: { mode: 'classic' } })}
            style={styles.menuButton}
          />
          <IconButton
            label="Play Colors Mode (3 Colors)"
            onPress={() => router.push({ pathname: '/game', params: { mode: 'colors' } })}
            style={[styles.menuButton, styles.colorsButton]}
          />
          <IconButton
            icon={ICON_DAILY}
            label="Daily Puzzle"
            onPress={() => router.push('/daily')}
            style={[styles.menuButton, styles.dailyButton]}
          />
        </View>

        {/* Footer info */}
        <Text style={styles.footerText}>Cozy, Solvable, Deterministic</Text>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  safeArea: {
    flex: 1,
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  streakBadge: {
    backgroundColor: 'rgba(29, 32, 79, 0.85)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Layout.borderRadius.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 217, 142, 0.3)',
  },
  streakText: {
    color: Colors.tileGlow,
    fontWeight: '700',
    fontSize: 16,
  },
  iconBtn: {
    minWidth: 44,
    minHeight: 44,
    paddingHorizontal: 0,
    backgroundColor: 'rgba(29, 32, 79, 0.85)',
  },
  heroSection: {
    alignItems: 'center',
    marginTop: 20,
  },
  heroOwl: {
    width: 170,
    height: 170,
    marginBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    color: Colors.text,
    letterSpacing: 0.5,
    textShadowColor: Colors.tileGlow,
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 8,
  },
  subtitle: {
    fontSize: 15,
    color: Colors.textMuted,
    marginTop: 6,
  },
  menu: {
    gap: 14,
    width: '100%',
    maxWidth: 340,
    alignSelf: 'center',
    marginBottom: 20,
  },
  menuButton: {
    height: 54,
    backgroundColor: Colors.indigo,
    borderRadius: Layout.borderRadius.lg,
  },
  colorsButton: {
    backgroundColor: '#4B367C',
    borderColor: Colors.coral,
  },
  dailyButton: {
    backgroundColor: '#26425A',
    borderColor: Colors.mint,
  },
  footerText: {
    textAlign: 'center',
    color: 'rgba(246, 238, 220, 0.4)',
    fontSize: 12,
    marginBottom: 8,
  },
});
