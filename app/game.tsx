import React, { useReducer, useEffect, useState, useRef } from 'react';
import { StyleSheet, View, Text, SafeAreaView } from 'react-native';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Colors } from '../src/theme/colors';
import { Layout } from '../src/theme/layout';
import { Difficulty, GameMode, MAX_HINTS } from '../src/game/types';
import { createInitialGameState } from '../src/game/generator';
import { gameReducer } from '../src/state/gameReducer';
import { Grid } from '../src/components/Grid';
import { Owl, OwlEmotion } from '../src/components/Owl';
import { IconButton } from '../src/components/IconButton';
import { WinOverlay } from '../src/components/WinOverlay';
import { soundManager } from '../src/audio/soundManager';

const BG_IMAGE = require('../assets/images/bg_game.png');
const ICON_HINT = require('../assets/images/icon_hint.png');
const ICON_RESTART = require('../assets/images/icon_restart.png');

export default function GameScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ mode?: GameMode; difficulty?: Difficulty }>();
  const mode: GameMode = params.mode === 'colors' ? 'colors' : 'classic';
  const difficulty: Difficulty = params.difficulty || 'medium';

  const [state, dispatch] = useReducer(
    gameReducer,
    { mode, difficulty, seed: Date.now() },
    (arg) => createInitialGameState(arg.mode, arg.difficulty, arg.seed)
  );

  const [emotion, setEmotion] = useState<OwlEmotion>('happy');
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Reset idle timer on user activity
  const resetIdleTimer = () => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    idleTimerRef.current = setTimeout(() => {
      setEmotion('thinking');
    }, 10000); // 10 seconds idle
  };

  useEffect(() => {
    resetIdleTimer();
    return () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      soundManager.unloadAll();
    };
  }, []);

  // Update owl reaction on win
  useEffect(() => {
    if (state.isWon) {
      setEmotion('celebrating');
      soundManager.playWin();
    }
  }, [state.isWon]);

  const handleTapCell = (index: number) => {
    if (state.isWon) return;

    resetIdleTimer();
    setEmotion('happy');

    // Count currently lit tiles before tap
    const litCount = state.board.filter((v) => v === state.k - 1).length;
    soundManager.playTap(litCount, state.board.length);

    dispatch({ type: 'TAP', payload: { index } });
  };

  const handleHint = () => {
    if (state.isWon || state.hintsUsed >= MAX_HINTS) return;
    resetIdleTimer();
    setEmotion('surprised');
    soundManager.playHint();
    dispatch({ type: 'HINT' });
  };

  const handleRestart = () => {
    resetIdleTimer();
    setEmotion('hopeful');
    dispatch({ type: 'RESTART' });
  };

  const handleNewPuzzle = () => {
    resetIdleTimer();
    setEmotion('happy');
    dispatch({
      type: 'NEW_PUZZLE',
      payload: { mode, difficulty, seed: Date.now() },
    });
  };

  const hintsLeft = MAX_HINTS - state.hintsUsed;

  return (
    <View style={styles.container}>
      <Image source={BG_IMAGE} style={StyleSheet.absoluteFill} contentFit="cover" />

      <SafeAreaView style={styles.safeArea}>
        {/* Header Bar */}
        <View style={styles.header}>
          <IconButton
            label="← Back"
            onPress={() => router.back()}
            style={styles.backButton}
          />
          <View style={styles.statsContainer}>
            <View style={styles.statPill}>
              <Text style={styles.statLabel}>MOVES</Text>
              <Text style={styles.statValue}>{state.moves}</Text>
            </View>
            <View style={styles.statPill}>
              <Text style={styles.statLabel}>PAR</Text>
              <Text style={styles.statValue}>{state.par}</Text>
            </View>
          </View>
        </View>

        {/* Owl Mascot Indicator */}
        <View style={styles.owlSection}>
          <Owl emotion={emotion} size={88} />
          <Text style={styles.modeBadge}>
            {mode === 'classic' ? 'Classic Mode (2 Colors)' : 'Colors Mode (3 Colors)'}
          </Text>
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
          <IconButton
            label="New Puzzle"
            onPress={handleNewPuzzle}
            style={[styles.controlBtn, styles.newPuzzleBtn]}
          />
        </View>
      </SafeAreaView>

      {/* Win Celebration Modal */}
      <WinOverlay
        visible={state.isWon}
        stars={state.stars || 1}
        moves={state.moves}
        par={state.par}
        isDaily={false}
        onNextPuzzle={handleNewPuzzle}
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
  backButton: {
    backgroundColor: 'rgba(29, 32, 79, 0.85)',
    paddingHorizontal: 12,
    minHeight: 40,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  statPill: {
    backgroundColor: 'rgba(29, 32, 79, 0.85)',
    borderRadius: Layout.borderRadius.md,
    paddingHorizontal: 14,
    paddingVertical: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 217, 142, 0.25)',
  },
  statLabel: {
    color: Colors.textMuted,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  statValue: {
    color: Colors.tileGlow,
    fontSize: 17,
    fontWeight: '800',
  },
  owlSection: {
    alignItems: 'center',
    marginVertical: 4,
  },
  modeBadge: {
    color: Colors.textMuted,
    fontSize: 13,
    marginTop: 4,
    fontWeight: '600',
  },
  gridContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 8,
  },
  controlBtn: {
    flex: 1,
    backgroundColor: Colors.buttonBg,
    minHeight: 48,
  },
  newPuzzleBtn: {
    backgroundColor: Colors.indigo,
  },
});
