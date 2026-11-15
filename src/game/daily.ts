import { DAILY_EPOCH, GameMode } from './types';

/**
 * Formats a Date object to YYYY-MM-DD in local time.
 */
export function formatLocalDate(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Computes the seed for a daily puzzle:
 * hash("nlv-daily-" + localDate "YYYY-MM-DD" + "-" + mode)
 */
export function getDailySeed(localDate: string, mode: GameMode): string {
  return `nlv-daily-${localDate}-${mode}`;
}

/**
 * Calculates dayNumber: days elapsed since the constant EPOCH (2026-12-01).
 * Uses noon arithmetic in local time to avoid DST shifts.
 */
export function getDayNumber(localDateStr: string = formatLocalDate()): number {
  const [epochYear, epochMonth, epochDay] = DAILY_EPOCH.split('-').map(Number);
  const [targetYear, targetMonth, targetDay] = localDateStr.split('-').map(Number);

  const epochNoon = new Date(epochYear, epochMonth - 1, epochDay, 12, 0, 0, 0);
  const targetNoon = new Date(targetYear, targetMonth - 1, targetDay, 12, 0, 0, 0);

  const msDiff = targetNoon.getTime() - epochNoon.getTime();
  return Math.round(msDiff / (1000 * 60 * 60 * 24));
}

/**
 * Returns milliseconds until next midnight in local time.
 */
export function getMsUntilNextMidnight(now: Date = new Date()): number {
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  return Math.max(0, tomorrow.getTime() - now.getTime());
}
