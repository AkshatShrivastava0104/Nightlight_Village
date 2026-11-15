import { applyTap, applyTaps, calculateNeededTaps, calculatePar, getAffectedIndices, isBoardSolved } from '../src/game/board';
import { generatePuzzle } from '../src/game/generator';
import { createRng } from '../src/game/rng';
import { calculateStars } from '../src/game/stars';
import { diffDays, updateStreak } from '../src/game/streak';
import { getDailySeed, getDayNumber } from '../src/game/daily';
import { formatShareText } from '../src/game/share';

describe('Phase 1 Pure Game Logic', () => {
  describe('Board and Tap Mechanics', () => {
    test('affects exactly 3 cells on corner tap (e.g. index 0)', () => {
      const corner = getAffectedIndices(0);
      expect(corner.sort((a, b) => a - b)).toEqual([0, 1, 5]);
    });

    test('affects exactly 4 cells on edge tap (e.g. index 2)', () => {
      const edge = getAffectedIndices(2);
      expect(edge.sort((a, b) => a - b)).toEqual([1, 2, 3, 7]);
    });

    test('affects exactly 5 cells on center tap (e.g. index 12)', () => {
      const center = getAffectedIndices(12);
      expect(center.sort((a, b) => a - b)).toEqual([7, 11, 12, 13, 17]);
    });

    test('tapping one cell K times restores the board (K=2 and K=3)', () => {
      [2, 3].forEach((k) => {
        const initial = new Array(25).fill(k - 1);
        let board = [...initial];
        for (let i = 0; i < k; i++) {
          board = applyTap(board, 12, k);
        }
        expect(board).toEqual(initial);
      });
    });

    test('isBoardSolved returns true only when all cells are k-1', () => {
      expect(isBoardSolved(new Array(25).fill(1), 2)).toBe(true);
      expect(isBoardSolved(new Array(25).fill(2), 3)).toBe(true);

      const almost = new Array(25).fill(1);
      almost[0] = 0;
      expect(isBoardSolved(almost, 2)).toBe(false);
    });
  });

  describe('Generator and Solvability', () => {
    test('generated puzzles are never already solved (K=2 and K=3)', () => {
      ['easy', 'medium', 'hard'].forEach((diff: any) => {
        const p2 = generatePuzzle(2, diff, `seed-p2-${diff}`);
        expect(isBoardSolved(p2.board, 2)).toBe(false);

        const p3 = generatePuzzle(3, diff, `seed-p3-${diff}`);
        expect(isBoardSolved(p3.board, 3)).toBe(false);
      });
    });

    test('applying stored solution always wins the game', () => {
      [2, 3].forEach((k) => {
        const puzzle = generatePuzzle(k, 'medium', `solvability-test-${k}`);
        const solvedBoard = applyTaps(puzzle.board, puzzle.solution, k);
        expect(isBoardSolved(solvedBoard, k)).toBe(true);
      });
    });

    test('invariant: need-all-zero <=> board solved', () => {
      [2, 3].forEach((k) => {
        const puzzle = generatePuzzle(k, 'medium', `invariant-${k}`);

        // Initial state is not solved, so need has non-zero entries
        const initialNeed = calculateNeededTaps(puzzle.solution, new Array(25).fill(0), k);
        expect(initialNeed.some((n) => n > 0)).toBe(true);

        // Apply solution
        const endNeed = calculateNeededTaps(puzzle.solution, puzzle.solution, k);
        expect(endNeed.every((n) => n === 0)).toBe(true);

        const endBoard = applyTaps(puzzle.board, puzzle.solution, k);
        expect(isBoardSolved(endBoard, k)).toBe(true);
      });
    });

    test('same seed gives exact same board, different seed gives different board', () => {
      const pA = generatePuzzle(2, 'medium', 'same-seed-xyz');
      const pB = generatePuzzle(2, 'medium', 'same-seed-xyz');
      const pC = generatePuzzle(2, 'medium', 'different-seed-xyz');

      expect(pA.board).toEqual(pB.board);
      expect(pA.solution).toEqual(pB.solution);
      expect(pA.board).not.toEqual(pC.board);
    });

    test('fixed snapshot board for seed "2026-12-01"', () => {
      const snapshot = generatePuzzle(2, 'medium', '2026-12-01');
      expect(snapshot.board).toMatchSnapshot();
      expect(snapshot.par).toBeGreaterThan(0);
    });
  });

  describe('Streak Logic', () => {
    test('same day completion leaves streak unchanged', () => {
      const s0 = { streak: 3, lastCompletedDate: '2026-11-15' };
      const s1 = updateStreak(s0, '2026-11-15');
      expect(s1.streak).toBe(3);
      expect(s1.lastCompletedDate).toBe('2026-11-15');
    });

    test('next day completion increments streak by 1', () => {
      const s0 = { streak: 3, lastCompletedDate: '2026-11-14' };
      const s1 = updateStreak(s0, '2026-11-15');
      expect(s1.streak).toBe(4);
      expect(s1.lastCompletedDate).toBe('2026-11-15');
    });

    test('gap day resets streak to 1', () => {
      const s0 = { streak: 5, lastCompletedDate: '2026-11-10' };
      const s1 = updateStreak(s0, '2026-11-15');
      expect(s1.streak).toBe(1);
    });

    test('month change transition increments correctly (e.g. 2026-10-31 to 2026-11-01)', () => {
      const s0 = { streak: 7, lastCompletedDate: '2026-10-31' };
      const s1 = updateStreak(s0, '2026-11-01');
      expect(s1.streak).toBe(8);
      expect(diffDays('2026-10-31', '2026-11-01')).toBe(1);
    });

    test('noon arithmetic is robust against DST changes', () => {
      expect(diffDays('2026-03-28', '2026-03-29')).toBe(1);
      expect(diffDays('2026-10-24', '2026-10-25')).toBe(1);
    });
  });

  describe('Stars Rating', () => {
    test('moves <= par awards 3 stars without hints', () => {
      expect(calculateStars(5, 5, 0)).toBe(3);
      expect(calculateStars(4, 5, 0)).toBe(3);
    });

    test('moves <= par + 3 awards 2 stars', () => {
      expect(calculateStars(6, 5, 0)).toBe(2);
      expect(calculateStars(8, 5, 0)).toBe(2);
    });

    test('moves > par + 3 awards 1 star', () => {
      expect(calculateStars(9, 5, 0)).toBe(1);
      expect(calculateStars(15, 5, 0)).toBe(1);
    });

    test('any hint caps stars at 2', () => {
      // Even with perfect moves <= par, hints cap to 2 stars
      expect(calculateStars(3, 5, 1)).toBe(2);
      expect(calculateStars(5, 5, 2)).toBe(2);
      // If moves were poor, still 1 star
      expect(calculateStars(12, 5, 1)).toBe(1);
    });
  });

  describe('Daily Puzzle & Share text', () => {
    test('dayNumber is 0 on epoch 2026-12-01', () => {
      expect(getDayNumber('2026-12-01')).toBe(0);
      expect(getDayNumber('2026-12-05')).toBe(4);
    });

    test('spoiler-free share text matches specification format', () => {
      const text = formatShareText(12, 3, 7, 7, 5);
      expect(text).toBe('Nightlight Village #12 ⭐⭐⭐ 7 moves (par 7) 🔥5');
    });

    test('daily seed formatting', () => {
      expect(getDailySeed('2026-11-15', 'classic')).toBe('nlv-daily-2026-11-15-classic');
      expect(getDailySeed('2026-11-15', 'colors')).toBe('nlv-daily-2026-11-15-colors');
    });
  });
});
