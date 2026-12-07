import { MARIMBA_BARS } from '../config/constants.js';
import { VESSEL_GEOMETRY } from '../game/waterSimulation.js';

/**
 * Renders the ancient mechanical amphitheater, gears, dual siphons,
 * two animated clepsydra vessels, brass matching gate, and dual marimba banks.
 */
export class AmphitheaterRenderer {
  constructor(settings) {
    this.settings = { ...settings };
  }

  updateSettings(settings) {
    this.settings = { ...settings };
  }

  render(ctx, engine) {
    const W = 1280;
    const H = 720;

    this._drawStageBackdrop(ctx, W, H, engine);
    this._drawInterlockingGears(ctx, engine);
    this._drawDualSiphonsAndGate(ctx, engine);
    this._drawVessels(ctx, engine);
    this._drawDropletsAndRipples(ctx, engine);
    this._drawDualMarimbas(ctx, engine);
    if (engine.dampenersEnabled) {
      this._drawAcousticDampeners(ctx, engine);
    }
    this._drawFeedbackBanner(ctx, engine);
  }

  _drawStageBackdrop(ctx, W, H, engine) {
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#0a1222');
    bgGrad.addColorStop(0.55, '#0f1c32');
    bgGrad.addColorStop(1, '#18100a');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    const torchGlow = ctx.createRadialGradient(640, 120, 20, 640, 240, 560);
    torchGlow.addColorStop(0, 'rgba(247, 216, 129, 0.16)');
    torchGlow.addColorStop(0.55, 'rgba(223, 179, 84, 0.06)');
    torchGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = torchGlow;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.strokeStyle = 'rgba(223, 179, 84, 0.14)';
    ctx.fillStyle = 'rgba(13, 22, 40, 0.65)';
    ctx.lineWidth = 2;

    for (const px of [90, 230, 1050, 1190]) {
      ctx.fillRect(px - 20, 66, 40, 444);
      ctx.strokeRect(px - 20, 66, 40, 444);
      ctx.fillStyle = 'rgba(146, 96, 41, 0.25)';
      ctx.fillRect(px - 28, 58, 56, 14);
      ctx.fillStyle = 'rgba(13, 22, 40, 0.65)';
    }

    ctx.beginPath();
    ctx.arc(640, 340, 355, Math.PI, 0);
    ctx.strokeStyle = 'rgba(223, 179, 84, 0.2)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Stone dais floor
    const floorGrad = ctx.createLinearGradient(0, 488, 0, H);
    floorGrad.addColorStop(0, '#23140c');
    floorGrad.addColorStop(1, '#110905');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, 488, W, H - 488);

    ctx.strokeStyle = 'rgba(223, 179, 84, 0.35)';
    ctx.beginPath();
    ctx.moveTo(0, 488);
    ctx.lineTo(W, 488);
    ctx.stroke();

    if (engine.level.id === 5) {
      // Grand Amphitheater golden crown arch & dramatic lighting
      ctx.save();
      const grandGlow = ctx.createRadialGradient(640, 280, 40, 640, 280, 420);
      grandGlow.addColorStop(0, 'rgba(247, 216, 129, 0.14)');
      grandGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grandGlow;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    ctx.fillStyle = 'rgba(247, 216, 129, 0.48)';
    ctx.font = '700 13px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      `CHAMBER ${engine.level.roman} · ${engine.level.name.toUpperCase()} · ${engine.getCycleLabel().toUpperCase()}`,
      640,
      36
    );
    // Glowing Tide Reversal Dial & Interconnected Water Channel (Level 3+)
    if (engine.tideEnabled) {
      this._drawTideDialAndChannel(ctx, engine);
    }

    ctx.restore();
  }

  _drawTideDialAndChannel(ctx, engine) {
    const isFlood = engine.tideState === 'FLOOD';
    const tideColor = isFlood ? '#f97316' : '#5ce1ff';
    const gx = 640;
    const dialY = 186;

    // Interconnected lower tidal channel between pedestals
    const chY = 456;
    ctx.save();
    ctx.fillStyle = 'rgba(10, 22, 42, 0.9)';
    ctx.strokeStyle = isFlood ? 'rgba(249, 115, 22, 0.55)' : 'rgba(92, 225, 255, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(VESSEL_GEOMETRY.centersX[0] + 62, chY, 296, 18, 9);
    ctx.fill();
    ctx.stroke();

    // Animated directional current chevrons
    const dir = isFlood ? -1 : 1;
    const phase = ((engine.timeElapsed * 70) % 36) * dir;
    ctx.fillStyle = tideColor;
    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    for (let x = VESSEL_GEOMETRY.centersX[0] + 90; x <= VESSEL_GEOMETRY.centersX[1] - 90; x += 36) {
      const cx = x + phase;
      if (cx > VESSEL_GEOMETRY.centersX[0] + 74 && cx < VESSEL_GEOMETRY.centersX[1] - 74) {
        ctx.fillText(isFlood ? '◀' : '▶', cx, chY + 13);
      }
    }

    // Glowing Tide Dial above central gate
    ctx.fillStyle = '#18100a';
    ctx.strokeStyle = tideColor;
    ctx.lineWidth = 2.5;
    ctx.shadowColor = tideColor;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(gx, dialY, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Tide countdown arc
    ctx.strokeStyle = '#f7d881';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(
      gx,
      dialY,
      27,
      -Math.PI / 2,
      -Math.PI / 2 + Math.PI * 2 * Math.max(0, engine.tideProgress)
    );
    ctx.stroke();

    ctx.fillStyle = tideColor;
    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.fillText(engine.tideState, gx, dialY - 2);
    ctx.fillStyle = '#f6eedc';
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.fillText(`${Math.ceil(engine.tideTimer)}s`, gx, dialY + 13);

    ctx.fillStyle = tideColor;
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.fillText(isFlood ? '◀ FLOOD CURRENT ◀' : '▶ EBB CURRENT ▶', gx, dialY + 48);
    ctx.restore();
  }

  _drawInterlockingGears(ctx, engine) {
    const angle = this.settings.reducedMotion ? 0 : engine.gearAngle;
    if (engine.tideEnabled) {
      // Larger Level 3 brass machinery
      this._drawGear(ctx, 130, 170, 92, 18, angle * 0.7, 'rgba(223, 179, 84, 0.24)');
      this._drawGear(ctx, 1150, 170, 92, 18, -angle * 0.7, 'rgba(223, 179, 84, 0.24)');
    }
    this._drawGear(ctx, 175, 250, 64, 12, angle, 'rgba(184, 126, 60, 0.32)');
    this._drawGear(ctx, 266, 305, 42, 10, -angle * 1.4, 'rgba(223, 179, 84, 0.25)');
    this._drawGear(ctx, 1105, 250, 64, 12, -angle, 'rgba(184, 126, 60, 0.32)');
    this._drawGear(ctx, 1014, 305, 42, 10, angle * 1.4, 'rgba(223, 179, 84, 0.25)');
  }

  _drawGear(ctx, cx, cy, radius, teeth, angle, strokeColor) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.strokeStyle = strokeColor;
    ctx.fillStyle = 'rgba(26, 18, 11, 0.55)';
    ctx.lineWidth = 3;

    ctx.beginPath();
    const outerR = radius + 9;
    const innerR = radius - 3;
    for (let i = 0; i < teeth; i += 1) {
      const a0 = (i / teeth) * Math.PI * 2;
      const a1 = ((i + 0.35) / teeth) * Math.PI * 2;
      const a2 = ((i + 0.55) / teeth) * Math.PI * 2;
      const a3 = ((i + 0.9) / teeth) * Math.PI * 2;
      if (i === 0) ctx.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
      else ctx.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
      ctx.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
      ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
      ctx.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.62, 0, Math.PI * 2);
    ctx.stroke();

    for (let s = 0; s < 4; s += 1) {
      const sa = (s / 4) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(sa) * radius * 0.62, Math.sin(sa) * radius * 0.62);
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fillStyle = strokeColor;
    ctx.fill();
    // Glowing Tide Reversal Dial & Interconnected Water Channel (Level 3+)
    if (engine.tideEnabled) {
      this._drawTideDialAndChannel(ctx, engine);
    }

    ctx.restore();
  }

  _drawTideDialAndChannel(ctx, engine) {
    const isFlood = engine.tideState === 'FLOOD';
    const tideColor = isFlood ? '#f97316' : '#5ce1ff';
    const gx = 640;
    const dialY = 186;

    // Interconnected lower tidal channel between pedestals
    const chY = 456;
    ctx.save();
    ctx.fillStyle = 'rgba(10, 22, 42, 0.9)';
    ctx.strokeStyle = isFlood ? 'rgba(249, 115, 22, 0.55)' : 'rgba(92, 225, 255, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(VESSEL_GEOMETRY.centersX[0] + 62, chY, 296, 18, 9);
    ctx.fill();
    ctx.stroke();

    // Animated directional current chevrons
    const dir = isFlood ? -1 : 1;
    const phase = ((engine.timeElapsed * 70) % 36) * dir;
    ctx.fillStyle = tideColor;
    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    for (let x = VESSEL_GEOMETRY.centersX[0] + 90; x <= VESSEL_GEOMETRY.centersX[1] - 90; x += 36) {
      const cx = x + phase;
      if (cx > VESSEL_GEOMETRY.centersX[0] + 74 && cx < VESSEL_GEOMETRY.centersX[1] - 74) {
        ctx.fillText(isFlood ? '◀' : '▶', cx, chY + 13);
      }
    }

    // Glowing Tide Dial above central gate
    ctx.fillStyle = '#18100a';
    ctx.strokeStyle = tideColor;
    ctx.lineWidth = 2.5;
    ctx.shadowColor = tideColor;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(gx, dialY, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Tide countdown arc
    ctx.strokeStyle = '#f7d881';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(
      gx,
      dialY,
      27,
      -Math.PI / 2,
      -Math.PI / 2 + Math.PI * 2 * Math.max(0, engine.tideProgress)
    );
    ctx.stroke();

    ctx.fillStyle = tideColor;
    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.fillText(engine.tideState, gx, dialY - 2);
    ctx.fillStyle = '#f6eedc';
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.fillText(`${Math.ceil(engine.tideTimer)}s`, gx, dialY + 13);

    ctx.fillStyle = tideColor;
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.fillText(isFlood ? '◀ FLOOD CURRENT ◀' : '▶ EBB CURRENT ▶', gx, dialY + 48);
    ctx.restore();
  }

  _drawDualSiphonsAndGate(ctx, engine) {
    ctx.save();
    // Overhead bronze aqueduct beam
    const pipeGrad = ctx.createLinearGradient(0, 74, 0, 114);
    pipeGrad.addColorStop(0, '#b87e3c');
    pipeGrad.addColorStop(0.5, '#f1ca6c');
    pipeGrad.addColorStop(1, '#5c3a1a');

    ctx.fillStyle = pipeGrad;
    ctx.fillRect(310, 82, 660, 24);
    ctx.strokeStyle = 'rgba(255, 232, 168, 0.45)';
    ctx.strokeRect(310, 82, 660, 24);

    // Two siphon elbows and nozzles feeding Vessels 0 & 1
    engine.vessels.forEach((vessel, idx) => {
      const bar = engine.getActiveBar(idx);
      const sx = vessel.cx;

      // Siphon vertical brass collar & nozzle
      ctx.fillStyle = '#3b2214';
      ctx.strokeStyle = '#dfb354';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(sx - 34, 106, 68, 52, 8);
      ctx.fill();
      ctx.stroke();

      // Nozzle tip
      ctx.fillStyle = '#c48a34';
      ctx.beginPath();
      ctx.moveTo(sx - 12, 158);
      ctx.lineTo(sx + 12, 158);
      ctx.lineTo(sx + 6, VESSEL_GEOMETRY.nozzleY + 4);
      ctx.lineTo(sx - 6, VESSEL_GEOMETRY.nozzleY + 4);
      ctx.closePath();
      ctx.fill();

      // Siphon telemetry label inside collar
      ctx.textAlign = 'center';
      ctx.fillStyle = '#5ce1ff';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.fillText(`${bar.note} · ${bar.dripRate.toFixed(2)}x`, sx, 128);

      ctx.fillStyle = '#cbb999';
      ctx.font = '600 10px "JetBrains Mono", monospace';
      const net = vessel.netFlowRate;
      const netText = `${net >= 0 ? '+' : ''}${(net * 100).toFixed(1)}%/s`;
      ctx.fillText(netText, sx, 146);

      // Show independent system flow badge when systems differ (Level 2+)
      if (Math.abs(vessel.inflowMultiplier - 1) > 0.05) {
        ctx.fillStyle = vessel.inflowMultiplier > 1 ? '#f7d881' : '#5ce1ff';
        ctx.font = '700 10px "JetBrains Mono", monospace';
        ctx.fillText(`SYS ×${vessel.inflowMultiplier.toFixed(2)}`, sx, 72);
      }
    });

    // Central Matching Brass Gate Console
    const bothAligned =
      engine.vessels.length === 2 && engine.vessels[0].inZone && engine.vessels[1].inZone;
    const gx = 640;
    const gy = 308;

    // Horizontal brass bridge connecting both vessels to the central gate
    ctx.strokeStyle = bothAligned ? '#4ade80' : 'rgba(223, 179, 84, 0.4)';
    ctx.lineWidth = bothAligned ? 4 : 2.5;
    ctx.beginPath();
    ctx.moveTo(VESSEL_GEOMETRY.centersX[0] + 74, gy);
    ctx.lineTo(gx - 68, gy);
    ctx.moveTo(gx + 68, gy);
    ctx.lineTo(VESSEL_GEOMETRY.centersX[1] - 74, gy);
    ctx.stroke();

    // Central Gate Housing
    const canActivateNow = bothAligned && engine.gateWindowOpen && engine.gateCooldownTimer <= 0;
    ctx.fillStyle = '#24140b';
    ctx.strokeStyle =
      engine.gateCooldownTimer > 0 || !engine.gateWindowOpen
        ? '#f87171'
        : bothAligned
          ? '#4ade80'
          : '#dfb354';
    ctx.lineWidth = canActivateNow ? 3.5 : 2.5;
    ctx.beginPath();
    ctx.roundRect(gx - 68, gy - 46, 136, 92, 14);
    ctx.fill();
    ctx.stroke();

    // Escapement Timing Arc for Level 2+
    if (engine.level.gateEscapement) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(gx, gy + 58, 16, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = engine.gateWindowOpen ? '#4ade80' : '#f87171';
      ctx.beginPath();
      ctx.arc(
        gx,
        gy + 58,
        16,
        -Math.PI / 2,
        -Math.PI / 2 + Math.PI * 2 * Math.max(0, engine.gateWindowProgress)
      );
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = engine.gateWindowOpen ? '#86efac' : '#fca5a5';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.fillText(engine.gateWindowOpen ? 'WINDOW OPEN' : 'SLUICE LOCKED', gx, gy + 88);
      ctx.restore();
    }

    // Gate shutters parting animation
    const aperture = engine.gateAnim * 24;
    ctx.fillStyle = engine.gateOpen ? '#5ce1ff' : '#926029';
    ctx.fillRect(gx - 32 - aperture * 0.5, gy - 12, 30, 14);
    ctx.fillRect(gx + 2 + aperture * 0.5, gy - 12, 30, 14);

    ctx.textAlign = 'center';
    ctx.fillStyle = canActivateNow ? '#4ade80' : !engine.gateWindowOpen ? '#fca5a5' : '#f7d881';
    ctx.font = '700 12px "Cinzel", serif';
    ctx.fillText(
      engine.gateOpen
        ? 'GATE OPEN'
        : !engine.gateWindowOpen
          ? 'WAIT CYCLE'
          : bothAligned
            ? 'MATCH READY!'
            : 'BRASS GATE',
      gx,
      gy - 22
    );

    ctx.fillStyle = '#f6eedc';
    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.fillText(
      engine.gateCooldownTimer > 0 ? 'RESETTING...' : '[SPACE] ACTIVATE',
      gx,
      gy + 26
    );

    // Expanding resonance pulse waves on gate match / jam
    for (const wave of engine.gatePulseWaves || []) {
      ctx.save();
      ctx.strokeStyle = wave.color;
      ctx.globalAlpha = Math.max(0, wave.alpha);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(gx, gy, wave.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Glowing Tide Reversal Dial & Interconnected Water Channel (Level 3+)
    if (engine.tideEnabled) {
      this._drawTideDialAndChannel(ctx, engine);
    }

    ctx.restore();
  }

  _drawTideDialAndChannel(ctx, engine) {
    const isFlood = engine.tideState === 'FLOOD';
    const tideColor = isFlood ? '#f97316' : '#5ce1ff';
    const gx = 640;
    const dialY = 186;

    // Interconnected lower tidal channel between pedestals
    const chY = 456;
    ctx.save();
    ctx.fillStyle = 'rgba(10, 22, 42, 0.9)';
    ctx.strokeStyle = isFlood ? 'rgba(249, 115, 22, 0.55)' : 'rgba(92, 225, 255, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(VESSEL_GEOMETRY.centersX[0] + 62, chY, 296, 18, 9);
    ctx.fill();
    ctx.stroke();

    // Animated directional current chevrons
    const dir = isFlood ? -1 : 1;
    const phase = ((engine.timeElapsed * 70) % 36) * dir;
    ctx.fillStyle = tideColor;
    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    for (let x = VESSEL_GEOMETRY.centersX[0] + 90; x <= VESSEL_GEOMETRY.centersX[1] - 90; x += 36) {
      const cx = x + phase;
      if (cx > VESSEL_GEOMETRY.centersX[0] + 74 && cx < VESSEL_GEOMETRY.centersX[1] - 74) {
        ctx.fillText(isFlood ? '◀' : '▶', cx, chY + 13);
      }
    }

    // Glowing Tide Dial above central gate
    ctx.fillStyle = '#18100a';
    ctx.strokeStyle = tideColor;
    ctx.lineWidth = 2.5;
    ctx.shadowColor = tideColor;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(gx, dialY, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Tide countdown arc
    ctx.strokeStyle = '#f7d881';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(
      gx,
      dialY,
      27,
      -Math.PI / 2,
      -Math.PI / 2 + Math.PI * 2 * Math.max(0, engine.tideProgress)
    );
    ctx.stroke();

    ctx.fillStyle = tideColor;
    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.fillText(engine.tideState, gx, dialY - 2);
    ctx.fillStyle = '#f6eedc';
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.fillText(`${Math.ceil(engine.tideTimer)}s`, gx, dialY + 13);

    ctx.fillStyle = tideColor;
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.fillText(isFlood ? '◀ FLOOD CURRENT ◀' : '▶ EBB CURRENT ▶', gx, dialY + 48);
    ctx.restore();
  }

  _drawVessels(ctx, engine) {
    const { topY, width: vesselW, height: vesselH } = VESSEL_GEOMETRY;

    engine.vessels.forEach((vessel) => {
      const cx = vessel.cx;
      const leftX = cx - vesselW / 2;
      const inZone = vessel.inZone;

      ctx.save();

      // Catch basin underneath bottom clepsydra drain
      ctx.fillStyle = '#180f09';
      ctx.strokeStyle = 'rgba(223, 179, 84, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(cx - 34, VESSEL_GEOMETRY.drainBasinY, 68, 12, 4);
      ctx.fill();
      ctx.stroke();

      // Pedestal & drain spout
      ctx.fillStyle = '#3d2212';
      ctx.strokeStyle = inZone ? '#4ade80' : 'rgba(223, 179, 84, 0.55)';
      ctx.lineWidth = inZone ? 2.5 : 1.8;
      ctx.beginPath();
      ctx.roundRect(leftX - 10, topY + vesselH, vesselW + 20, 16, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#926029';
      ctx.fillRect(cx - 5, topY + vesselH + 16, 10, 8);

      // Glass interior
      ctx.fillStyle = 'rgba(7, 15, 29, 0.85)';
      ctx.beginPath();
      ctx.roundRect(leftX, topY, vesselW, vesselH, 12);
      ctx.fill();

      // Target tolerance zone band
      const tolHeight = vessel.tolerance * 2 * vesselH;
      const targetY = topY + vesselH * (1 - vessel.target);
      ctx.fillStyle = inZone ? 'rgba(74, 222, 128, 0.24)' : 'rgba(247, 216, 129, 0.14)';
      ctx.fillRect(leftX + 3, targetY - tolHeight / 2, vesselW - 6, tolHeight);

      // Clip liquid & bubbles inside vessel
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(leftX + 3, topY + 3, vesselW - 6, vesselH - 6, 10);
      ctx.clip();

      const liquidTopY = topY + vesselH * (1 - vessel.displayLevel);
      const liqGrad = ctx.createLinearGradient(0, liquidTopY, 0, topY + vesselH);
      liqGrad.addColorStop(0, inZone ? '#7ef3d0' : '#5ce1ff');
      liqGrad.addColorStop(0.45, inZone ? '#1ea896' : '#1c8ab8');
      liqGrad.addColorStop(1, '#093954');

      ctx.fillStyle = liqGrad;
      ctx.beginPath();
      ctx.moveTo(leftX, topY + vesselH);
      for (let x = 0; x <= vesselW; x += 8) {
        const wave = Math.sin(vessel.wavePhase + x * 0.075) * vessel.waveAmp;
        ctx.lineTo(leftX + x, liquidTopY + wave);
      }
      ctx.lineTo(leftX + vesselW, topY + vesselH);
      ctx.closePath();
      ctx.fill();

      // Secondary caustic shimmer wave
      ctx.fillStyle = 'rgba(194, 244, 255, 0.14)';
      ctx.beginPath();
      ctx.moveTo(leftX, topY + vesselH);
      for (let x = 0; x <= vesselW; x += 8) {
        const wave = Math.cos(vessel.wavePhase * 0.8 + x * 0.09) * (vessel.waveAmp * 0.8);
        ctx.lineTo(leftX + x, liquidTopY + 12 + wave);
      }
      ctx.lineTo(leftX + vesselW, topY + vesselH);
      ctx.closePath();
      ctx.fill();

      // Rising micro-bubbles
      for (const b of engine.bubbles) {
        if (b.vesselIndex !== vessel.index) continue;
        const bx = cx + b.xOffset + Math.sin(b.wobble) * 3;
        const by = topY + vesselH * (1 - b.yNorm);
        if (by > liquidTopY + 6) {
          ctx.fillStyle = 'rgba(220, 251, 255, 0.42)';
          ctx.beginPath();
          ctx.arc(bx, by, b.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Meniscus highlight
      ctx.strokeStyle = 'rgba(232, 252, 255, 0.9)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      for (let x = 0; x <= vesselW; x += 8) {
        const wave = Math.sin(vessel.wavePhase + x * 0.075) * vessel.waveAmp;
        if (x === 0) ctx.moveTo(leftX + x, liquidTopY + wave);
        else ctx.lineTo(leftX + x, liquidTopY + wave);
      }
      ctx.stroke();
      ctx.restore();

      // Flash feedback border on match or mismatch
      let borderColor = inZone ? '#4ade80' : 'rgba(223, 179, 84, 0.55)';
      if (vessel.flashTimer > 0) {
        borderColor = vessel.flashType === 'error' ? '#f87171' : '#4ade80';
      }

      ctx.strokeStyle = borderColor;
      ctx.lineWidth = inZone || vessel.flashTimer > 0 ? 3.2 : 2;
      ctx.beginPath();
      ctx.roundRect(leftX, topY, vesselW, vesselH, 12);
      ctx.stroke();

      // Golden target level line + side pointer triangle
      ctx.strokeStyle = '#f7d881';
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 4]);
      ctx.beginPath();
      ctx.moveTo(leftX - 10, targetY);
      ctx.lineTo(leftX + vesselW + 10, targetY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Target pointer triangle
      ctx.fillStyle = inZone ? '#4ade80' : '#f7d881';
      ctx.beginPath();
      ctx.moveTo(leftX - 18, targetY - 5);
      ctx.lineTo(leftX - 10, targetY);
      ctx.lineTo(leftX - 18, targetY + 5);
      ctx.closePath();
      ctx.fill();

      // Alignment status tag
      const statusText = inZone
        ? 'IN BAND ✓'
        : vessel.level < vessel.target
          ? 'LOW ▲'
          : 'HIGH ▼';
      ctx.textAlign = 'center';
      ctx.fillStyle = inZone ? '#4ade80' : '#fbbf24';
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.fillText(statusText, cx, topY - 28);

      // Vessel gauge text
      ctx.fillStyle = inZone ? '#4ade80' : '#f6eedc';
      ctx.font = '700 15px "JetBrains Mono", monospace';
      ctx.fillText(`${Math.round(vessel.level * 100)}%`, cx, topY - 12);

      ctx.fillStyle = '#f7d881';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.fillText(
        `${vessel.label.toUpperCase()} · TARGET ${Math.round(vessel.target * 100)}%`,
        cx,
        topY + vesselH + 34
      );

      ctx.restore();
    });
  }

  _drawDropletsAndRipples(ctx, engine) {
    ctx.save();
    for (const drop of engine.droplets) {
      ctx.fillStyle = '#7ae7ff';
      ctx.beginPath();
      ctx.moveTo(drop.x, drop.y - drop.radius * 1.7);
      ctx.quadraticCurveTo(drop.x + drop.radius, drop.y + 2, drop.x, drop.y + drop.radius * 1.3);
      ctx.quadraticCurveTo(drop.x - drop.radius, drop.y + 2, drop.x, drop.y - drop.radius * 1.7);
      ctx.fill();
    }

    for (const d of engine.drainDroplets) {
      ctx.fillStyle = 'rgba(92, 225, 255, 0.72)';
      ctx.beginPath();
      ctx.arc(d.x, d.y, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const ripple of engine.ripples) {
      ctx.strokeStyle = `rgba(194, 244, 255, ${ripple.alpha})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(ripple.x, ripple.y, ripple.radius, ripple.radius * 0.28, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Glowing Tide Reversal Dial & Interconnected Water Channel (Level 3+)
    if (engine.tideEnabled) {
      this._drawTideDialAndChannel(ctx, engine);
    }

    ctx.restore();
  }

  _drawTideDialAndChannel(ctx, engine) {
    const isFlood = engine.tideState === 'FLOOD';
    const tideColor = isFlood ? '#f97316' : '#5ce1ff';
    const gx = 640;
    const dialY = 186;

    // Interconnected lower tidal channel between pedestals
    const chY = 456;
    ctx.save();
    ctx.fillStyle = 'rgba(10, 22, 42, 0.9)';
    ctx.strokeStyle = isFlood ? 'rgba(249, 115, 22, 0.55)' : 'rgba(92, 225, 255, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(VESSEL_GEOMETRY.centersX[0] + 62, chY, 296, 18, 9);
    ctx.fill();
    ctx.stroke();

    // Animated directional current chevrons
    const dir = isFlood ? -1 : 1;
    const phase = ((engine.timeElapsed * 70) % 36) * dir;
    ctx.fillStyle = tideColor;
    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    for (let x = VESSEL_GEOMETRY.centersX[0] + 90; x <= VESSEL_GEOMETRY.centersX[1] - 90; x += 36) {
      const cx = x + phase;
      if (cx > VESSEL_GEOMETRY.centersX[0] + 74 && cx < VESSEL_GEOMETRY.centersX[1] - 74) {
        ctx.fillText(isFlood ? '◀' : '▶', cx, chY + 13);
      }
    }

    // Glowing Tide Dial above central gate
    ctx.fillStyle = '#18100a';
    ctx.strokeStyle = tideColor;
    ctx.lineWidth = 2.5;
    ctx.shadowColor = tideColor;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(gx, dialY, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Tide countdown arc
    ctx.strokeStyle = '#f7d881';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(
      gx,
      dialY,
      27,
      -Math.PI / 2,
      -Math.PI / 2 + Math.PI * 2 * Math.max(0, engine.tideProgress)
    );
    ctx.stroke();

    ctx.fillStyle = tideColor;
    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.fillText(engine.tideState, gx, dialY - 2);
    ctx.fillStyle = '#f6eedc';
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.fillText(`${Math.ceil(engine.tideTimer)}s`, gx, dialY + 13);

    ctx.fillStyle = tideColor;
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.fillText(isFlood ? '◀ FLOOD CURRENT ◀' : '▶ EBB CURRENT ▶', gx, dialY + 48);
    ctx.restore();
  }

  _drawDualMarimbas(ctx, engine) {
    const banks = [
      { malletIndex: 0, startX: 110, width: 470, label: 'LEFT MALLET [A / D]' },
      { malletIndex: 1, startX: 700, width: 470, label: 'RIGHT MALLET [← / →]' },
    ];
    const baseY = 548;

    banks.forEach((bank) => {
      const barSlot = bank.width / MARIMBA_BARS.length;
      const selectedIdx = engine.malletIndices[bank.malletIndex];

      ctx.save();
      ctx.fillStyle = '#2a170e';
      ctx.strokeStyle = 'rgba(223, 179, 84, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bank.startX - 16, baseY - 12, bank.width + 32, 118, 12);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#dfb354';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.fillText(bank.label, bank.startX + bank.width / 2, baseY + 122);

      MARIMBA_BARS.forEach((bar, idx) => {
        const bx = bank.startX + idx * barSlot + 6;
        const bw = barSlot - 12;
        const bh = 88 - idx * 6;
        const by = baseY + (88 - bh) * 0.5;
        const isSelected = idx === selectedIdx;
        const glow = engine.barGlows[bank.malletIndex][idx] || 0;

        ctx.fillStyle = '#5c3a1a';
        ctx.fillRect(bx + bw * 0.25, by + bh - 6, bw * 0.5, 18);
        if (engine.tideEnabled) {
          ctx.fillStyle = '#b87e3c';
          ctx.fillRect(bx + bw * 0.34, by + bh + 12, bw * 0.32, 10);
        }

        const barGrad = ctx.createLinearGradient(bx, by, bx, by + bh);
        barGrad.addColorStop(0, isSelected ? '#8d4d2c' : '#623520');
        barGrad.addColorStop(1, '#2a170e');
        ctx.fillStyle = barGrad;

        if (glow > 0.05) {
          ctx.shadowColor = 'rgba(247, 216, 129, 0.75)';
          ctx.shadowBlur = 16 * glow;
        }

        ctx.beginPath();
        ctx.roundRect(bx, by, bw, bh, 7);
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.strokeStyle = isSelected ? '#f7d881' : 'rgba(223, 179, 84, 0.35)';
        ctx.lineWidth = isSelected ? 2.6 : 1.4;
        ctx.stroke();

        ctx.fillStyle = '#dfb354';
        ctx.beginPath();
        ctx.arc(bx + bw / 2, by + 9, 2.5, 0, Math.PI * 2);
        ctx.arc(bx + bw / 2, by + bh - 9, 2.5, 0, Math.PI * 2);
        ctx.fill();

        if (this.settings.showPitchGuides) {
          ctx.textAlign = 'center';
          ctx.fillStyle = isSelected ? '#fff5d6' : '#cbb999';
          ctx.font = '700 13px "Cinzel", serif';
          ctx.fillText(bar.note, bx + bw / 2, by + bh * 0.48);

          ctx.fillStyle = isSelected ? '#5ce1ff' : '#8b7e6a';
          ctx.font = '600 10px "JetBrains Mono", monospace';
          ctx.fillText(`${bar.dripRate.toFixed(1)}x`, bx + bw / 2, by + bh * 0.72);
        }
      });

      // Mallet hovering & striking over selected bar
      const malletCx = bank.startX + (engine.malletVisualPos[bank.malletIndex] + 0.5) * barSlot;
      const strikeDip = Math.sin((engine.malletStrikeTimers[bank.malletIndex] / 0.24) * Math.PI) * 18;
      const malletHeadY = baseY - 18 + strikeDip;

      ctx.strokeStyle = '#dfb354';
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(malletCx, malletHeadY);
      ctx.lineTo(malletCx + 28, malletHeadY - 38);
      ctx.stroke();

      ctx.fillStyle = '#f7d881';
      ctx.beginPath();
      ctx.arc(malletCx, malletHeadY, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#6b4218';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.restore();
    });
  }

  _drawAcousticDampeners(ctx, engine) {
    ctx.save();
    // Brass patrol rails above both marimba banks
    for (const [startX, width] of [
      [110, 470],
      [700, 470],
    ]) {
      ctx.strokeStyle = 'rgba(223, 179, 84, 0.35)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(startX, 514);
      ctx.lineTo(startX + width, 514);
      ctx.stroke();
    }

    for (const d of engine.dampeners) {
      const isActive = d.state === 'active';
      const isWarning = d.state === 'warning';
      const pulse = 0.5 + 0.5 * Math.sin(d.pulsePhase);

      const zoneColor = isActive
        ? `rgba(248, 113, 113, ${0.22 + pulse * 0.16})`
        : isWarning
          ? `rgba(251, 191, 36, ${0.14 + pulse * 0.12})`
          : 'rgba(148, 163, 184, 0.08)';
      const strokeColor = isActive ? '#f87171' : isWarning ? '#fbbf24' : '#94a3b8';

      // Interference zone over marimba bars
      ctx.fillStyle = zoneColor;
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = isActive ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.roundRect(d.x - d.radius, 536, d.radius * 2, 112, 10);
      ctx.fill();
      ctx.stroke();

      // Moving brass dampener arm & head
      ctx.fillStyle = '#3d2212';
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(d.x - 16, 500, 32, 24, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = strokeColor;
      ctx.beginPath();
      ctx.arc(d.x, 530, 8, 0, Math.PI * 2);
      ctx.fill();

      // Status & countdown label
      ctx.textAlign = 'center';
      ctx.fillStyle = strokeColor;
      ctx.font = '700 10px "JetBrains Mono", monospace';
      const label = isActive
        ? `DAMPED ${d.stateCountdown.toFixed(1)}s`
        : isWarning
          ? `WARN ${d.stateCountdown.toFixed(1)}s`
          : `CLEAR ${d.stateCountdown.toFixed(1)}s`;
      ctx.fillText(label, d.x, 494);
    }
    ctx.restore();
  }

  _drawFeedbackBanner(ctx, engine) {
    if (!engine.gateFeedback) return;
    const isSuccess = engine.gateFeedback.type === 'success';
    ctx.save();
    ctx.fillStyle = isSuccess ? 'rgba(16, 62, 42, 0.92)' : 'rgba(76, 22, 24, 0.92)';
    ctx.strokeStyle = isSuccess ? '#4ade80' : '#f87171';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(380, 50, 520, 36, 999);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = isSuccess ? '#bbf7d0' : '#fecaca';
    ctx.font = '700 13px "JetBrains Mono", monospace';
    ctx.fillText(engine.gateFeedback.text, 640, 73);
    // Glowing Tide Reversal Dial & Interconnected Water Channel (Level 3+)
    if (engine.tideEnabled) {
      this._drawTideDialAndChannel(ctx, engine);
    }

    ctx.restore();
  }

  _drawTideDialAndChannel(ctx, engine) {
    const isFlood = engine.tideState === 'FLOOD';
    const tideColor = isFlood ? '#f97316' : '#5ce1ff';
    const gx = 640;
    const dialY = 186;

    // Interconnected lower tidal channel between pedestals
    const chY = 456;
    ctx.save();
    ctx.fillStyle = 'rgba(10, 22, 42, 0.9)';
    ctx.strokeStyle = isFlood ? 'rgba(249, 115, 22, 0.55)' : 'rgba(92, 225, 255, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(VESSEL_GEOMETRY.centersX[0] + 62, chY, 296, 18, 9);
    ctx.fill();
    ctx.stroke();

    // Animated directional current chevrons
    const dir = isFlood ? -1 : 1;
    const phase = ((engine.timeElapsed * 70) % 36) * dir;
    ctx.fillStyle = tideColor;
    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    for (let x = VESSEL_GEOMETRY.centersX[0] + 90; x <= VESSEL_GEOMETRY.centersX[1] - 90; x += 36) {
      const cx = x + phase;
      if (cx > VESSEL_GEOMETRY.centersX[0] + 74 && cx < VESSEL_GEOMETRY.centersX[1] - 74) {
        ctx.fillText(isFlood ? '◀' : '▶', cx, chY + 13);
      }
    }

    // Glowing Tide Dial above central gate
    ctx.fillStyle = '#18100a';
    ctx.strokeStyle = tideColor;
    ctx.lineWidth = 2.5;
    ctx.shadowColor = tideColor;
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(gx, dialY, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Tide countdown arc
    ctx.strokeStyle = '#f7d881';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(
      gx,
      dialY,
      27,
      -Math.PI / 2,
      -Math.PI / 2 + Math.PI * 2 * Math.max(0, engine.tideProgress)
    );
    ctx.stroke();

    ctx.fillStyle = tideColor;
    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.fillText(engine.tideState, gx, dialY - 2);
    ctx.fillStyle = '#f6eedc';
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.fillText(`${Math.ceil(engine.tideTimer)}s`, gx, dialY + 13);

    ctx.fillStyle = tideColor;
    ctx.font = '700 10px "JetBrains Mono", monospace';
    ctx.fillText(isFlood ? '◀ FLOOD CURRENT ◀' : '▶ EBB CURRENT ▶', gx, dialY + 48);
    ctx.restore();
  }
}
