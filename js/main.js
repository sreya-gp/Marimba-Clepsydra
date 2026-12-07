import { GAME_TITLE, GAME_VERSION, SCREENS } from './config/constants.js';
import { StorageService } from './services/storage.js';
import { AudioService } from './services/audio.js';
import { SettingsPanel } from './ui/settingsPanel.js';
import { LevelSelectUI } from './ui/levelSelect.js';

/**
 * Phase 1 bootstrap: Landing Page, Level Selection & Settings.
 */
export function initApp() {
  let settings = StorageService.loadSettings();
  let progress = StorageService.loadProgress();
  const audio = new AudioService(settings);

  const screenEls = {
    [SCREENS.MAIN_MENU]: document.getElementById('screen-main-menu'),
    [SCREENS.LEVEL_SELECT]: document.getElementById('screen-level-select'),
    [SCREENS.SETTINGS]: document.getElementById('screen-settings'),
  };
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

  function showScreen(screenId) {
    Object.entries(screenEls).forEach(([key, el]) => {
      el?.classList.toggle('is-active', key === screenId);
    });
    if (screenId === SCREENS.LEVEL_SELECT) {
      levelSelectUI.render(progress);
    }
  }

  const levelSelectUI = new LevelSelectUI({
    containerEl: document.getElementById('level-cards-grid'),
    summaryEl: document.getElementById('level-select-summary'),
    onSelectLevel: (levelId) => {
      audio.playUiClick();
      // Gameplay screen navigation wired in Commit 5
      window.dispatchEvent(new CustomEvent('clepsydra:selectLevel', { detail: { levelId } }));
    },
    onBack: () => {
      audio.playUiClick();
      showScreen(SCREENS.MAIN_MENU);
    },
  });

  const settingsPanel = new SettingsPanel({
    onSettingsChange: (updated) => {
      settings = updated;
      audio.updateSettings(updated);
    },
    onResetProgress: () => {
      progress = StorageService.resetProgress();
      updateLandingTelemetry();
      levelSelectUI.render(progress);
      audio.playUiClick();
    },
    onBack: () => {
      audio.playUiClick();
      showScreen(SCREENS.MAIN_MENU);
    },
  });

  settingsPanel.sync(settings);
  levelSelectUI.render(progress);
  updateLandingTelemetry();

  document.getElementById('btn-open-levels')?.addEventListener('click', () => {
    audio.playUiClick();
    showScreen(SCREENS.LEVEL_SELECT);
  });

  document.getElementById('btn-play-primary')?.addEventListener('click', () => {
    audio.playUiClick();
    showScreen(SCREENS.LEVEL_SELECT);
  });

  document.getElementById('btn-open-settings')?.addEventListener('click', () => {
    audio.playUiClick();
    showScreen(SCREENS.SETTINGS);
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
    showScreen,
    getSettings: () => settings,
    getProgress: () => progress,
  };
}

window.addEventListener('DOMContentLoaded', () => {
  window.__marimbaClepsydra = initApp();
});
