import * as Haptics from 'expo-haptics';

export interface SoundAssets {
  c4: any;
  d4: any;
  e4: any;
  g4: any;
  a4: any;
  c5: any;
  d5: any;
  e5: any;
  g5: any;
  a5: any;
  win: any;
  hint: any;
}

// Local references to sound files
export const SOUND_SOURCES = {
  c4: require('../../assets/sounds/c4.wav'),
  d4: require('../../assets/sounds/d4.wav'),
  e4: require('../../assets/sounds/e4.wav'),
  g4: require('../../assets/sounds/g4.wav'),
  a4: require('../../assets/sounds/a4.wav'),
  c5: require('../../assets/sounds/c5.wav'),
  d5: require('../../assets/sounds/d5.wav'),
  e5: require('../../assets/sounds/e5.wav'),
  g5: require('../../assets/sounds/g5.wav'),
  a5: require('../../assets/sounds/a5.wav'),
  win: require('../../assets/sounds/win.wav'),
  hint: require('../../assets/sounds/hint.wav'),
};

const NOTE_KEYS_LOW = ['c4', 'd4', 'e4', 'g4', 'a4'] as const;
const NOTE_KEYS_HIGH = ['c5', 'd5', 'e5', 'g5', 'a5'] as const;

class SoundManager {
  private isMuted: boolean = false;
  private hapticsEnabled: boolean = true;
  private audioModule: any = null;
  private loadedSounds: Map<string, any> = new Map();

  constructor() {
    this.initAudioModule();
  }

  private async initAudioModule() {
    try {
      // Lazy load expo-audio or handle gracefully
      const ExpoAudio = await import('expo-audio');
      this.audioModule = ExpoAudio;
    } catch {
      // Audio module not available in standard node or mock
    }
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
  }

  public setHapticsEnabled(enabled: boolean) {
    this.hapticsEnabled = enabled;
  }

  public async playTap(litCount: number, totalCells: number = 25) {
    if (this.hapticsEnabled) {
      try {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } catch {}
    }

    if (this.isMuted || !this.audioModule) return;

    try {
      const isUpperOctave = litCount > Math.floor(totalCells / 2);
      const notePool = isUpperOctave ? NOTE_KEYS_HIGH : NOTE_KEYS_LOW;
      const noteIndex = Math.min(notePool.length - 1, Math.floor((litCount / totalCells) * notePool.length));
      const key = notePool[noteIndex];

      await this.playSoundKey(key);
    } catch {
      // Audio failure must never crash the app
    }
  }

  public async playWin() {
    if (this.hapticsEnabled) {
      try {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch {}
    }

    if (this.isMuted || !this.audioModule) return;

    try {
      await this.playSoundKey('win');
    } catch {}
  }

  public async playHint() {
    if (this.hapticsEnabled) {
      try {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      } catch {}
    }

    if (this.isMuted || !this.audioModule) return;

    try {
      await this.playSoundKey('hint');
    } catch {}
  }

  private async playSoundKey(key: keyof typeof SOUND_SOURCES) {
    try {
      if (!this.audioModule) return;
      const source = SOUND_SOURCES[key];
      // Using createAudioPlayer or SoundPlayer depending on SDK
      if (this.audioModule.createAudioPlayer) {
        const player = this.audioModule.createAudioPlayer(source);
        player.play();
      } else if (this.audioModule.Audio?.Sound) {
        const { sound } = await this.audioModule.Audio.Sound.createAsync(source);
        await sound.playAsync();
      }
    } catch {}
  }

  public unloadAll() {
    this.loadedSounds.clear();
  }
}

export const soundManager = new SoundManager();
