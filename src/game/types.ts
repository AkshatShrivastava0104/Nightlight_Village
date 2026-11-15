export type GameMode = 'classic' | 'colors';
export type Difficulty = 'easy' | 'medium' | 'hard';

export const BOARD_SIZE = 5;
export const TOTAL_CELLS = BOARD_SIZE * BOARD_SIZE; // 25
export const MAX_HINTS = 3;
export const DAILY_EPOCH = '2026-12-01';

export interface GameState {
  mode: GameMode;
  k: number; // 2 for classic, 3 for colors
  difficulty: Difficulty;
  board: number[];
  initialBoard: number[];
  solution: number[]; // c[i] taps applied during generation
  playerTaps: number[]; // t[i] taps made by player
  moves: number;
  par: number;
  hintsUsed: number;
  activeHintIndex: number | null;
  isWon: boolean;
  isDaily: boolean;
  dailyDate?: string;
  stars?: number;
}

export interface StreakState {
  streak: number;
  lastCompletedDate: string | null;
}

export interface DailyResult {
  date: string;
  mode: GameMode;
  completed: boolean;
  moves: number;
  par: number;
  stars: number;
}
