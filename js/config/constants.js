/**
 * Marimba Clepsydra - Core Constants & Configuration
 */

export const GAME_TITLE = 'MARIMBA CLEPSYDRA';
export const GAME_VERSION = '0.1.0-phase1';

export const SCREENS = Object.freeze({
  MAIN_MENU: 'main-menu',
  LEVEL_SELECT: 'level-select',
  GAMEPLAY: 'gameplay',
  PAUSE: 'pause',
  LEVEL_COMPLETE: 'level-complete',
  GAME_OVER: 'game-over',
  SETTINGS: 'settings',
  FINAL_VICTORY: 'final-victory',
});

export const STORAGE_KEYS = Object.freeze({
  PROGRESS: 'marimba_clepsydra_progress_v1',
  SETTINGS: 'marimba_clepsydra_settings_v1',
});

export const DEFAULT_SETTINGS = Object.freeze({
  masterVolume: 0.75,
  sfxEnabled: true,
  ambientEnabled: true,
  reducedMotion: false,
  showPitchGuides: true,
});

export const CONTROLS = Object.freeze({
  PITCH_LEFT: ['ArrowLeft', 'KeyA'],
  PITCH_RIGHT: ['ArrowRight', 'KeyD'],
  GATE_TOGGLE: ['Space'],
  PAUSE: ['Escape'],
  RESTART: ['KeyR'],
});

/**
 * Pentatonic / resonant marimba pitch bars (5 to 7 notes mapped to drip tempo).
 * Frequencies in Hz (C4 major pentatonic ascending to D5).
 */
export const MARIMBA_BARS = Object.freeze([
  { index: 0, note: 'C4', freq: 261.63, dripRate: 0.45, label: 'Slow' },
  { index: 1, note: 'D4', freq: 293.66, dripRate: 0.72, label: 'Calm' },
  { index: 2, note: 'E4', freq: 329.63, dripRate: 1.0, label: 'Steady' },
  { index: 3, note: 'G4', freq: 392.0, dripRate: 1.38, label: 'Brisk' },
  { index: 4, note: 'A4', freq: 440.0, dripRate: 1.82, label: 'Rapid' },
  { index: 5, note: 'C5', freq: 523.25, dripRate: 2.35, label: 'Surge' },
]);

/**
 * Five progressively challenging amphitheater levels.
 * Note: Phase 1 uses Level 1 / foundation mechanics for the playable sandbox;
 * full multi-level mechanics will be expanded in subsequent phases.
 */
export const LEVELS = Object.freeze([
  {
    id: 1,
    roman: 'I',
    name: 'Temple of Sunken Resonances',
    amphitheater: 'Outer Bronze Colonnade',
    difficulty: 1,
    difficultyLabel: 'Initiate',
    vessels: 1,
    targetDescription: 'Calibrate a single resonant cistern to its golden watermark.',
    targetScore: 1200,
    timeLimit: 75,
    baseDripMultiplier: 1.0,
    targetLevels: [0.68],
    tolerance: 0.08,
    accentColor: '#5ce1ff',
  },
  {
    id: 2,
    roman: 'II',
    name: 'Brass Cistern Courtyard',
    amphitheater: 'Twin Sluice Terrace',
    difficulty: 2,
    difficultyLabel: 'Apprentice',
    vessels: 2,
    targetDescription: 'Balance alternating gate pulses across twin bronze vessels.',
    targetScore: 1800,
    timeLimit: 85,
    baseDripMultiplier: 1.15,
    targetLevels: [0.55, 0.78],
    tolerance: 0.07,
    accentColor: '#dfb354',
  },
  {
    id: 3,
    roman: 'III',
    name: 'Rosewood Harmonic Vault',
    amphitheater: 'Echoing Timber Gallery',
    difficulty: 3,
    difficultyLabel: 'Artisan',
    vessels: 2,
    targetDescription: 'Synchronize rapid marimba pitch shifts against draining valves.',
    targetScore: 2400,
    timeLimit: 90,
    baseDripMultiplier: 1.3,
    targetLevels: [0.48, 0.82],
    tolerance: 0.06,
    accentColor: '#f59e0b',
  },
  {
    id: 4,
    roman: 'IV',
    name: 'Chronos Pendulum Rotunda',
    amphitheater: 'Celestial Gear Hall',
    difficulty: 4,
    difficultyLabel: 'Maestro',
    vessels: 3,
    targetDescription: 'Tame rotating escapement surges across three tiered clepsydrae.',
    targetScore: 3200,
    timeLimit: 95,
    baseDripMultiplier: 1.45,
    targetLevels: [0.42, 0.68, 0.85],
    tolerance: 0.055,
    accentColor: '#38bdf8',
  },
  {
    id: 5,
    roman: 'V',
    name: 'Grand Amphitheater of Clepsydra',
    amphitheater: 'Sanctum of Eternal Tempo',
    difficulty: 5,
    difficultyLabel: 'Virtuoso',
    vessels: 3,
    targetDescription: 'Master polyrhythmic water gates under ancient acoustic resonance.',
    targetScore: 4500,
    timeLimit: 105,
    baseDripMultiplier: 1.6,
    targetLevels: [0.38, 0.64, 0.88],
    tolerance: 0.045,
    accentColor: '#f7d881',
  },
]);
