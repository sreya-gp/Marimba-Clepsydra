import { MARIMBA_BARS } from '../config/constants.js';

/**
 * Manages moving mechanical acoustic dampener entities and their off-beat
 * active/warning/inactive interference intervals.
 */
export class AcousticDampenerSystem {
  constructor() {
    this.enabled = false;
    this.dampeners = [];
    this.elapsed = 0;
    this.interferenceFlashTimer = 0;
  }

  configure(configs = []) {
    this.enabled = Array.isArray(configs) && configs.length > 0;
    this.elapsed = 0;
    this.interferenceFlashTimer = 0;
    this.dampeners = (configs || []).map((cfg) => ({
      id: cfg.id,
      malletIndex: cfg.malletIndex,
      minX: cfg.minX,
      maxX: cfg.maxX,
      x: (cfg.minX + cfg.maxX) * 0.5,
      y: 530,
      radius: cfg.radius ?? 64,
      speed: cfg.speed ?? 1.0,
      cycleDuration: cfg.cycleDuration ?? 4.4,
      activeDuration: cfg.activeDuration ?? 1.5,
      warningDuration: cfg.warningDuration ?? 0.9,
      phaseOffset: cfg.phaseOffset ?? 0,
      state: 'inactive', // inactive | warning | active
      stateCountdown: 0,
      pulsePhase: 0,
    }));
  }

  getBarCenterX(malletIndex, barIndex) {
    const startX = malletIndex === 0 ? 110 : 700;
    const barSlot = 470 / MARIMBA_BARS.length;
    return startX + (barIndex + 0.5) * barSlot;
  }

  update(dt) {
    if (!this.enabled) return;

    this.elapsed += dt;
    this.interferenceFlashTimer = Math.max(0, this.interferenceFlashTimer - dt);

    for (const d of this.dampeners) {
      // Smooth patrol movement along the marimba bank
      const t = 0.5 + 0.5 * Math.sin(this.elapsed * d.speed + d.phaseOffset);
      d.x = d.minX + (d.maxX - d.minX) * t;
      d.pulsePhase += dt * (d.state === 'active' ? 9 : d.state === 'warning' ? 5.5 : 2);

      // Off-beat cycle: inactive -> warning -> active
      const inactiveDuration = Math.max(
        0.5,
        d.cycleDuration - d.warningDuration - d.activeDuration
      );
      const cyclePos = (this.elapsed + d.phaseOffset) % d.cycleDuration;

      if (cyclePos < inactiveDuration) {
        d.state = 'inactive';
        d.stateCountdown = inactiveDuration - cyclePos;
      } else if (cyclePos < inactiveDuration + d.warningDuration) {
        d.state = 'warning';
        d.stateCountdown = inactiveDuration + d.warningDuration - cyclePos;
      } else {
        d.state = 'active';
        d.stateCountdown = d.cycleDuration - cyclePos;
      }
    }
  }

  checkInterference(malletIndex, barIndex) {
    if (!this.enabled) return null;
    const barX = this.getBarCenterX(malletIndex, barIndex);
    for (const d of this.dampeners) {
      if (d.malletIndex === malletIndex && d.state === 'active') {
        if (Math.abs(d.x - barX) <= d.radius) {
          this.interferenceFlashTimer = 0.45;
          return d;
        }
      }
    }
    return null;
  }

  getSummary() {
    if (!this.enabled || this.dampeners.length === 0) {
      return { status: 'CLEAR', countdown: 0 };
    }
    let hasActive = false;
    let hasWarning = false;
    let nextTime = Infinity;

    for (const d of this.dampeners) {
      if (d.state === 'active') hasActive = true;
      else if (d.state === 'warning') hasWarning = true;
      nextTime = Math.min(nextTime, d.stateCountdown);
    }

    return {
      status: hasActive ? 'ACTIVE' : hasWarning ? 'WARNING' : 'CLEAR',
      countdown: Number.isFinite(nextTime) ? nextTime : 0,
    };
  }
}
