import { StreakState } from './types';

/**
 * Calculates day difference between two YYYY-MM-DD date strings using noon arithmetic.
 * Returns (dateB - dateA) in integer days.
 */
export function diffDays(dateStrA: string, dateStrB: string): number {
  const [yA, mA, dA] = dateStrA.split('-').map(Number);
  const [yB, mB, dB] = dateStrB.split('-').map(Number);

  const noonA = new Date(yA, mA - 1, dA, 12, 0, 0, 0);
  const noonB = new Date(yB, mB - 1, dB, 12, 0, 0, 0);

  const diffMs = noonB.getTime() - noonA.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

/**
 * Updates streak based on the completed date string (YYYY-MM-DD).
 * - Same day: no change
 * - Yesterday (diff == 1): streak + 1
 * - Otherwise (diff > 1 or diff < 0): reset to 1
 * - Initial (no prior date): streak = 1
 */
export function updateStreak(currentStreak: StreakState, completedDateStr: string): StreakState {
  if (!currentStreak.lastCompletedDate) {
    return {
      streak: 1,
      lastCompletedDate: completedDateStr,
    };
  }

  const daysSinceLast = diffDays(currentStreak.lastCompletedDate, completedDateStr);

  if (daysSinceLast === 0) {
    // Already completed today: no change
    return currentStreak;
  }

  if (daysSinceLast === 1) {
    // Completed on the consecutive day
    return {
      streak: currentStreak.streak + 1,
      lastCompletedDate: completedDateStr,
    };
  }

  // Missed a day or clock went backwards: reset to 1
  return {
    streak: 1,
    lastCompletedDate: completedDateStr,
  };
}
