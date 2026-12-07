import { GAME_TITLE, GAME_VERSION, LEVELS, SCREENS } from './config/constants.js';
import { StateManager } from './core/stateManager.js';
import { CanvasManager } from './engine/canvasManager.js';
import { InputHandler } from './engine/input.js';
import { GameLoop } from './engine/loop.js';
import { AmphitheaterRenderer } from './engine/renderer.js';
import { ClepsydraEngine } from './game/clepsydraEngine.js';
import { AudioService } from './services/audio.js';
import { StorageService } from './services/storage.js';
import { LevelSelectUI } from './ui/levelSelect.js';
import { ScreenManager } from './ui/screenManager.js';
import { SettingsPanel } from './ui/settingsPanel.js';

/**
 * Marimba Clepsydra - Main Application Bootstrap & Coordinator
 */
export function initApp() {
  let settings = StorageService.loadSettings();
  let progress = StorageService.loadProgress();

  const audio = new AudioService(settings);
  const stateManager = new StateManager(SCREENS.MAIN_MENU);

  const canvasEl = document.getElementById('game-canvas');
  const stageEl = document.getElementById('canvas-stage');
  const canvasManager = new CanvasManager(canvasEl, stageEl);
  const renderer = new AmphitheaterRenderer(settings);

  const engine = new ClepsydraEngine({
    audio,
    onEvent: (eventType, details) => {
      if (eventType === 'complete') {
        audio.stopMusic();
        progress = StorageService.recordLevelResult(
          details.levelId,
          details.score,
          details.stars,
          engine.timeElapsed
        );
        updateLandingTelemetry();
        loop.setPaused(true);
        stateManager.transition(SCREENS.LEVEL_COMPLETE, details);
      } else if (eventType === 'gameover') {
        audio.stopMusic();
        loop.setPaused(true);
        stateManager.transition(SCREENS.GAME_OVER, details);
      }
    },
  });

  const loop = new GameLoop({
    onUpdate: (dt) => {
      engine.update(dt);
      screenManager.updateHud(engine);
    },
    onRender: () => {
      const ctx = canvasManager.beginFrame();
      renderer.render(ctx, engine);
      canvasManager.endFrame();
    },
  });

  function startChamber(levelId) {
    const targetId = levelId || progress.highestUnlockedLevel || 1;
    screenManager.tutorialDismissed = false;
    engine.reset(targetId);
    stateManager.transition(SCREENS.GAMEPLAY, { levelId: targetId });
    canvasManager.resize();
    screenManager.updateHud(engine);
    loop.start();
    loop.setPaused(false);
    audio.startMusic();
  }

  function handlePauseToggle() {
    if (screenManager.isInstructionsOpen()) {
      screenManager.closeInstructions();
      return;
    }

    const current = stateManager.currentScreen;
    if (current === SCREENS.GAMEPLAY) {
      audio.playUiClick();
      audio.stopMusic();
      loop.setPaused(true);
      stateManager.transition(SCREENS.PAUSE);
    } else if (current === SCREENS.PAUSE) {
      audio.playUiClick();
      audio.startMusic();
      loop.setPaused(false);
      stateManager.transition(SCREENS.GAMEPLAY);
    } else if (current === SCREENS.SETTINGS) {
      audio.playUiClick();
      stateManager.returnFromSettings();
    } else if (current === SCREENS.LEVEL_SELECT) {
      audio.playUiClick();
      stateManager.transition(SCREENS.MAIN_MENU);
    }
  }

  const input = new InputHandler({
    canvasManager,
    onPitchStep: (delta, malletIndex) => engine.stepPitch(delta, malletIndex),
    onSelectBar: (barIdx, malletIndex) => engine.setBar(barIdx, malletIndex),
    onGateToggle: () => engine.toggleGate(),
    onPause: handlePauseToggle,
    onRestart: () => {
      if (
        stateManager.currentScreen === SCREENS.GAMEPLAY ||
        stateManager.currentScreen === SCREENS.PAUSE ||
        stateManager.currentScreen === SCREENS.GAME_OVER
      ) {
        audio.playUiClick();
        startChamber(stateManager.activeLevelId);
      }
    },
  });
  input.attach(canvasEl);

  const screenManager = new ScreenManager(stateManager, {
    onResume: () => {
      audio.playUiClick();
      loop.setPaused(false);
      stateManager.transition(SCREENS.GAMEPLAY);
    },
    onRestart: () => {
      audio.playUiClick();
      startChamber(stateManager.activeLevelId);
    },
    onPause: handlePauseToggle,
    onOpenSettings: () => {
      audio.playUiClick();
      stateManager.transition(SCREENS.SETTINGS);
    },
    onOpenLevels: () => {
      audio.playUiClick();
      audio.stopMusic();
      loop.stop();
      levelSelectUI.render(progress);
      stateManager.transition(SCREENS.LEVEL_SELECT);
    },
    onMainMenu: () => {
      audio.playUiClick();
      audio.stopMusic();
      loop.stop();
      updateLandingTelemetry();
      stateManager.transition(SCREENS.MAIN_MENU);
    },
    onNextLevel: () => {
      audio.playUiClick();
      const nextId = stateManager.activeLevelId + 1;
      if (nextId > LEVELS.length) {
        const totalStars = Object.values(progress.levels).reduce(
          (sum, entry) => sum + (entry.stars || 0),
          0
        );
        const totalTime = Object.values(progress.levels).reduce(
          (sum, entry) => sum + (entry.bestTime || 0),
          0
        );
        loop.stop();
        stateManager.transition(SCREENS.FINAL_VICTORY, {
          totalScore: progress.totalScore,
          totalStars,
          totalTime,
          levels: progress.levels,
        });
      } else {
        startChamber(nextId);
      }
    },
    onPitchStep: (delta, malletIndex) => engine.stepPitch(delta, malletIndex),
    onGateToggle: () => engine.toggleGate(),
  });

  const levelSelectUI = new LevelSelectUI({
    containerEl: document.getElementById('level-cards-grid'),
    summaryEl: document.getElementById('level-select-summary'),
    onSelectLevel: (levelId) => {
      audio.playUiClick();
      startChamber(levelId);
    },
    onBack: () => {
      audio.playUiClick();
      stateManager.transition(SCREENS.MAIN_MENU);
    },
  });

  const settingsPanel = new SettingsPanel({
    onSettingsChange: (updated) => {
      settings = updated;
      audio.updateSettings(updated);
      renderer.updateSettings(updated);
    },
    onResetProgress: () => {
      progress = StorageService.resetProgress();
      updateLandingTelemetry();
      levelSelectUI.render(progress);
      audio.playUiClick();
    },
    onBack: () => {
      audio.playUiClick();
      stateManager.returnFromSettings();
    },
  });

  function updateLandingTelemetry() {
    const scoreEl = document.getElementById('telemetry-total-score');
    const chambersEl = document.getElementById('telemetry-chambers');
    if (scoreEl) scoreEl.textContent = progress.totalScore.toLocaleString();
    if (chambersEl) {
      const cleared = Object.values(progress.levels).filter((l) => l.completed).length;
      chambersEl.textContent = `${cleared} / ${LEVELS.length}`;
    }
  }

  stateManager.subscribe((snapshot) => {
    screenManager.renderState(snapshot);
    input.setEnabled(snapshot.currentScreen === SCREENS.GAMEPLAY);
    if (snapshot.currentScreen === SCREENS.LEVEL_SELECT) {
      levelSelectUI.render(progress);
    }
  });

  // Main Menu buttons
  document.getElementById('btn-play-primary')?.addEventListener('click', () => {
    audio.playUiClick();
    startChamber(progress.highestUnlockedLevel || 1);
  });

  document.getElementById('btn-open-levels')?.addEventListener('click', () => {
    audio.playUiClick();
    stateManager.transition(SCREENS.LEVEL_SELECT);
  });

  document.getElementById('btn-open-settings')?.addEventListener('click', () => {
    audio.playUiClick();
    stateManager.transition(SCREENS.SETTINGS);
  });

  document.getElementById('btn-open-instructions')?.addEventListener('click', () => {
    audio.playUiClick();
    screenManager.openInstructions();
  });

  document.getElementById('btn-close-instructions')?.addEventListener('click', () => {
    audio.playUiClick();
    screenManager.closeInstructions();
  });

  document.getElementById('modal-instructions')?.addEventListener('click', (event) => {
    if (event.target.id === 'modal-instructions') {
      screenManager.closeInstructions();
    }
  });

  // Sync initial UI state
  settingsPanel.sync(settings);
  levelSelectUI.render(progress);
  updateLandingTelemetry();
  stateManager.transition(SCREENS.MAIN_MENU);

  return {
    title: GAME_TITLE,
    version: GAME_VERSION,
    stateManager,
    engine,
    audio,
    startChamber,
    getSettings: () => settings,
    getProgress: () => progress,
  };
}

window.addEventListener('DOMContentLoaded', () => {
  window.__marimbaClepsydra = initApp();
});
