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
}
