import { Difficulty, GameMode, GameState, MAX_HINTS, TOTAL_CELLS } from '../game/types';
import { applyTap, findNextHintCell, isBoardSolved } from '../game/board';
import { createInitialGameState } from '../game/generator';
import { calculateStars } from '../game/stars';

export type GameAction =
  | {
      type: 'NEW_PUZZLE';
      payload: {
        mode: GameMode;
        difficulty: Difficulty;
        seed: string | number;
        isDaily?: boolean;
        dailyDate?: string;
      };
    }
  | { type: 'TAP'; payload: { index: number } }
  | { type: 'HINT' }
  | { type: 'RESTART' };

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'NEW_PUZZLE': {
      const { mode, difficulty, seed, isDaily, dailyDate } = action.payload;
      return createInitialGameState(mode, difficulty, seed, !!isDaily, dailyDate);
    }

    case 'TAP': {
      const { index } = action.payload;

      // Ignore taps if already won or index out of range
      if (state.isWon || index < 0 || index >= TOTAL_CELLS) {
        return state;
      }

      const nextBoard = applyTap(state.board, index, state.k);
      const nextPlayerTaps = [...state.playerTaps];
      nextPlayerTaps[index] = (nextPlayerTaps[index] + 1) % state.k;
      const nextMoves = state.moves + 1;

      // Clear active hint if player tapped the hinted cell
      const nextActiveHintIndex =
        state.activeHintIndex === index ? null : state.activeHintIndex;

      const won = isBoardSolved(nextBoard, state.k);
      const stars = won
        ? calculateStars(nextMoves, state.par, state.hintsUsed)
        : undefined;

      return {
        ...state,
        board: nextBoard,
        playerTaps: nextPlayerTaps,
        moves: nextMoves,
        activeHintIndex: nextActiveHintIndex,
        isWon: won,
        stars,
      };
    }

    case 'HINT': {
      if (state.isWon || state.hintsUsed >= MAX_HINTS) {
        return state;
      }

      const hintIndex = findNextHintCell(state.solution, state.playerTaps, state.k);
      if (hintIndex === null) {
        return state;
      }

      return {
        ...state,
        hintsUsed: state.hintsUsed + 1,
        activeHintIndex: hintIndex,
      };
    }

    case 'RESTART': {
      return {
        ...state,
        board: [...state.initialBoard],
        playerTaps: new Array(TOTAL_CELLS).fill(0),
        moves: 0,
        hintsUsed: 0,
        activeHintIndex: null,
        isWon: false,
        stars: undefined,
      };
    }

    default:
      return state;
  }
}
