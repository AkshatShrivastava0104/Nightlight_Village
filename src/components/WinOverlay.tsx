import React from 'react';
import { StyleSheet, View, Text, Modal, Share } from 'react-native';
import { Image } from 'expo-image';
import { Colors } from '../theme/colors';
import { Layout } from '../theme/layout';
import { IconButton } from './IconButton';
import { formatShareText } from '../game/share';
import { getDayNumber } from '../game/daily';

interface WinOverlayProps {
  visible: boolean;
  stars: number;
  moves: number;
  par: number;
  isDaily: boolean;
  streak?: number;
  dailyDate?: string;
  onNextPuzzle: () => void;
  onHome: () => void;
}

const STAR_IMAGE = require('../../assets/images/fx_stars.png');

export const WinOverlay: React.FC<WinOverlayProps> = ({
  visible,
  stars,
  moves,
  par,
  isDaily,
  streak = 0,
  dailyDate,
  onNextPuzzle,
  onHome,
}) => {
  if (!visible) return null;

  const handleShare = async () => {
    try {
      const dayNum = getDayNumber(dailyDate);
      const text = formatShareText(dayNum, stars, moves, par, streak);
      await Share.share({ message: text });
    } catch {}
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.title}>Village Lit Up!</Text>

          {/* Star stickers */}
          <View style={styles.starsRow}>
            {Array.from({ length: 3 }).map((_, i) => {
              const active = i < stars;
              return (
                <View key={`star-${i}`} style={[styles.starWrap, !active && styles.starDim]}>
                  <Image source={STAR_IMAGE} style={styles.starImg} contentFit="contain" />
                </View>
              );
            })}
          </View>

          {/* Stats summary */}
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Moves</Text>
              <Text style={styles.statValue}>{moves}</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <Text style={styles.statLabel}>Par</Text>
              <Text style={styles.statValue}>{par}</Text>
            </View>
            {isDaily && streak > 0 && (
              <>
                <View style={styles.statDivider} />
                <View style={styles.statBox}>
                  <Text style={styles.statLabel}>Streak</Text>
                  <Text style={styles.statValue}>🔥{streak}</Text>
                </View>
              </>
            )}
          </View>

          {/* Action buttons */}
          <View style={styles.actions}>
            {isDaily ? (
              <IconButton label="Share Result" onPress={handleShare} style={styles.primaryBtn} />
            ) : (
              <IconButton label="Next Puzzle" onPress={onNextPuzzle} style={styles.primaryBtn} />
            )}
            <IconButton label="Back to Home" onPress={onHome} style={styles.secondaryBtn} />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: Colors.overlayBg,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: Colors.cardBg,
    borderRadius: Layout.borderRadius.xl,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: Colors.cardBorder,
    shadowColor: Colors.tileGlow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 12,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: Colors.tileGlow,
    marginBottom: 16,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 12,
    marginVertical: 12,
  },
  starWrap: {
    width: 56,
    height: 56,
  },
  starDim: {
    opacity: 0.25,
  },
  starImg: {
    width: '100%',
    height: '100%',
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(21, 23, 63, 0.65)',
    borderRadius: Layout.borderRadius.md,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginVertical: 18,
    alignItems: 'center',
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(246, 238, 220, 0.15)',
  },
  statLabel: {
    color: Colors.textMuted,
    fontSize: 13,
    marginBottom: 4,
  },
  statValue: {
    color: Colors.text,
    fontSize: 20,
    fontWeight: '700',
  },
  actions: {
    width: '100%',
    gap: 12,
    marginTop: 10,
  },
  primaryBtn: {
    backgroundColor: Colors.indigo,
    borderColor: Colors.tileGlow,
    width: '100%',
  },
  secondaryBtn: {
    backgroundColor: 'transparent',
    borderColor: 'rgba(246, 238, 220, 0.3)',
    width: '100%',
  },
});
