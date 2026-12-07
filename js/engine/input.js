import { CONTROLS } from '../config/constants.js';

/**
 * Keyboard and Canvas pointer input controller.
 */
export class InputHandler {
  constructor({ canvasManager, onPitchStep, onSelectBar, onGateToggle, onPause, onRestart }) {
    this.canvasManager = canvasManager;
    this.onPitchStep = onPitchStep;
    this.onSelectBar = onSelectBar;
    this.onGateToggle = onGateToggle;
    this.onPause = onPause;
    this.onRestart = onRestart;

    this.enabled = false;
    this._onKeyDown = this._onKeyDown.bind(this);
    this._onPointerDown = this._onPointerDown.bind(this);
  }

  attach(canvas) {
    window.addEventListener('keydown', this._onKeyDown);
    canvas?.addEventListener('pointerdown', this._onPointerDown);
    this._canvas = canvas;
  }

  detach() {
    window.removeEventListener('keydown', this._onKeyDown);
    this._canvas?.removeEventListener('pointerdown', this._onPointerDown);
  }

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
  }

  _onKeyDown(event) {
    if (CONTROLS.PAUSE.includes(event.code)) {
      event.preventDefault();
      this.onPause?.();
      return;
    }

    if (!this.enabled) return;

    if (CONTROLS.PITCH_LEFT.includes(event.code)) {
      event.preventDefault();
      if (!event.repeat) this.onPitchStep?.(-1);
    } else if (CONTROLS.PITCH_RIGHT.includes(event.code)) {
      event.preventDefault();
      if (!event.repeat) this.onPitchStep?.(1);
    } else if (CONTROLS.GATE_TOGGLE.includes(event.code)) {
      event.preventDefault();
      if (!event.repeat) this.onGateToggle?.();
    } else if (CONTROLS.RESTART.includes(event.code)) {
      event.preventDefault();
      if (!event.repeat) this.onRestart?.();
    }
  }

  _onPointerDown(event) {
    if (!this.enabled || !this.canvasManager) return;
    const pt = this.canvasManager.clientToLogical(event.clientX, event.clientY);

    // Check marimba bar hit zone (logical y: 525..665, x: 250..1030)
    if (pt.y >= 520 && pt.y <= 670 && pt.x >= 250 && pt.x <= 1030) {
      const barSpan = (1030 - 250) / 6;
      const barIndex = Math.min(5, Math.max(0, Math.floor((pt.x - 250) / barSpan)));
      this.onSelectBar?.(barIndex);
      return;
    }

    // Check overhead brass gate sluice zone (logical x: 540..740, y: 120..240)
    if (pt.x >= 520 && pt.x <= 760 && pt.y >= 110 && pt.y <= 250) {
      this.onGateToggle?.();
    }
  }
}
