export type DifficultyMode = 'relaxed' | 'balanced' | 'hardcore';
export type SkyTheme = 'dynamic' | 'day' | 'sunset' | 'night';
export type BirdSoundMode = 'classic' | 'natural';

export interface GameSettings {
  difficulty: DifficultyMode;
  skyTheme: SkyTheme;
  birdSound: BirdSoundMode;
  screenEffects: boolean;
  ghostBird: boolean;
}

const SETTINGS_STORAGE_KEY = 'flappySettings';

export const DEFAULT_SETTINGS: GameSettings = {
  difficulty: 'balanced',
  skyTheme: 'dynamic',
  birdSound: 'natural',
  screenEffects: true,
  ghostBird: true,
};

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    const difficulty: DifficultyMode =
      parsed.difficulty === 'relaxed' ||
      parsed.difficulty === 'balanced' ||
      parsed.difficulty === 'hardcore'
        ? parsed.difficulty
        : DEFAULT_SETTINGS.difficulty;
    const skyTheme: SkyTheme =
      parsed.skyTheme === 'dynamic' ||
      parsed.skyTheme === 'day' ||
      parsed.skyTheme === 'sunset' ||
      parsed.skyTheme === 'night'
        ? parsed.skyTheme
        : DEFAULT_SETTINGS.skyTheme;
    const birdSound: BirdSoundMode =
      parsed.birdSound === 'classic' || parsed.birdSound === 'natural'
        ? parsed.birdSound
        : DEFAULT_SETTINGS.birdSound;
    const screenEffects =
      typeof parsed.screenEffects === 'boolean'
        ? parsed.screenEffects
        : DEFAULT_SETTINGS.screenEffects;
    const ghostBird =
      typeof parsed.ghostBird === 'boolean'
        ? parsed.ghostBird
        : DEFAULT_SETTINGS.ghostBird;

    return { difficulty, skyTheme, birdSound, screenEffects, ghostBird };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}

