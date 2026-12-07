import { CONTROLS } from '../config/constants.js';

/**
 * Keyboard and Canvas pointer input controller for dual mallets and central gate.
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

    if (CONTROLS.LEFT_PITCH_DOWN.includes(event.code)) {
      event.preventDefault();
      if (!event.repeat) this.onPitchStep?.(-1, 0);
    } else if (CONTROLS.LEFT_PITCH_UP.includes(event.code)) {
      event.preventDefault();
      if (!event.repeat) this.onPitchStep?.(1, 0);
    } else if (CONTROLS.RIGHT_PITCH_DOWN.includes(event.code)) {
      event.preventDefault();
      if (!event.repeat) this.onPitchStep?.(-1, 1);
    } else if (CONTROLS.RIGHT_PITCH_UP.includes(event.code)) {
      event.preventDefault();
      if (!event.repeat) this.onPitchStep?.(1, 1);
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

    // Left marimba bank (x: 110..580, y: 530..670)
    if (pt.y >= 530 && pt.y <= 670 && pt.x >= 110 && pt.x <= 580) {
      const barSpan = 470 / 6;
      const barIndex = Math.min(5, Math.max(0, Math.floor((pt.x - 110) / barSpan)));
      this.onSelectBar?.(barIndex, 0);
      return;
    }

    // Right marimba bank (x: 700..1170, y: 530..670)
    if (pt.y >= 530 && pt.y <= 670 && pt.x >= 700 && pt.x <= 1170) {
      const barSpan = 470 / 6;
      const barIndex = Math.min(5, Math.max(0, Math.floor((pt.x - 700) / barSpan)));
      this.onSelectBar?.(barIndex, 1);
      return;
    }

    // Central brass matching gate zone (x: 560..720, y: 255..360)
    if (pt.x >= 560 && pt.x <= 720 && pt.y >= 255 && pt.y <= 360) {
      this.onGateToggle?.();
    }
  }
}
