import { DEFAULT_SETTINGS, LEVELS, STORAGE_KEYS } from '../config/constants.js';

function createInitialProgress() {
  const levels = {};
  for (const lvl of LEVELS) {
    levels[lvl.id] = {
      unlocked: lvl.id === 1,
      completed: false,
      highScore: 0,
      stars: 0,
    };
  }
  return {
    highestUnlockedLevel: 1,
    totalScore: 0,
    levels,
  };
}

export class StorageService {
  static loadSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (!raw) return { ...DEFAULT_SETTINGS };
      return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  static saveSettings(settings) {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch {
      // Ignore storage quota / private mode failures safely
    }
  }

  static loadProgress() {
    const base = createInitialProgress();
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PROGRESS);
      if (!raw) return base;
      const parsed = JSON.parse(raw);
      const mergedLevels = { ...base.levels };
      if (parsed.levels && typeof parsed.levels === 'object') {
        for (const lvl of LEVELS) {
          if (parsed.levels[lvl.id]) {
            mergedLevels[lvl.id] = {
              ...mergedLevels[lvl.id],
              ...parsed.levels[lvl.id],
            };
          }
        }
      }
      mergedLevels[1].unlocked = true;
      return {
        highestUnlockedLevel: Math.max(1, parsed.highestUnlockedLevel || 1),
        totalScore: parsed.totalScore || 0,
        levels: mergedLevels,
      };
    } catch {
      return base;
    }
  }

  static saveProgress(progress) {
    try {
      localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(progress));
    } catch {
      // Ignore storage failures safely
    }
  }

  static recordLevelResult(levelId, score, stars, elapsedSeconds = 0) {
    const progress = this.loadProgress();
    const entry = progress.levels[levelId] || {
      unlocked: true,
      completed: false,
      highScore: 0,
      stars: 0,
      bestTime: 0,
    };

    entry.unlocked = true;
    entry.completed = true;
    entry.highScore = Math.max(entry.highScore, score);
    entry.stars = Math.max(entry.stars, stars);
    if (elapsedSeconds > 0) {
      entry.bestTime = entry.bestTime > 0 ? Math.min(entry.bestTime, elapsedSeconds) : elapsedSeconds;
    }
    progress.levels[levelId] = entry;

    const nextId = levelId + 1;
    if (nextId <= LEVELS.length && progress.levels[nextId]) {
      progress.levels[nextId].unlocked = true;
      progress.highestUnlockedLevel = Math.max(progress.highestUnlockedLevel, nextId);
    }

    progress.totalScore = Object.values(progress.levels).reduce(
      (sum, item) => sum + (item.highScore || 0),
      0
    );

    this.saveProgress(progress);
    return progress;
  }

  static resetProgress() {
    const fresh = createInitialProgress();
    this.saveProgress(fresh);
    return fresh;
  }
}
