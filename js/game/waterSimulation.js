import { MARIMBA_BARS } from '../config/constants.js';

export const VESSEL_GEOMETRY = Object.freeze({
  centersX: [430, 850],
  topY: 222,
  width: 146,
  height: 214,
  nozzleY: 168,
  drainBasinY: 472,
});

/**
 * Simulates two animated clepsydra water vessels, overhead siphon drips,
 * natural bottom-orifice outflow, surface ripples, slosh waves, and rising bubbles.
 */
export class WaterSimulation {
  constructor({ onOverflow, onDrip }) {
    this.onOverflow = onOverflow;
    this.onDrip = onDrip;
    this.vessels = [];
    this.droplets = [];
    this.drainDroplets = [];
    this.ripples = [];
    this.bubbles = [];
  }

  configure(level, cycleIndex = 0) {
    const cycle = level.cycles?.[cycleIndex] || {
      targets: level.targetLevels.slice(0, 2),
      initial: [0.16, 0.16],
    };
    const systems = level.systems || [
      { id: 'left', name: 'Left Siphon', inflowMultiplier: 1.0, outflowRate: 0.036 },
      { id: 'right', name: 'Right Siphon', inflowMultiplier: 1.0, outflowRate: 0.036 },
    ];

    this.droplets = [];
    this.drainDroplets = [];
    this.ripples = [];
    this.bubbles = [];

    this.vessels = [0, 1].map((idx) => {
      const sys = systems[idx] || systems[0];
      const target = cycle.targets[idx] ?? 0.65;
      const initial = cycle.initial?.[idx] ?? 0.16;
      return {
        index: idx,
        id: sys.id,
        label: sys.name,
        cx: VESSEL_GEOMETRY.centersX[idx],
        level: initial,
        displayLevel: initial,
        target,
        tolerance: level.tolerance,
        inflowMultiplier: sys.inflowMultiplier * (level.baseDripMultiplier || 1),
        outflowRate: sys.outflowRate,
        netFlowRate: 0,
        dripAccumulator: idx * 0.12,
        drainAccumulator: idx * 0.25,
        wavePhase: idx * 1.7,
        waveAmp: 2.2,
        inZone: Math.abs(initial - target) <= level.tolerance,
        flashTimer: 0,
        flashType: null,
      };
    });

    // Seed ambient micro-bubbles inside each vessel
    for (const v of this.vessels) {
      for (let b = 0; b < 8; b += 1) {
        this.bubbles.push(this._createBubble(v));
      }
    }
  }

  _createBubble(vessel) {
    return {
      vesselIndex: vessel.index,
      xOffset: (Math.random() - 0.5) * (VESSEL_GEOMETRY.width - 28),
      yNorm: Math.random() * Math.max(0.05, vessel.level),
      radius: 1.5 + Math.random() * 2.6,
      speed: 0.16 + Math.random() * 0.24,
      wobble: Math.random() * Math.PI * 2,
    };
  }

  update(dt, malletIndices, isFlowing = true, tideContext = null) {
    if (!isFlowing) return;

    const isFlood = Boolean(tideContext?.enabled && tideContext.state === 'FLOOD');
    const floodSurge = tideContext?.floodSurgeRate ?? 0.075;

    for (let i = 0; i < this.vessels.length; i += 1) {
      const vessel = this.vessels[i];
      const bar = MARIMBA_BARS[malletIndices[i]] || MARIMBA_BARS[2];
      const inflow = bar.flowRate * vessel.inflowMultiplier;
      const outflow = vessel.outflowRate;

      if (isFlood) {
        // Reversed current: lower flood surge pushes water up while high mallet pitch pulls/drains
        vessel.netFlowRate = floodSurge + outflow * 0.5 - inflow;
      } else {
        vessel.netFlowRate = inflow - outflow;
      }

      // Apply continuous net flow
      vessel.level = Math.max(0.03, vessel.level + vessel.netFlowRate * dt);
      vessel.displayLevel += (vessel.level - vessel.displayLevel) * Math.min(1, dt * 14);
      vessel.inZone = Math.abs(vessel.level - vessel.target) <= vessel.tolerance;

      // Surface wave & slosh damping
      const flowEnergy = bar.dripRate * vessel.inflowMultiplier;
      vessel.wavePhase += dt * (2.4 + flowEnergy * 1.4);
      vessel.waveAmp += (2.0 + flowEnergy * 1.15 - vessel.waveAmp) * Math.min(1, dt * 4);
      vessel.flashTimer = Math.max(0, vessel.flashTimer - dt);

      // Spawn overhead siphon droplets proportional to mallet pitch rate
      const dripInterval = Math.max(0.08, 0.34 / Math.max(0.25, flowEnergy));
      vessel.dripAccumulator += dt;
      while (vessel.dripAccumulator >= dripInterval) {
        vessel.dripAccumulator -= dripInterval;
        this._spawnSiphonDroplet(vessel, bar);
      }

      // Spawn bottom clepsydra outlet drips when vessel holds water
      const drainInterval = Math.max(0.28, 0.72 / Math.max(0.5, outflow * 20));
      vessel.drainAccumulator += dt;
      if (vessel.level > 0.04 && vessel.drainAccumulator >= drainInterval) {
        vessel.drainAccumulator = 0;
        this.drainDroplets.push({
          x: vessel.cx + (Math.random() - 0.5) * 3,
          y: VESSEL_GEOMETRY.topY + VESSEL_GEOMETRY.height + 16,
          vy: 70,
        });
      }

      if (vessel.level >= 0.99) {
        vessel.level = 0.99;
        this.onOverflow?.(vessel);
        return;
      }
    }

    // Interconnected channel cross-current when tide reversal is active
    if (tideContext?.enabled && this.vessels.length === 2) {
      const crossRate = (isFlood ? -0.014 : 0.014) * dt;
      this.vessels[0].level = Math.max(0.03, Math.min(0.99, this.vessels[0].level - crossRate));
      this.vessels[1].level = Math.max(0.03, Math.min(0.99, this.vessels[1].level + crossRate));
      this.vessels[0].inZone =
        Math.abs(this.vessels[0].level - this.vessels[0].target) <= this.vessels[0].tolerance;
      this.vessels[1].inZone =
        Math.abs(this.vessels[1].level - this.vessels[1].target) <= this.vessels[1].tolerance;
    }

    // Update falling siphon droplets
    for (let i = this.droplets.length - 1; i >= 0; i -= 1) {
      const drop = this.droplets[i];
      const vessel = this.vessels[drop.vesselIndex];
      drop.vy += 940 * dt;
      drop.y += drop.vy * dt;

      const surfaceY =
        VESSEL_GEOMETRY.topY + VESSEL_GEOMETRY.height * (1 - vessel.displayLevel);

      if (drop.y >= surfaceY) {
        vessel.waveAmp = Math.min(6.5, vessel.waveAmp + 0.55);
        this.ripples.push({
          x: drop.x,
          y: surfaceY,
          radius: 4,
          alpha: 0.85,
        });
        this.onDrip?.(vessel.index, drop.pitchFactor);
        this.droplets.splice(i, 1);
      }
    }

    // Update bottom outlet drain droplets
    for (let i = this.drainDroplets.length - 1; i >= 0; i -= 1) {
      const d = this.drainDroplets[i];
      d.vy += 620 * dt;
      d.y += d.vy * dt;
      if (d.y >= VESSEL_GEOMETRY.drainBasinY) {
        this.drainDroplets.splice(i, 1);
      }
    }

    // Update meniscus splash ripples
    for (let i = this.ripples.length - 1; i >= 0; i -= 1) {
      const r = this.ripples[i];
      r.radius += dt * 44;
      r.alpha -= dt * 2.1;
      if (r.alpha <= 0) {
        this.ripples.splice(i, 1);
      }
    }

    // Update internal rising bubbles
    for (const b of this.bubbles) {
      const v = this.vessels[b.vesselIndex];
      b.yNorm += b.speed * dt;
      b.wobble += dt * 4;
      if (b.yNorm >= v.displayLevel - 0.02) {
        b.yNorm = 0.02;
        b.xOffset = (Math.random() - 0.5) * (VESSEL_GEOMETRY.width - 28);
      }
    }
  }

  _spawnSiphonDroplet(vessel, bar) {
    if (this.droplets.length >= 48) return;
    this.droplets.push({
      vesselIndex: vessel.index,
      x: vessel.cx + (Math.random() - 0.5) * 6,
      y: VESSEL_GEOMETRY.nozzleY + 8,
      vy: 115 + bar.dripRate * 35,
      pitchFactor: bar.dripRate,
      radius: 4 + bar.dripRate * 0.7,
    });
  }

  triggerFlash(vesselIndex, type) {
    const vessel = this.vessels[vesselIndex];
    if (!vessel) return;
    vessel.flashTimer = 0.7;
    vessel.flashType = type;
  }
}
