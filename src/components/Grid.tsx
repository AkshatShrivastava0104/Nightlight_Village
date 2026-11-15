import React from 'react';
import { StyleSheet, View } from 'react-native';
import { BOARD_SIZE } from '../game/types';
import { Tile } from './Tile';
import { Layout } from '../theme/layout';

interface GridProps {
  board: readonly number[];
  k: number;
  activeHintIndex: number | null;
  onTapCell: (index: number) => void;
  disabled?: boolean;
}

export const Grid: React.FC<GridProps> = ({
  board,
  k,
  activeHintIndex,
  onTapCell,
  disabled = false,
}) => {
  const tileSize = Layout.getTileSize();

  return (
    <View style={styles.container}>
      <View style={styles.gridBox}>
        {Array.from({ length: BOARD_SIZE }).map((_, row) => (
          <View key={`row-${row}`} style={styles.row}>
            {Array.from({ length: BOARD_SIZE }).map((_, col) => {
              const index = row * BOARD_SIZE + col;
              const value = board[index] ?? 0;
              const isHinted = activeHintIndex === index;

              return (
                <Tile
                  key={`cell-${index}`}
                  value={value}
                  k={k}
                  isHinted={isHinted}
                  size={tileSize}
                  onPress={() => onTapCell(index)}
                  disabled={disabled}
                />
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  gridBox: {
    gap: Layout.grid.gap,
  },
  row: {
    flexDirection: 'row',
    gap: Layout.grid.gap,
  },
});
