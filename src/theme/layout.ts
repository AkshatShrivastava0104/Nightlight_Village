import { Dimensions } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export const Layout = {
  window: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  },
  minTouchTarget: 48,
  borderRadius: {
    sm: 8,
    md: 14,
    lg: 20,
    xl: 28,
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  },
  grid: {
    gap: 8,
    padding: 16,
  },
  // Dynamic tile size calculation based on available screen width
  getTileSize: (screenWidth: number = Dimensions.get('window').width): number => {
    // 5 cells, 4 gaps of 8px, 16px padding on each side = 32px padding
    const horizontalPadding = 32;
    const totalGaps = 4 * 8; // 32px
    const availableWidth = Math.min(screenWidth, 500) - horizontalPadding - totalGaps;
    return Math.floor(availableWidth / 5);
  },
};
