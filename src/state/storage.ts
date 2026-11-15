import AsyncStorage from '@react-native-async-storage/async-storage';
import { DailyResult, GameMode, StreakState } from '../game/types';

export const STORAGE_VERSION = 1;
const STORAGE_PREFIX = `@nlv_v${STORAGE_VERSION}_`;

const KEYS = {
  SETTINGS: `${STORAGE_PREFIX}settings`,
  STREAK: `${STORAGE_PREFIX}streak`,
  DAILY_RESULTS: `${STORAGE_PREFIX}daily_results`,
};

export interface UserSettings {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  selectedMode: GameMode;
}

export const DEFAULT_SETTINGS: UserSettings = {
  soundEnabled: true,
  hapticsEnabled: true,
  selectedMode: 'classic',
};

export const DEFAULT_STREAK: StreakState = {
  streak: 0,
  lastCompletedDate: null,
};

/**
 * Loads user settings with fallback to defaults.
 */
export async function loadSettings(): Promise<UserSettings> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.SETTINGS);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw);
    return {
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : DEFAULT_SETTINGS.soundEnabled,
      hapticsEnabled: typeof parsed.hapticsEnabled === 'boolean' ? parsed.hapticsEnabled : DEFAULT_SETTINGS.hapticsEnabled,
      selectedMode: parsed.selectedMode === 'colors' ? 'colors' : 'classic',
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

/**
 * Saves user settings safely.
 */
export async function saveSettings(settings: UserSettings): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
  } catch (error) {
    console.warn('Failed to save settings to storage', error);
  }
}

/**
 * Loads streak information with fallback to default zero streak.
 */
export async function loadStreak(): Promise<StreakState> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.STREAK);
    if (!raw) return DEFAULT_STREAK;
    const parsed = JSON.parse(raw);
    return {
      streak: typeof parsed.streak === 'number' && parsed.streak >= 0 ? parsed.streak : 0,
      lastCompletedDate: typeof parsed.lastCompletedDate === 'string' ? parsed.lastCompletedDate : null,
    };
  } catch {
    return DEFAULT_STREAK;
  }
}

/**
 * Saves streak state safely.
 */
export async function saveStreak(streak: StreakState): Promise<void> {
  try {
    await AsyncStorage.setItem(KEYS.STREAK, JSON.stringify(streak));
  } catch (error) {
    console.warn('Failed to save streak to storage', error);
  }
}

/**
 * Loads daily completion records map: Record<"YYYY-MM-DD-mode", DailyResult>.
 */
export async function loadDailyResults(): Promise<Record<string, DailyResult>> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.DAILY_RESULTS);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

/**
 * Saves or updates a daily completion record.
 */
export async function saveDailyResult(result: DailyResult): Promise<void> {
  try {
    const results = await loadDailyResults();
    const key = `${result.date}-${result.mode}`;
    results[key] = result;
    await AsyncStorage.setItem(KEYS.DAILY_RESULTS, JSON.stringify(results));
  } catch (error) {
    console.warn('Failed to save daily result to storage', error);
  }
}
