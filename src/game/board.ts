import { BOARD_SIZE, TOTAL_CELLS } from './types';

/**
 * Returns the indices of cell i and its existing up/down/left/right neighbors.
 * No edge wrapping.
 */
export function getAffectedIndices(index: number): number[] {
  const row = Math.floor(index / BOARD_SIZE);
  const col = index % BOARD_SIZE;
  const indices: number[] = [index];

  if (row > 0) indices.push(index - BOARD_SIZE); // Up
  if (row < BOARD_SIZE - 1) indices.push(index + BOARD_SIZE); // Down
  if (col > 0) indices.push(index - 1); // Left
  if (col < BOARD_SIZE - 1) indices.push(index + 1); // Right

  return indices;
}

/**
 * Applies a tap at index i to a board, adding 1 (mod k) to cell i and its neighbors.
 * Returns a new board array.
 */
export function applyTap(board: readonly number[], index: number, k: number): number[] {
  const nextBoard = [...board];
  const affected = getAffectedIndices(index);
  for (const idx of affected) {
    nextBoard[idx] = (nextBoard[idx] + 1) % k;
  }
  return nextBoard;
}

/**
 * Applies multiple taps to a board.
 */
export function applyTaps(
  board: readonly number[],
  taps: readonly number[],
  k: number
): number[] {
  let current = [...board];
  for (let i = 0; i < taps.length; i++) {
    const count = taps[i] % k;
    for (let c = 0; c < count; c++) {
      current = applyTap(current, i, k);
    }
  }
  return current;
}

/**
 * Checks if the board is solved (all cells equal k - 1).
 */
export function isBoardSolved(board: readonly number[], k: number): boolean {
  const target = k - 1;
  for (let i = 0; i < board.length; i++) {
    if (board[i] !== target) {
      return false;
    }
  }
  return true;
}

/**
 * Calculates needed taps for each cell:
 * need[i] = (K - ((c[i] + t[i]) % K)) % K
 * where c[i] is the puzzle solution tap count, and t[i] is player taps.
 */
export function calculateNeededTaps(
  solution: readonly number[],
  playerTaps: readonly number[],
  k: number
): number[] {
  const need = new Array(TOTAL_CELLS);
  for (let i = 0; i < TOTAL_CELLS; i++) {
    const c = solution[i] || 0;
    const t = playerTaps[i] || 0;
    need[i] = (k - ((c + t) % k)) % k;
  }
  return need;
}

/**
 * Par is the sum of need[i] at the start (when t[i] = 0).
 */
export function calculatePar(solution: readonly number[], k: number): number {
  let par = 0;
  for (let i = 0; i < TOTAL_CELLS; i++) {
    const c = solution[i] || 0;
    par += (k - (c % k)) % k;
  }
  return par;
}

/**
 * Finds the index of the first cell that needs a tap (need > 0).
 * Returns null if the board is solved.
 */
export function findNextHintCell(
  solution: readonly number[],
  playerTaps: readonly number[],
  k: number
): number | null {
  const need = calculateNeededTaps(solution, playerTaps, k);
  for (let i = 0; i < need.length; i++) {
    if (need[i] > 0) {
      return i;
    }
  }
  return null;
}
