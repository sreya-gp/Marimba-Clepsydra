import { GAME_TITLE, GAME_VERSION, SCREENS } from './config/constants.js';
import { StorageService } from './services/storage.js';
import { AudioService } from './services/audio.js';
import { SettingsPanel } from './ui/settingsPanel.js';

/**
 * Phase 1 bootstrap: Landing Page, Instructions Modal & Settings controller.
 */
export function initApp() {
  let settings = StorageService.loadSettings();
  let progress = StorageService.loadProgress();
  const audio = new AudioService(settings);

  const mainMenuEl = document.getElementById('screen-main-menu');
  const settingsEl = document.getElementById('screen-settings');
  const instructionsModal = document.getElementById('modal-instructions');

  const telemetryScore = document.getElementById('telemetry-total-score');
  const telemetryChambers = document.getElementById('telemetry-chambers');

  function updateLandingTelemetry() {
    if (telemetryScore) {
      telemetryScore.textContent = progress.totalScore.toLocaleString();
    }
    if (telemetryChambers) {
      const cleared = Object.values(progress.levels).filter((l) => l.completed).length;
      telemetryChambers.textContent = `${cleared} / 5`;
    }
  }

  function showBasicScreen(screenId) {
    mainMenuEl?.classList.toggle('is-active', screenId === SCREENS.MAIN_MENU);
    settingsEl?.classList.toggle('is-active', screenId === SCREENS.SETTINGS);
  }

  const settingsPanel = new SettingsPanel({
    onSettingsChange: (updated) => {
      settings = updated;
      audio.updateSettings(updated);
    },
    onResetProgress: () => {
      progress = StorageService.resetProgress();
      updateLandingTelemetry();
      audio.playUiClick();
    },
    onBack: () => {
      audio.playUiClick();
      showBasicScreen(SCREENS.MAIN_MENU);
    },
  });

  settingsPanel.sync(settings);
  updateLandingTelemetry();

  document.getElementById('btn-open-settings')?.addEventListener('click', () => {
    audio.playUiClick();
    showBasicScreen(SCREENS.SETTINGS);
  });

  document.getElementById('btn-open-instructions')?.addEventListener('click', () => {
    audio.playUiClick();
    instructionsModal?.classList.add('is-open');
  });

  document.getElementById('btn-close-instructions')?.addEventListener('click', () => {
    audio.playUiClick();
    instructionsModal?.classList.remove('is-open');
  });

  instructionsModal?.addEventListener('click', (event) => {
    if (event.target === instructionsModal) {
      instructionsModal.classList.remove('is-open');
    }
  });

  return {
    title: GAME_TITLE,
    version: GAME_VERSION,
    audio,
    getSettings: () => settings,
    getProgress: () => progress,
  };
}

window.addEventListener('DOMContentLoaded', () => {
  window.__marimbaClepsydra = initApp();
});
