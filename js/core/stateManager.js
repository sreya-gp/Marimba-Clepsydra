import { SCREENS } from '../config/constants.js';

const OVERLAY_SCREENS = new Set([
  SCREENS.PAUSE,
  SCREENS.LEVEL_COMPLETE,
  SCREENS.GAME_OVER,
]);

/**
 * Reusable finite state & screen navigation manager.
 */
export class StateManager {
  constructor(initialScreen = SCREENS.MAIN_MENU) {
    this.currentScreen = initialScreen;
    this.baseScreen = initialScreen;
    this.returnScreen = SCREENS.MAIN_MENU;
    this.activeLevelId = 1;
    this._listeners = new Set();
  }

  subscribe(listener) {
    this._listeners.add(listener);
    return () => this._listeners.delete(listener);
  }

  transition(nextScreen, payload = {}) {
    if (!Object.values(SCREENS).includes(nextScreen)) {
      throw new Error(`Unknown game screen: ${nextScreen}`);
    }

    const previousScreen = this.currentScreen;

    if (nextScreen === SCREENS.SETTINGS) {
      this.returnScreen =
        previousScreen === SCREENS.PAUSE ? SCREENS.PAUSE : SCREENS.MAIN_MENU;
    }

    if (typeof payload.levelId === 'number') {
      this.activeLevelId = payload.levelId;
    }

    this.currentScreen = nextScreen;
    if (!OVERLAY_SCREENS.has(nextScreen) && nextScreen !== SCREENS.SETTINGS) {
      this.baseScreen = nextScreen;
    }

    const snapshot = this.getSnapshot(previousScreen, payload);
    for (const listener of this._listeners) {
      listener(snapshot);
    }
  }

  returnFromSettings() {
    this.transition(this.returnScreen || SCREENS.MAIN_MENU);
  }

  isOverlay(screen = this.currentScreen) {
    return OVERLAY_SCREENS.has(screen);
  }

  getSnapshot(previousScreen = null, payload = {}) {
    return {
      currentScreen: this.currentScreen,
      previousScreen,
      baseScreen: this.baseScreen,
      activeLevelId: this.activeLevelId,
      isOverlay: this.isOverlay(),
      payload,
    };
  }
}
