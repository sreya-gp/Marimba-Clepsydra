import { GAME_TITLE, GAME_VERSION } from './config/constants.js';
import { StorageService } from './services/storage.js';
import { AudioService } from './services/audio.js';

/**
 * Application entry point (Phase 1 initialization).
 */
export function initApp() {
  const settings = StorageService.loadSettings();
  const progress = StorageService.loadProgress();
  const audio = new AudioService(settings);

  return {
    title: GAME_TITLE,
    version: GAME_VERSION,
    settings,
    progress,
    audio,
  };
}

window.addEventListener('DOMContentLoaded', () => {
  window.__marimbaClepsydra = initApp();
});
