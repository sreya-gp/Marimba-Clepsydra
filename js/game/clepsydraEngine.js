import { LEVELS, MARIMBA_BARS, TIDE_STATES } from '../config/constants.js';
import { AcousticDampenerSystem } from './acousticDampeners.js';
import { WaterSimulation } from './waterSimulation.js';

/**
 * Core Marimba Clepsydra simulation engine.
 * Coordinates dual clepsydra water vessels, dual mallet-pitch siphons,
 * brass gate matching, scoring, and level win/loss outcomes.
 */
export class ClepsydraEngine {
  constructor({ audio, onEvent }) {
    this.audio = audio;
    this.onEvent = onEvent;
    this.level = LEVELS[0];
    this.dripSoundCooldown = [0, 0];

    this.simulation = new WaterSimulation({
      onOverflow: (vessel) => this._handleOverflow(vessel),
      onDrip: (vesselIdx, pitchFactor) => {
        if (this.dripSoundCooldown[vesselIdx] <= 0) {
          this.audio?.playWaterDrip(pitchFactor, vesselIdx === 0 ? -0.35 : 0.35);
          this.dripSoundCooldown[vesselIdx] = 0.24;
        }
      },
    });
    this.dampenerSystem = new AcousticDampenerSystem();

    this.reset(1);
  }

  reset(levelId = this.level.id) {
    this.level = LEVELS.find((l) => l.id === levelId) || LEVELS[0];
    this.cycleIndex = 0;
    this.totalCycles = this.level.cycles ? this.level.cycles.length : 1;

    // Dual mallet states (Left = Vessel 0, Right = Vessel 1)
    this.malletIndices = [2, 2];
    this.malletVisualPos = [2, 2];
    this.malletStrikeTimers = [0, 0];
    this.barGlows = [
      new Array(MARIMBA_BARS.length).fill(0),
      new Array(MARIMBA_BARS.length).fill(0),
    ];
    this.barGlows[0][2] = 0.85;
    this.barGlows[1][2] = 0.85;

    // Backwards-compatible alias
    this.selectedBarIndex = this.malletIndices[0];

    this.gateOpen = false;
    this.gateAnim = 0;
    this.gateOpenDisplayTimer = 0;
    this.gateCooldownTimer = 0;
    this.gateWindowOpen = true;
    this.gateWindowProgress = 1;
    this.gatePulseWaves = [];
    this.gateFeedback = null; // { type: 'success' | 'error', text: string, timer: number }
    this.completionDelayTimer = 0;

    // Tide state (Level 3+)
    const tideCfg = this.level.tideReversal;
    this.tideEnabled = Boolean(tideCfg);
    this.tideState = tideCfg?.initialState || TIDE_STATES.EBB;
    this.tideInterval = tideCfg?.interval || 8.5;
    this.tideTimer = this.tideInterval;
    this.tideProgress = 1;

    this.gearAngle = 0;
    this.timeElapsed = 0;
    this.timeRemaining = this.level.timeLimit;
    this.score = 0;
    this.mistakes = 0;
    this.malletAdjusted = false;
    this.status = 'playing'; // playing | celebrating | complete | gameover
    this.outcomeReason = '';

    this.simulation.configure(this.level, this.cycleIndex);
    this.dampenerSystem.configure(this.level.acousticDampeners);
  }

  get dampenersEnabled() {
    return this.dampenerSystem.enabled;
  }

  get dampeners() {
    return this.dampenerSystem.dampeners;
  }

  get vessels() {
    return this.simulation.vessels;
  }

  get droplets() {
    return this.simulation.droplets;
  }

  get drainDroplets() {
    return this.simulation.drainDroplets;
  }

  get ripples() {
    return this.simulation.ripples;
  }

  get bubbles() {
    return this.simulation.bubbles;
  }

  setBar(index, malletIndex = 0) {
    if (this.status !== 'playing') return;
    const mIdx = malletIndex === 1 ? 1 : 0;
    const clamped = Math.max(0, Math.min(MARIMBA_BARS.length - 1, index));

    const hitDampener = this.dampenerSystem.checkInterference(mIdx, clamped);
    if (hitDampener) {
      this.audio?.playMutedDampener?.();
      this.gateFeedback = {
        type: 'error',
        text: 'DAMPENER INTERFERENCE! Time strikes on the off-beat.',
        timer: 1.5,
      };
      return;
    }

    this.malletIndices[mIdx] = clamped;
    this.malletStrikeTimers[mIdx] = 0.24;
    this.barGlows[mIdx][clamped] = 1.0;
    this.selectedBarIndex = this.malletIndices[0];
    this.malletAdjusted = true;

    const bar = MARIMBA_BARS[clamped];
    this.audio?.playMarimbaNote(bar.freq, mIdx === 0 ? -0.45 : 0.45);
  }

  stepPitch(delta, malletIndex = 0) {
    const mIdx = malletIndex === 1 ? 1 : 0;
    this.setBar(this.malletIndices[mIdx] + delta, mIdx);
  }

  toggleGate() {
    if (this.status !== 'playing' || this.gateCooldownTimer > 0) return;

    const [vLeft, vRight] = this.vessels;
    const leftOk = Boolean(vLeft && vLeft.inZone);
    const rightOk = Boolean(vRight && vRight.inZone);

    if (leftOk && rightOk && this.gateWindowOpen) {
      this._handleGateSuccess(vLeft, vRight);
    } else {
      this._handleGateMismatch(leftOk, rightOk, !this.gateWindowOpen);
    }
  }

  _handleGateSuccess(vLeft, vRight) {
    this.gateOpen = true;
    this.audio?.playGateToggle(true);

    const errLeft = Math.abs(vLeft.level - vLeft.target) / vLeft.tolerance;
    const errRight = Math.abs(vRight.level - vRight.target) / vRight.tolerance;
    const avgPrecision = Math.max(0, 1 - (errLeft + errRight) * 0.5);
    const cyclePoints = 500 + Math.round(avgPrecision * 450) + Math.round(this.timeRemaining * 4);
    this.score += cyclePoints;

    this.simulation.triggerFlash(0, 'success');
    this.simulation.triggerFlash(1, 'success');

    if (this.cycleIndex + 1 < this.totalCycles) {
      this.cycleIndex += 1;
      this.gateFeedback = {
        type: 'success',
        text: `Resonance Matched! +${cyclePoints} pts · Advancing to Cycle ${this.cycleIndex + 1}`,
        timer: 2.0,
      };
      this.gateOpenDisplayTimer = 0.48;
      this.gateCooldownTimer = 0.65;
      this.gatePulseWaves.push({ radius: 18, alpha: 0.95, color: '#4ade80' });
      this.audio?.playMarimbaNote(MARIMBA_BARS[5].freq);
      this.simulation.configure(this.level, this.cycleIndex);
    } else {
      this.status = 'celebrating';
      this.completionDelayTimer = 1.25;
      this.gatePulseWaves.push({ radius: 22, alpha: 1.0, color: '#f7d881' });
      this.gatePulseWaves.push({ radius: 6, alpha: 0.9, color: '#5ce1ff' });
      this.gateFeedback = {
        type: 'success',
        text: `Chamber Harmonized! +${cyclePoints} pts`,
        timer: 2.5,
      };
      this.audio?.playSuccess?.();
    }
  }

  _handleGateMismatch(leftOk, rightOk, lockedByEscapement = false) {
    this.mistakes += 1;
    this.gateOpen = false;
    this.gateCooldownTimer = this.level.gateCooldown || 1.0;

    const penalty = this.level.penaltySeconds || 4;
    if (this.level.hasCountdown) {
      this.timeRemaining = Math.max(0, this.timeRemaining - penalty);
    }
    this.score = Math.max(0, this.score - 80);

    if (!leftOk) this.simulation.triggerFlash(0, 'error');
    if (!rightOk) this.simulation.triggerFlash(1, 'error');

    const badNames = [];
    if (!leftOk) badNames.push('Left');
    if (!rightOk) badNames.push('Right');

    const penaltyLabel = this.level.hasCountdown ? `-${penalty}s & -80 pts` : '-80 pts';
    this.gatePulseWaves.push({ radius: 14, alpha: 0.9, color: '#f87171' });
    this.gateFeedback = {
      type: 'error',
      text:
        lockedByEscapement && leftOk && rightOk
          ? `Escapement Locked! Wait for green gate window (${penaltyLabel})`
          : `Gate Jammed! ${badNames.join(' & ')} vessel out of band (${penaltyLabel})`,
      timer: 1.8,
    };

    this.audio?.playGateToggle(false);
    this.audio?.playFailure?.();
  }

  _handleOverflow(vessel) {
    if (this.status !== 'playing') return;
    this.status = 'gameover';
    this.outcomeReason = `${vessel.label} overflowed its bronze rim!`;
    this.audio?.playFailure?.();
    this.onEvent?.('gameover', {
      levelId: this.level.id,
      score: this.score,
      reason: this.outcomeReason,
    });
  }

  _calculateStars() {
    if (this.score >= this.level.targetScore * 1.25 && this.mistakes === 0) return 3;
    if (this.score >= this.level.targetScore * 0.9) return 2;
    return 1;
  }

  _updatePulseWaves(dt) {
    for (let i = this.gatePulseWaves.length - 1; i >= 0; i -= 1) {
      const w = this.gatePulseWaves[i];
      w.radius += dt * 210;
      w.alpha -= dt * 1.15;
      if (w.alpha <= 0) {
        this.gatePulseWaves.splice(i, 1);
      }
    }
  }

  update(dt) {
    this._updatePulseWaves(dt);

    if (this.status === 'celebrating') {
      this.gateAnim += (1 - this.gateAnim) * Math.min(1, dt * 10);
      this.gearAngle += dt * 2.2;
      this.completionDelayTimer -= dt;
      if (this.completionDelayTimer <= 0) {
        this.status = 'complete';
        const stars = this._calculateStars();
        this.onEvent?.('complete', {
          levelId: this.level.id,
          score: this.score,
          stars,
          timeRemaining: this.level.hasCountdown ? this.timeRemaining : this.timeElapsed,
        });
      }
      return;
    }

    if (this.status !== 'playing') return;

    this.timeElapsed += dt;
    if (this.level.hasCountdown) {
      this.timeRemaining = Math.max(0, this.timeRemaining - dt);
    }
    this.gateCooldownTimer = Math.max(0, this.gateCooldownTimer - dt);

    // Optional timed gate escapement cycle (Level 2+)
    const escapement = this.level.gateEscapement;
    if (escapement) {
      const phase = this.timeElapsed % escapement.cycleDuration;
      this.gateWindowOpen = phase <= escapement.openDuration;
      this.gateWindowProgress = this.gateWindowOpen
        ? 1 - phase / escapement.openDuration
        : 1 - (phase - escapement.openDuration) / (escapement.cycleDuration - escapement.openDuration);
    } else {
      this.gateWindowOpen = true;
      this.gateWindowProgress = 1;
    }

    // Automatic Ebb <-> Flood tide state transitions
    if (this.tideEnabled) {
      this.tideTimer -= dt;
      if (this.tideTimer <= 0) {
        this.tideTimer += this.tideInterval;
        this.tideState =
          this.tideState === TIDE_STATES.EBB ? TIDE_STATES.FLOOD : TIDE_STATES.EBB;
        this.gateFeedback = {
          type: this.tideState === TIDE_STATES.FLOOD ? 'error' : 'success',
          text:
            this.tideState === TIDE_STATES.FLOOD
              ? 'TIDE REVERSAL · FLOOD CURRENT (High Pitch Drains!)'
              : 'TIDE SHIFT · EBB CURRENT (High Pitch Fills!)',
          timer: 2.0,
        };
        this.audio?.playTideShift?.(this.tideState);
      }
      this.tideProgress = Math.max(0, Math.min(1, this.tideTimer / this.tideInterval));
    }
    if (this.gateOpenDisplayTimer > 0) {
      this.gateOpenDisplayTimer = Math.max(0, this.gateOpenDisplayTimer - dt);
      if (this.gateOpenDisplayTimer === 0) {
        this.gateOpen = false;
      }
    }
    this.dripSoundCooldown[0] = Math.max(0, this.dripSoundCooldown[0] - dt);
    this.dripSoundCooldown[1] = Math.max(0, this.dripSoundCooldown[1] - dt);

    if (this.gateFeedback) {
      this.gateFeedback.timer -= dt;
      if (this.gateFeedback.timer <= 0) {
        this.gateFeedback = null;
      }
    }

    // Smooth dual mallet glide & strike decay
    for (let m = 0; m < 2; m += 1) {
      this.malletVisualPos[m] +=
        (this.malletIndices[m] - this.malletVisualPos[m]) * Math.min(1, dt * 15);
      this.malletStrikeTimers[m] = Math.max(0, this.malletStrikeTimers[m] - dt);
      for (let b = 0; b < MARIMBA_BARS.length; b += 1) {
        this.barGlows[m][b] = Math.max(0, this.barGlows[m][b] - dt * 1.8);
      }
      this.barGlows[m][this.malletIndices[m]] = Math.max(
        this.barGlows[m][this.malletIndices[m]],
        0.38
      );
    }

    // Gate shutter animation
    const targetGate = this.gateOpen ? 1 : 0;
    this.gateAnim += (targetGate - this.gateAnim) * Math.min(1, dt * 14);

    // Gear rotation reflects average mechanical tempo
    const avgRate =
      (MARIMBA_BARS[this.malletIndices[0]].dripRate +
        MARIMBA_BARS[this.malletIndices[1]].dripRate) *
      0.5;
    this.gearAngle += dt * (0.28 + avgRate * 0.36);

    // Update off-beat acoustic dampeners
    this.dampenerSystem.update(dt);

    // Update dual water vessels & siphons
    this.simulation.update(dt, this.malletIndices, true, {
      enabled: this.tideEnabled,
      state: this.tideState,
      floodSurgeRate: this.level.tideReversal?.floodSurgeRate ?? 0.075,
    });

    if (this.status === 'playing' && this.level.hasCountdown && this.timeRemaining <= 0) {
      this.status = 'gameover';
      this.outcomeReason = 'The amphitheater sandglass ran dry before equilibrium.';
      this.audio?.playFailure?.();
      this.onEvent?.('gameover', {
        levelId: this.level.id,
        score: this.score,
        reason: this.outcomeReason,
      });
    }
  }

  getActiveBar(malletIndex = 0) {
    return MARIMBA_BARS[this.malletIndices[malletIndex] ?? 0];
  }

  getCycleLabel() {
    return this.level.cycles?.[this.cycleIndex]?.label || `Cycle ${this.cycleIndex + 1}`;
  }

  getTideEffectLabel(vesselIndex = 0) {
    const vessel = this.vessels[vesselIndex];
    if (!vessel) return 'STEADY';
    if (vessel.netFlowRate > 0.008) return 'FILLING ▲';
    if (vessel.netFlowRate < -0.008) return 'DRAINING ▼';
    return 'HOLDING ◆';
  }

  getTutorialState() {
    if (!this.level.showTutorial || this.status !== 'playing') {
      return null;
    }
    const [vLeft, vRight] = this.vessels;
    const bothAligned = Boolean(vLeft?.inZone && vRight?.inZone);

    if (bothAligned) {
      return {
        step: 3,
        badge: 'TUTORIAL · 3 / 3',
        text: 'Both vessels are inside the golden bands! Press SPACE or click the Brass Gate now.',
      };
    }
    if (!this.malletAdjusted) {
      return {
        step: 1,
        badge: 'TUTORIAL · 1 / 3',
        text: 'Tune siphon speed: press A / D for the Left mallet and ← / → for the Right mallet (or click any bar).',
      };
    }
    return {
      step: 2,
      badge: 'TUTORIAL · 2 / 3',
      text: 'Align both vessels inside their golden target zones. Lower notes (C4) drain slowly; higher notes (A4/C5) fill faster.',
    };
  }
}
