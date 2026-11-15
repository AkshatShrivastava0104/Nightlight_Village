import { Difficulty, GameMode, GameState, TOTAL_CELLS } from './types';
import { createRng, randomInt, shuffle } from './rng';
import { applyTap, calculatePar, isBoardSolved } from './board';

export interface GeneratedPuzzle {
  board: number[];
  initialBoard: number[];
  c: number[];
  solution: number[];
  par: number;
}

const DIFFICULTY_CELL_COUNTS: Record<Difficulty, [number, number]> = {
  easy: [3, 5],
  medium: [6, 9],
  hard: [10, 14],
};

/**
 * Generates a guaranteed solvable puzzle starting from an all-lit board.
 * Applies c[i] taps to m chosen cells.
 * Solution taps to solve are: (k - c[i]) % k.
 * Rejects and regenerates if the resulting board is already solved.
 */
export function generatePuzzle(
  k: number,
  difficulty: Difficulty,
  seed: string | number
): GeneratedPuzzle {
  const rng = createRng(seed);
  const [minCells, maxCells] = DIFFICULTY_CELL_COUNTS[difficulty];

  // Base indices 0..24
  const allIndices = Array.from({ length: TOTAL_CELLS }, (_, i) => i);

  while (true) {
    // Start with all cells lit (value = k - 1)
    let board = new Array(TOTAL_CELLS).fill(k - 1);
    const c = new Array(TOTAL_CELLS).fill(0);

    const m = randomInt(rng, minCells, maxCells);
    const shuffled = shuffle(rng, allIndices);
    const chosenCells = shuffled.slice(0, m);

    for (const cellIndex of chosenCells) {
      // Pick c[i] in 1..k-1
      const taps = randomInt(rng, 1, k - 1);
      c[cellIndex] = taps;

      for (let t = 0; t < taps; t++) {
        board = applyTap(board, cellIndex, k);
      }
    }

    // Reject and regenerate if the result is already solved
    if (!isBoardSolved(board, k)) {
      const par = calculatePar(c, k);
      const solution = c.map((ci) => (k - (ci % k)) % k);

      return {
        board: [...board],
        initialBoard: [...board],
        c: [...c],
        solution: [...solution],
        par,
      };
    }
  }
}

/**
 * Creates a complete initial GameState.
 */
export function createInitialGameState(
  mode: GameMode,
  difficulty: Difficulty,
  seed: string | number,
  isDaily: boolean = false,
  dailyDate?: string
): GameState {
  const k = mode === 'classic' ? 2 : 3;
  const puzzle = generatePuzzle(k, difficulty, seed);

  return {
    mode,
    k,
    difficulty,
    board: puzzle.board,
    initialBoard: puzzle.initialBoard,
    c: puzzle.c,
    solution: puzzle.solution,
    playerTaps: new Array(TOTAL_CELLS).fill(0),
    moves: 0,
    par: puzzle.par,
    hintsUsed: 0,
    activeHintIndex: null,
    isWon: false,
    isDaily,
    dailyDate,
  };
}
