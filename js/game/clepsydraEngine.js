import { LEVELS, MARIMBA_BARS } from '../config/constants.js';

/**
 * Core Marimba Clepsydra simulation foundation (Phase 1).
 * Handles mallet pitch selection, brass gate actuation, water droplets,
 * vessel fill physics, and harmonic equilibrium evaluation.
 */
export class ClepsydraEngine {
  constructor({ audio, onEvent }) {
    this.audio = audio;
    this.onEvent = onEvent;
    this.level = LEVELS[0];
    this.reset(1);
  }

  reset(levelId = this.level.id) {
    this.level = LEVELS.find((l) => l.id === levelId) || LEVELS[0];
    this.selectedBarIndex = 2; // Start at E4 (Steady)
    this.malletPos = 2;
    this.malletStrikeTimer = 0;
    this.barGlows = new Array(MARIMBA_BARS.length).fill(0);
    this.barGlows[this.selectedBarIndex] = 0.85;

    this.gateOpen = false;
    this.gateAnim = 0; // 0 = sealed, 1 = open
    this.gearAngle = 0;
    this.timeElapsed = 0;
    this.timeRemaining = this.level.timeLimit;
    this.score = 0;
    this.status = 'playing'; // playing | complete | gameover
    this.outcomeReason = '';

    this.dripAccumulator = 0;
    this.droplets = [];
    this.ripples = [];

    // Phase 1 foundational vessel setup (single primary vessel or preview multi-vessel)
    this.activeVesselIndex = 0;
    this.vessels = this.level.targetLevels.map((target, index) => ({
      index,
      level: 0.08,
      target,
      tolerance: this.level.tolerance,
      locked: false,
      wavePhase: index * 1.4,
    }));
  }

  setBar(index) {
    if (this.status !== 'playing') return;
    const clamped = Math.max(0, Math.min(MARIMBA_BARS.length - 1, index));
    this.selectedBarIndex = clamped;
    this.malletStrikeTimer = 0.22;
    this.barGlows[clamped] = 1.0;

    const bar = MARIMBA_BARS[clamped];
    this.audio?.playMarimbaNote(bar.freq);
  }

  stepPitch(delta) {
    this.setBar(this.selectedBarIndex + delta);
  }

  toggleGate() {
    if (this.status !== 'playing') return;
    this.gateOpen = !this.gateOpen;
    this.audio?.playGateToggle(this.gateOpen);

    // If sealing the gate while active vessel is inside target tolerance, lock it!
    if (!this.gateOpen) {
      this._evaluateActiveVesselLock();
    }
  }

  _evaluateActiveVesselLock() {
    const vessel = this.vessels[this.activeVesselIndex];
    if (!vessel || vessel.locked) return;

    const diff = Math.abs(vessel.level - vessel.target);
    if (diff <= vessel.tolerance) {
      vessel.locked = true;
      const accuracyBonus = Math.round((1 - diff / vessel.tolerance) * 450);
      const timeBonus = Math.round(this.timeRemaining * 6);
      this.score += 550 + accuracyBonus + timeBonus;
      this.audio?.playMarimbaNote(MARIMBA_BARS[5].freq);

      // Advance to next vessel if more exist, or finish chamber
      const nextIndex = this.vessels.findIndex((v) => !v.locked);
      if (nextIndex === -1) {
        this.status = 'complete';
        const stars = this._calculateStars();
        this.onEvent?.('complete', {
          levelId: this.level.id,
          score: this.score,
          stars,
          timeRemaining: this.timeRemaining,
        });
      } else {
        this.activeVesselIndex = nextIndex;
      }
    }
  }

  _calculateStars() {
    if (this.score >= this.level.targetScore * 1.25) return 3;
    if (this.score >= this.level.targetScore * 0.9) return 2;
    return 1;
  }

  update(dt) {
    if (this.status !== 'playing') return;

    this.timeElapsed += dt;
    this.timeRemaining = Math.max(0, this.timeRemaining - dt);

    // Smooth mallet glide and strike decay
    this.malletPos += (this.selectedBarIndex - this.malletPos) * Math.min(1, dt * 14);
    this.malletStrikeTimer = Math.max(0, this.malletStrikeTimer - dt);
    for (let i = 0; i < this.barGlows.length; i += 1) {
      this.barGlows[i] = Math.max(0, this.barGlows[i] - dt * 1.8);
    }
    this.barGlows[this.selectedBarIndex] = Math.max(this.barGlows[this.selectedBarIndex], 0.35);

    // Gate animation
    const targetGate = this.gateOpen ? 1 : 0;
    this.gateAnim += (targetGate - this.gateAnim) * Math.min(1, dt * 12);

    const activeBar = MARIMBA_BARS[this.selectedBarIndex];
    const dripSpeed = activeBar.dripRate * this.level.baseDripMultiplier;

    // Gears rotate faster with pitch & gate opening
    this.gearAngle += dt * (0.28 + dripSpeed * (this.gateOpen ? 0.55 : 0.14));

    // Vessel waves
    for (const v of this.vessels) {
      v.wavePhase += dt * (2.2 + (this.gateOpen && v.index === this.activeVesselIndex ? 2.4 : 0));
    }

    // Water dripping when gate is open
    const activeVessel = this.vessels[this.activeVesselIndex];
    if (this.gateOpen && activeVessel && !activeVessel.locked) {
      const interval = 0.38 / dripSpeed;
      this.dripAccumulator += dt;
      while (this.dripAccumulator >= interval) {
        this.dripAccumulator -= interval;
        this._spawnDroplet(activeVessel);
      }
    }

    // Update falling droplets
    for (let i = this.droplets.length - 1; i >= 0; i -= 1) {
      const drop = this.droplets[i];
      drop.vy += 880 * dt;
      drop.y += drop.vy * dt;

      const surfaceY = drop.surfaceY;
      if (drop.y >= surfaceY) {
        activeVessel.level = Math.min(1.0, activeVessel.level + drop.volume);
        this.ripples.push({
          x: drop.x,
          y: surfaceY,
          radius: 4,
          alpha: 0.9,
        });
        this.droplets.splice(i, 1);

        // Overflow check
        if (activeVessel.level >= 0.99) {
          this.status = 'gameover';
          this.outcomeReason = 'Clepsydra vessel overflowed its bronze rim!';
          this.onEvent?.('gameover', {
            levelId: this.level.id,
            score: this.score,
            reason: this.outcomeReason,
          });
          return;
        }
      }
    }

    // Update surface ripples
    for (let i = this.ripples.length - 1; i >= 0; i -= 1) {
      const r = this.ripples[i];
      r.radius += dt * 42;
      r.alpha -= dt * 1.9;
      if (r.alpha <= 0) {
        this.ripples.splice(i, 1);
      }
    }

    // Sandglass timeout check
    if (this.timeRemaining <= 0) {
      this.status = 'gameover';
      this.outcomeReason = 'The amphitheater sandglass ran dry before equilibrium.';
      this.onEvent?.('gameover', {
        levelId: this.level.id,
        score: this.score,
        reason: this.outcomeReason,
      });
    }
  }

  _spawnDroplet(vessel) {
    const vesselCount = this.vessels.length;
    const spacing = 190;
    const startX = 640 - ((vesselCount - 1) * spacing) / 2;
    const targetX = startX + vessel.index * spacing;

    const vesselTopY = 268;
    const vesselHeight = 200;
    const surfaceY = vesselTopY + vesselHeight * (1 - vessel.level);

    this.droplets.push({
      x: targetX + (Math.random() - 0.5) * 6,
      y: 222,
      vy: 110,
      surfaceY,
      volume: 0.024,
    });
  }

  getActiveBar() {
    return MARIMBA_BARS[this.selectedBarIndex];
  }
}
