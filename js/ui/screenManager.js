import { LEVELS, SCREENS } from '../config/constants.js';

/**
 * Controls DOM screen visibility, overlay content, and HUD telemetry updates.
 */
export class ScreenManager {
  constructor(stateManager, handlers) {
    this.stateManager = stateManager;
    this.handlers = handlers;

    this.screens = {
      [SCREENS.MAIN_MENU]: document.getElementById('screen-main-menu'),
      [SCREENS.LEVEL_SELECT]: document.getElementById('screen-level-select'),
      [SCREENS.GAMEPLAY]: document.getElementById('screen-gameplay'),
      [SCREENS.PAUSE]: document.getElementById('screen-pause'),
      [SCREENS.LEVEL_COMPLETE]: document.getElementById('screen-level-complete'),
      [SCREENS.GAME_OVER]: document.getElementById('screen-game-over'),
      [SCREENS.SETTINGS]: document.getElementById('screen-settings'),
      [SCREENS.FINAL_VICTORY]: document.getElementById('screen-final-victory'),
    };

    this.hud = {
      eyebrow: document.getElementById('hud-chamber-eyebrow'),
      title: document.getElementById('hud-chamber-title'),
      progress: document.getElementById('hud-progress'),
      score: document.getElementById('hud-score'),
      timer: document.getElementById('hud-timer'),
      targets: document.getElementById('hud-targets'),
      actuals: document.getElementById('hud-actuals'),
      pitch: document.getElementById('hud-pitch'),
      gate: document.getElementById('hud-gate'),
      tideWrap: document.getElementById('hud-tide-wrap'),
      tide: document.getElementById('hud-tide'),
      dampenerWrap: document.getElementById('hud-dampener-wrap'),
      dampener: document.getElementById('hud-dampener'),
      tutorialBanner: document.getElementById('tutorial-banner'),
      tutorialBadge: document.getElementById('tutorial-step-badge'),
      tutorialText: document.getElementById('tutorial-step-text'),
    };
    this.tutorialDismissed = false;

    this.instructionsModal = document.getElementById('modal-instructions');
    this._bindActions();
  }

  _bindActions() {
    const bind = (id, fn) => document.getElementById(id)?.addEventListener('click', fn);

    // Pause Screen buttons
    bind('btn-pause-resume', () => this.handlers.onResume?.());
    bind('btn-pause-restart', () => this.handlers.onRestart?.());
    bind('btn-pause-settings', () => this.handlers.onOpenSettings?.());
    bind('btn-pause-levels', () => this.handlers.onOpenLevels?.());
    bind('btn-pause-menu', () => this.handlers.onMainMenu?.());

    // Level Complete buttons
    bind('btn-complete-next', () => this.handlers.onNextLevel?.());
    bind('btn-complete-replay', () => this.handlers.onRestart?.());
    bind('btn-complete-levels', () => this.handlers.onOpenLevels?.());

    // Game Over buttons
    bind('btn-gameover-retry', () => this.handlers.onRestart?.());
    bind('btn-gameover-levels', () => this.handlers.onOpenLevels?.());
    bind('btn-gameover-menu', () => this.handlers.onMainMenu?.());

    // Final Victory buttons
    bind('btn-victory-replay', () => this.handlers.onOpenLevels?.());
    bind('btn-victory-menu', () => this.handlers.onMainMenu?.());

    // Gameplay HUD buttons
    bind('btn-hud-pause', () => this.handlers.onPause?.());
    bind('btn-hud-restart', () => this.handlers.onRestart?.());
    bind('btn-touch-left-down', () => this.handlers.onPitchStep?.(-1, 0));
    bind('btn-touch-left-up', () => this.handlers.onPitchStep?.(1, 0));
    bind('btn-touch-right-down', () => this.handlers.onPitchStep?.(-1, 1));
    bind('btn-touch-right-up', () => this.handlers.onPitchStep?.(1, 1));
    bind('btn-touch-gate', () => this.handlers.onGateToggle?.());
    bind('btn-dismiss-tutorial', () => {
      this.tutorialDismissed = true;
      if (this.hud.tutorialBanner) this.hud.tutorialBanner.hidden = true;
    });
  }

  renderState(snapshot) {
    const { currentScreen, baseScreen, isOverlay, payload } = snapshot;

    Object.entries(this.screens).forEach(([screenId, el]) => {
      if (!el) return;
      const active =
        screenId === currentScreen ||
        (isOverlay && screenId === SCREENS.GAMEPLAY && baseScreen === SCREENS.GAMEPLAY);
      el.classList.toggle('is-active', active);
    });

    if (currentScreen === SCREENS.PAUSE) {
      const lvl = LEVELS.find((l) => l.id === snapshot.activeLevelId) || LEVELS[0];
      const pauseLabel = document.getElementById('pause-chamber-name');
      if (pauseLabel) pauseLabel.textContent = `Chamber ${lvl.roman} · ${lvl.name}`;
    }

    if (currentScreen === SCREENS.LEVEL_COMPLETE && payload) {
      this._populateLevelComplete(payload);
    }

    if (currentScreen === SCREENS.GAME_OVER && payload) {
      this._populateGameOver(payload);
    }

    if (currentScreen === SCREENS.FINAL_VICTORY && payload) {
      this._populateFinalVictory(payload);
    }
  }

  _populateLevelComplete({ levelId, score = 0, stars = 1, timeRemaining = 0 }) {
    const lvl = LEVELS.find((l) => l.id === levelId) || LEVELS[0];
    const titleEl = document.getElementById('complete-chamber-name');
    const scoreEl = document.getElementById('complete-score');
    const timeEl = document.getElementById('complete-time');
    const starsEl = document.getElementById('complete-stars');
    const nextBtn = document.getElementById('btn-complete-next');

    if (titleEl) titleEl.textContent = `Chamber ${lvl.roman} · ${lvl.name}`;
    if (scoreEl) scoreEl.textContent = score.toLocaleString();
    if (timeEl) timeEl.textContent = `${Math.ceil(timeRemaining)}s`;
    if (starsEl) {
      starsEl.innerHTML = [1, 2, 3]
        .map(
          (n) =>
            `<span class="star-icon ${n <= stars ? 'is-earned' : ''}" aria-hidden="true">★</span>`
        )
        .join('');
    }
    if (nextBtn) {
      nextBtn.textContent = levelId >= LEVELS.length ? 'Claim Grand Victory' : 'Next Chamber →';
    }
  }

  _populateGameOver({ levelId, score = 0, reason = '' }) {
    const lvl = LEVELS.find((l) => l.id === levelId) || LEVELS[0];
    const chamberEl = document.getElementById('gameover-chamber-name');
    const reasonEl = document.getElementById('gameover-reason');
    const scoreEl = document.getElementById('gameover-score');

    if (chamberEl) chamberEl.textContent = `Chamber ${lvl.roman} · ${lvl.name}`;
    if (reasonEl) reasonEl.textContent = reason || 'Water equilibrium was lost.';
    if (scoreEl) scoreEl.textContent = score.toLocaleString();
  }

  _populateFinalVictory({ totalScore = 0, totalStars = 0, totalTime = 0, levels = {} }) {
    const scoreEl = document.getElementById('victory-total-score');
    const timeEl = document.getElementById('victory-total-time');
    const starsEl = document.getElementById('victory-total-stars');
    const listEl = document.getElementById('victory-levels-list');
    if (scoreEl) scoreEl.textContent = totalScore.toLocaleString();
    if (timeEl) timeEl.textContent = `${Math.round(totalTime)}s`;
    if (starsEl) starsEl.textContent = `${totalStars} / ${LEVELS.length * 3} ★`;
    if (listEl) {
      listEl.innerHTML = LEVELS.map((lvl) => {
        const entry = levels[lvl.id] || { highScore: 0, stars: 0 };
        return `<div class="victory-level-row"><span>${lvl.roman}. ${lvl.name}</span><span>${entry.highScore.toLocaleString()} pts · ${'★'.repeat(entry.stars || 0)}</span></div>`;
      }).join('');
    }
  }

  updateHud(engine) {
    if (!engine) return;
    const leftBar = engine.getActiveBar(0);
    const rightBar = engine.getActiveBar(1);
    const [vLeft, vRight] = engine.vessels;
    const secs = Math.ceil(engine.level.hasCountdown ? engine.timeRemaining : engine.timeElapsed);

    if (this.hud.eyebrow) {
      this.hud.eyebrow.textContent = `Chamber ${engine.level.roman} · ${engine.level.difficultyLabel}`;
    }
    if (this.hud.title) this.hud.title.textContent = engine.level.name;
    if (this.hud.progress) {
      const completedCycles =
        engine.status === 'celebrating' || engine.status === 'complete'
          ? engine.totalCycles
          : engine.cycleIndex;
      this.hud.progress.textContent = `Cycle ${Math.min(engine.totalCycles, completedCycles + 1)} / ${engine.totalCycles}`;
    }
    if (this.hud.score) this.hud.score.textContent = engine.score.toLocaleString();
    if (this.hud.timer) {
      this.hud.timer.textContent = engine.level.hasCountdown ? `${secs}s` : `${secs}s`;
      this.hud.timer.classList.toggle(
        'hud-stat__value--danger',
        engine.level.hasCountdown && secs <= 15
      );
    }
    if (this.hud.targets && vLeft && vRight) {
      this.hud.targets.textContent = `${Math.round(vLeft.target * 100)}% · ${Math.round(vRight.target * 100)}%`;
    }
    if (this.hud.actuals && vLeft && vRight) {
      const bothReady = vLeft.inZone && vRight.inZone;
      this.hud.actuals.textContent = `${Math.round(vLeft.level * 100)}% · ${Math.round(vRight.level * 100)}%`;
      this.hud.actuals.classList.toggle('hud-stat__value--success', bothReady);
      this.hud.actuals.classList.toggle('hud-stat__value--water', !bothReady);
    }
    if (this.hud.pitch) {
      this.hud.pitch.textContent = `${leftBar.note} · ${rightBar.note}`;
    }
    if (this.hud.gate) {
      const bothReady = Boolean(vLeft?.inZone && vRight?.inZone);
      const canOpen = bothReady && engine.gateWindowOpen;
      this.hud.gate.textContent = engine.gateOpen
        ? 'OPEN'
        : engine.gateCooldownTimer > 0
          ? 'JAMMED'
          : !engine.gateWindowOpen
            ? 'LOCKED'
            : bothReady
              ? 'READY'
              : 'SEALED';
      this.hud.gate.classList.toggle('hud-stat__value--success', canOpen && !engine.gateOpen);
      this.hud.gate.classList.toggle('hud-stat__value--water', engine.gateOpen);
      this.hud.gate.classList.toggle(
        'hud-stat__value--danger',
        engine.gateCooldownTimer > 0 || !engine.gateWindowOpen
      );
    }

    if (this.hud.tideWrap && this.hud.tide) {
      this.hud.tideWrap.hidden = !engine.tideEnabled;
      if (engine.tideEnabled) {
        const secsLeft = Math.ceil(engine.tideTimer);
        this.hud.tide.textContent = `${engine.tideState} · ${secsLeft}s`;
        this.hud.tide.classList.toggle('hud-stat__value--water', engine.tideState === 'EBB');
        this.hud.tide.classList.toggle('hud-stat__value--danger', engine.tideState === 'FLOOD');
      }
    }

    if (this.hud.dampenerWrap && this.hud.dampener) {
      this.hud.dampenerWrap.hidden = !engine.dampenersEnabled;
      if (engine.dampenersEnabled) {
        const summary = engine.dampenerSystem.getSummary();
        const cd = Math.max(0.1, summary.countdown).toFixed(1);
        this.hud.dampener.textContent = `${summary.status} · ${cd}s`;
        this.hud.dampener.classList.toggle(
          'hud-stat__value--danger',
          summary.status === 'ACTIVE'
        );
        this.hud.dampener.classList.toggle(
          'hud-stat__value--success',
          summary.status === 'CLEAR'
        );
      }
    }

    if (this.hud.tutorialBanner) {
      const tut = this.tutorialDismissed ? null : engine.getTutorialState?.();
      this.hud.tutorialBanner.hidden = !tut;
      if (tut) {
        if (this.hud.tutorialBadge) this.hud.tutorialBadge.textContent = tut.badge;
        if (this.hud.tutorialText) this.hud.tutorialText.textContent = tut.text;
      }
    }
  }

  openInstructions() {
    this.instructionsModal?.classList.add('is-open');
  }

  closeInstructions() {
    this.instructionsModal?.classList.remove('is-open');
  }

  isInstructionsOpen() {
    return Boolean(this.instructionsModal?.classList.contains('is-open'));
  }
}
