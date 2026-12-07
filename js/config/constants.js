/**
 * Marimba Clepsydra - Core Constants & Configuration
 */

export const GAME_TITLE = 'MARIMBA CLEPSYDRA';
export const GAME_VERSION = '1.0.0';

export const TIDE_STATES = Object.freeze({
  EBB: 'EBB',
  FLOOD: 'FLOOD',
});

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
  LEFT_PITCH_DOWN: ['KeyA'],
  LEFT_PITCH_UP: ['KeyD'],
  RIGHT_PITCH_DOWN: ['ArrowLeft'],
  RIGHT_PITCH_UP: ['ArrowRight'],
  PITCH_LEFT: ['ArrowLeft', 'KeyA'],
  PITCH_RIGHT: ['ArrowRight', 'KeyD'],
  GATE_TOGGLE: ['Space'],
  PAUSE: ['Escape'],
  RESTART: ['KeyR'],
});

/**
 * Six resonant rosewood marimba bars (C4 major pentatonic to C5).
 * Lower notes produce slower siphon drip rates (allowing vessels to settle/drain);
 * higher notes accelerate inflow into the clepsydra vessels.
 */
export const MARIMBA_BARS = Object.freeze([
  { index: 0, note: 'C4', freq: 261.63, dripRate: 0.32, flowRate: 0.022, label: 'Trickle' },
  { index: 1, note: 'D4', freq: 293.66, dripRate: 0.62, flowRate: 0.044, label: 'Calm' },
  { index: 2, note: 'E4', freq: 329.63, dripRate: 0.95, flowRate: 0.068, label: 'Steady' },
  { index: 3, note: 'G4', freq: 392.0, dripRate: 1.32, flowRate: 0.095, label: 'Brisk' },
  { index: 4, note: 'A4', freq: 440.0, dripRate: 1.75, flowRate: 0.126, label: 'Rapid' },
  { index: 5, note: 'C5', freq: 523.25, dripRate: 2.25, flowRate: 0.162, label: 'Surge' },
]);

/**
 * Five amphitheater chambers. Levels 1 and 2 are fully playable in Phase 2.
 */
export const LEVELS = Object.freeze([
  {
    id: 1,
    roman: 'I',
    name: 'First Resonance',
    amphitheater: 'Outer Bronze Colonnade',
    difficulty: 1,
    difficultyLabel: 'Initiate',
    vessels: 2,
    targetDescription:
      'Tune both marimba mallets to fill twin siphons and align both vessels before opening the gate.',
    targetScore: 1400,
    timeLimit: 90,
    hasCountdown: false,
    penaltySeconds: 4,
    gateCooldown: 0.85,
    baseDripMultiplier: 1.0,
    targetLevels: [0.58, 0.72],
    cycles: [
      { targets: [0.55, 0.68], initial: [0.16, 0.2], label: 'Cycle I · Initial Calibration' },
      { targets: [0.72, 0.58], initial: [0.22, 0.14], label: 'Cycle II · Harmonic Balance' },
    ],
    systems: [
      {
        id: 'left',
        name: 'Left Siphon',
        inflowMultiplier: 1.0,
        outflowRate: 0.036,
      },
      {
        id: 'right',
        name: 'Right Siphon',
        inflowMultiplier: 1.0,
        outflowRate: 0.036,
      },
    ],
    tolerance: 0.08,
    accentColor: '#5ce1ff',
    showTutorial: true,
    gateEscapement: null,
  },
  {
    id: 2,
    roman: 'II',
    name: 'Twin Currents',
    amphitheater: 'Twin Sluice Terrace',
    difficulty: 2,
    difficultyLabel: 'Apprentice',
    vessels: 2,
    targetDescription:
      'Balance two independent clepsydrae with asymmetric flow rates against the countdown sandglass.',
    targetScore: 2200,
    timeLimit: 72,
    hasCountdown: true,
    penaltySeconds: 6,
    gateCooldown: 1.2,
    baseDripMultiplier: 1.15,
    targetLevels: [0.46, 0.82],
    cycles: [
      { targets: [0.46, 0.78], initial: [0.15, 0.25], label: 'Cycle I · Split Currents' },
      { targets: [0.78, 0.44], initial: [0.24, 0.14], label: 'Cycle II · Counter-Weight' },
      { targets: [0.64, 0.84], initial: [0.18, 0.22], label: 'Cycle III · Twin Equilibrium' },
    ],
    systems: [
      {
        id: 'left',
        name: 'High-Head Siphon',
        inflowMultiplier: 1.28,
        outflowRate: 0.056,
      },
      {
        id: 'right',
        name: 'Deep Cistern Siphon',
        inflowMultiplier: 0.86,
        outflowRate: 0.031,
      },
    ],
    tolerance: 0.06,
    accentColor: '#dfb354',
    showTutorial: false,
    gateEscapement: {
      cycleDuration: 4.2,
      openDuration: 2.9,
    },
  },
  {
    id: 3,
    roman: 'III',
    name: 'Tidal Reversal',
    amphitheater: 'Grand Hydraulic Colonnade',
    difficulty: 3,
    difficultyLabel: 'Artisan',
    vessels: 2,
    targetDescription:
      'Anticipate automatic Ebb and Flood current reversals across interconnected water-clock systems.',
    targetScore: 2800,
    timeLimit: 80,
    hasCountdown: true,
    penaltySeconds: 7,
    gateCooldown: 1.35,
    baseDripMultiplier: 1.32,
    targetLevels: [0.36, 0.84],
    cycles: [
      { targets: [0.42, 0.78], initial: [0.2, 0.28], label: 'Cycle I · Ebb & Flood' },
      { targets: [0.82, 0.38], initial: [0.25, 0.65], label: 'Cycle II · Counter-Tide' },
      { targets: [0.35, 0.86], initial: [0.58, 0.22], label: 'Cycle III · Tidal Equilibrium' },
    ],
    systems: [
      {
        id: 'left',
        name: 'Ebb-Surge Siphon',
        inflowMultiplier: 1.35,
        outflowRate: 0.058,
      },
      {
        id: 'right',
        name: 'Flood-Return Siphon',
        inflowMultiplier: 1.05,
        outflowRate: 0.042,
      },
    ],
    tolerance: 0.055,
    accentColor: '#f59e0b',
    showTutorial: false,
    gateEscapement: {
      cycleDuration: 3.6,
      openDuration: 2.2,
    },
    tideReversal: {
      interval: 8.5,
      initialState: 'EBB',
      floodSurgeRate: 0.075,
    },
  },
  {
    id: 4,
    roman: 'IV',
    name: 'Discordant Dampeners',
    amphitheater: 'Celestial Gear Hall',
    difficulty: 4,
    difficultyLabel: 'Maestro',
    vessels: 2,
    targetDescription:
      'Time mallet strikes around moving off-beat acoustic dampeners amid rapid ebb and flood currents.',
    targetScore: 3400,
    timeLimit: 90,
    hasCountdown: true,
    penaltySeconds: 7,
    gateCooldown: 1.35,
    baseDripMultiplier: 1.45,
    targetLevels: [0.34, 0.86],
    cycles: [
      { targets: [0.38, 0.82], initial: [0.22, 0.28], label: 'Cycle I · Off-Beat Prelude' },
      { targets: [0.84, 0.34], initial: [0.28, 0.68], label: 'Cycle II · Syncopated Tide' },
      { targets: [0.32, 0.86], initial: [0.62, 0.24], label: 'Cycle III · Maestro Equilibrium' },
    ],
    systems: [
      {
        id: 'left',
        name: 'Celestial High Siphon',
        inflowMultiplier: 1.42,
        outflowRate: 0.062,
      },
      {
        id: 'right',
        name: 'Harmonic Deep Siphon',
        inflowMultiplier: 1.15,
        outflowRate: 0.048,
      },
    ],
    tolerance: 0.048,
    accentColor: '#38bdf8',
    showTutorial: false,
    gateEscapement: {
      cycleDuration: 3.4,
      openDuration: 2.0,
    },
    tideReversal: {
      interval: 7.5,
      initialState: 'EBB',
      floodSurgeRate: 0.082,
    },
    acousticDampeners: [
      {
        id: 'dampener-left',
        malletIndex: 0,
        minX: 110,
        maxX: 580,
        radius: 64,
        speed: 0.95,
        cycleDuration: 4.4,
        activeDuration: 1.5,
        warningDuration: 0.9,
        phaseOffset: 0.0,
      },
      {
        id: 'dampener-right',
        malletIndex: 1,
        minX: 700,
        maxX: 1170,
        radius: 64,
        speed: 1.15,
        cycleDuration: 4.4,
        activeDuration: 1.5,
        warningDuration: 0.9,
        phaseOffset: 2.2,
      },
    ],
  },
  {
    id: 5,
    roman: 'V',
    name: 'Grand Amphitheater',
    amphitheater: 'Sanctum of Eternal Tempo',
    difficulty: 5,
    difficultyLabel: 'Virtuoso',
    vessels: 2,
    targetDescription:
      'Master every mechanic—rapid ebb/flood reversals, off-beat dampeners, and escapement gates—across four escalating cycles.',
    targetScore: 4500,
    timeLimit: 105,
    hasCountdown: true,
    penaltySeconds: 8,
    gateCooldown: 1.4,
    baseDripMultiplier: 1.55,
    targetLevels: [0.32, 0.88],
    cycles: [
      { targets: [0.36, 0.82], initial: [0.22, 0.28], label: 'Cycle I · Overture' },
      { targets: [0.84, 0.34], initial: [0.26, 0.68], label: 'Cycle II · Cross-Current' },
      { targets: [0.3, 0.86], initial: [0.6, 0.22], label: 'Cycle III · Discordant Surge' },
      { targets: [0.76, 0.42], initial: [0.2, 0.72], label: 'Cycle IV · Grand Finale' },
    ],
    systems: [
      {
        id: 'left',
        name: 'Sanctum High Siphon',
        inflowMultiplier: 1.5,
        outflowRate: 0.066,
      },
      {
        id: 'right',
        name: 'Eternal Deep Siphon',
        inflowMultiplier: 1.22,
        outflowRate: 0.052,
      },
    ],
    tolerance: 0.045,
    accentColor: '#f7d881',
    showTutorial: false,
    gateEscapement: {
      cycleDuration: 3.0,
      openDuration: 1.75,
    },
    tideReversal: {
      interval: 6.2,
      initialState: 'EBB',
      floodSurgeRate: 0.088,
    },
    acousticDampeners: [
      {
        id: 'dampener-left-a',
        malletIndex: 0,
        minX: 110,
        maxX: 580,
        radius: 66,
        speed: 1.15,
        cycleDuration: 4.0,
        activeDuration: 1.45,
        warningDuration: 0.85,
        phaseOffset: 0.0,
      },
      {
        id: 'dampener-right-a',
        malletIndex: 1,
        minX: 700,
        maxX: 1170,
        radius: 66,
        speed: 1.32,
        cycleDuration: 4.0,
        activeDuration: 1.45,
        warningDuration: 0.85,
        phaseOffset: 2.0,
      },
    ],
  },
]);
