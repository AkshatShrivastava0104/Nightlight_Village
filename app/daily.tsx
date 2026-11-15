import React, { useReducer, useEffect, useState, useRef } from 'react';
import { StyleSheet, View, Text, SafeAreaView } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Colors } from '../src/theme/colors';
import { Layout } from '../src/theme/layout';
import { DailyResult, GameMode, MAX_HINTS } from '../src/game/types';
import { formatLocalDate, getDailySeed, getDayNumber, getMsUntilNextMidnight } from '../src/game/daily';
import { createInitialGameState } from '../src/game/generator';
import { gameReducer } from '../src/state/gameReducer';
import { updateStreak } from '../src/game/streak';
import {
  loadDailyResults,
  loadStreak,
  saveDailyResult,
  saveStreak,
} from '../src/state/storage';
import { Grid } from '../src/components/Grid';
import { Owl, OwlEmotion } from '../src/components/Owl';
import { IconButton } from '../src/components/IconButton';
import { WinOverlay } from '../src/components/WinOverlay';
import { soundManager } from '../src/audio/soundManager';

const BG_IMAGE = require('../assets/images/bg_game.png');
const ICON_HINT = require('../assets/images/icon_hint.png');
const ICON_RESTART = require('../assets/images/icon_restart.png');

export default function DailyScreen() {
  const router = useRouter();
  const [mode, setMode] = useState<GameMode>('classic');
  const todayStr = formatLocalDate();
  const dayNumber = getDayNumber(todayStr);

  const [streak, setStreak] = useState(0);
  const [dailyRecord, setDailyRecord] = useState<DailyResult | null>(null);
  const [countdownText, setCountdownText] = useState('');

  const seed = getDailySeed(todayStr, mode);

  const [state, dispatch] = useReducer(
    gameReducer,
    { mode, difficulty: 'medium', seed, isDaily: true, dailyDate: todayStr },
    (arg) => createInitialGameState(arg.mode, 'medium', arg.seed, true, arg.dailyDate)
  );

  const [emotion, setEmotion] = useState<OwlEmotion>('happy');
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load streak and previous daily completion
  useEffect(() => {
    loadStreak().then((s) => setStreak(s.streak));
    loadDailyResults().then((records) => {
      const key = `${todayStr}-${mode}`;
      if (records[key]) {
        setDailyRecord(records[key]);
      }
    });
  }, [mode, todayStr]);

  // Countdown timer to midnight
  useEffect(() => {
    const updateCountdown = () => {
      const ms = getMsUntilNextMidnight();
      const hours = Math.floor(ms / (1000 * 60 * 60));
      const mins = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60));
      const secs = Math.floor((ms % (1000 * 60)) / 1000);
      setCountdownText(
        `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
      );
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  // Handle win and streak update
  useEffect(() => {
    if (state.isWon) {
      setEmotion('celebrating');
      soundManager.playWin();

      // Update streak and save daily result
      loadStreak().then((currentStreak) => {
        const nextStreak = updateStreak(currentStreak, todayStr);
        setStreak(nextStreak.streak);
        saveStreak(nextStreak);

        const result: DailyResult = {
          date: todayStr,
          mode,
          completed: true,
          moves: state.moves,
          par: state.par,
          stars: state.stars || 1,
        };
        saveDailyResult(result);
        setDailyRecord(result);
      });
    }
  }, [state.isWon]);

  const handleTapCell = (index: number) => {
    if (state.isWon) return;
    setEmotion('happy');

    const litCount = state.board.filter((v) => v === state.k - 1).length;
    soundManager.playTap(litCount, state.board.length);
    dispatch({ type: 'TAP', payload: { index } });
  };

  const handleHint = () => {
    if (state.isWon || state.hintsUsed >= MAX_HINTS) return;
    setEmotion('surprised');
    soundManager.playHint();
    dispatch({ type: 'HINT' });
  };

  const handleRestart = () => {
    setEmotion('hopeful');
    dispatch({ type: 'RESTART' });
  };

  const toggleMode = () => {
    const nextMode: GameMode = mode === 'classic' ? 'colors' : 'classic';
    setMode(nextMode);
    dispatch({
      type: 'NEW_PUZZLE',
      payload: {
        mode: nextMode,
        difficulty: 'medium',
        seed: getDailySeed(todayStr, nextMode),
        isDaily: true,
        dailyDate: todayStr,
      },
    });
  };

  const hintsLeft = MAX_HINTS - state.hintsUsed;

  return (
    <View style={styles.container}>
      <Image source={BG_IMAGE} style={StyleSheet.absoluteFill} contentFit="cover" />

      <SafeAreaView style={styles.safeArea}>
        {/* Header Bar */}
        <View style={styles.header}>
          <IconButton label="← Back" onPress={() => router.back()} style={styles.backButton} />
          <View style={styles.headerCenter}>
            <Text style={styles.dailyTitle}>Daily #{dayNumber}</Text>
            <Text style={styles.countdownText}>Next in {countdownText}</Text>
          </View>
          <View style={styles.streakBadge}>
            <Text style={styles.streakText}>🔥 {streak}</Text>
          </View>
        </View>

        {/* Mascot & Mode Section */}
        <View style={styles.owlSection}>
          <Owl emotion={emotion} size={80} />
          <IconButton
            label={mode === 'classic' ? 'Mode: Classic (Tap for Colors)' : 'Mode: Colors (Tap for Classic)'}
            onPress={toggleMode}
            style={styles.modeToggle}
          />
        </View>

        {/* 5x5 Game Grid */}
        <View style={styles.gridContainer}>
          <Grid
            board={state.board}
            k={state.k}
            activeHintIndex={state.activeHintIndex}
            onTapCell={handleTapCell}
            disabled={state.isWon}
          />
        </View>

        {/* Bottom Action Controls */}
        <View style={styles.controls}>
          <IconButton
            icon={ICON_HINT}
            label="Hint"
            badge={`(${hintsLeft})`}
            onPress={handleHint}
            disabled={hintsLeft <= 0 || state.isWon}
            style={styles.controlBtn}
          />
          <IconButton
            icon={ICON_RESTART}
            label="Restart"
            onPress={handleRestart}
            style={styles.controlBtn}
          />
        </View>
      </SafeAreaView>

      {/* Win Celebration Modal with Share */}
      <WinOverlay
        visible={state.isWon}
        stars={state.stars || 1}
        moves={state.moves}
        par={state.par}
        isDaily={true}
        streak={streak}
        dailyDate={todayStr}
        onNextPuzzle={() => router.replace('/')}
        onHome={() => router.replace('/')}
      />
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
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerCenter: {
    alignItems: 'center',
  },
  dailyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.tileGlow,
  },
  countdownText: {
    fontSize: 11,
    color: Colors.textMuted,
  },
  backButton: {
    backgroundColor: 'rgba(29, 32, 79, 0.85)',
    paddingHorizontal: 12,
    minHeight: 40,
  },
  streakBadge: {
    backgroundColor: 'rgba(29, 32, 79, 0.85)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Layout.borderRadius.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 217, 142, 0.3)',
  },
  streakText: {
    color: Colors.tileGlow,
    fontWeight: '700',
    fontSize: 15,
  },
  owlSection: {
    alignItems: 'center',
    marginVertical: 4,
  },
  modeToggle: {
    marginTop: 6,
    minHeight: 36,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(29, 32, 79, 0.7)',
  },
  gridContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 8,
  },
  controlBtn: {
    flex: 1,
    backgroundColor: Colors.buttonBg,
    minHeight: 48,
  },
});
