/**
 * Fixed/clamped requestAnimationFrame game loop controller.
 */
export class GameLoop {
  constructor({ onUpdate, onRender }) {
    this.onUpdate = onUpdate;
    this.onRender = onRender;
    this.running = false;
    this.paused = false;
    this._rafId = null;
    this._lastTime = 0;

    this._tick = this._tick.bind(this);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.paused = false;
    this._lastTime = performance.now();
    this._rafId = requestAnimationFrame(this._tick);
  }

  stop() {
    this.running = false;
    if (this._rafId !== null) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  setPaused(paused) {
    this.paused = Boolean(paused);
    if (!this.paused) {
      this._lastTime = performance.now();
    }
  }

  _tick(now) {
    if (!this.running) return;

    const rawDt = (now - this._lastTime) / 1000;
    this._lastTime = now;
    const dt = Math.min(Math.max(rawDt, 0), 0.05);

    if (!this.paused) {
      this.onUpdate?.(dt);
    }
    this.onRender?.(dt);

    this._rafId = requestAnimationFrame(this._tick);
  }
}
