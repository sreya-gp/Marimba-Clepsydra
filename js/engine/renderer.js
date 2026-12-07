import { MARIMBA_BARS } from '../config/constants.js';

/**
 * Renders the ancient mechanical amphitheater, gears, vessels, liquid, and marimba.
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
    this._drawAqueductAndGate(ctx, engine);
    this._drawVessels(ctx, engine);
    this._drawDropletsAndRipples(ctx, engine);
    this._drawMarimba(ctx, engine);
  }

  _drawStageBackdrop(ctx, W, H, engine) {
    // Deep amphitheater gradient sky
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#0a1222');
    bgGrad.addColorStop(0.55, '#0f1c32');
    bgGrad.addColorStop(1, '#18100a');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Warm overhead torchlight radial glow
    const torchGlow = ctx.createRadialGradient(640, 120, 20, 640, 240, 560);
    torchGlow.addColorStop(0, 'rgba(247, 216, 129, 0.16)');
    torchGlow.addColorStop(0.55, 'rgba(223, 179, 84, 0.06)');
    torchGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = torchGlow;
    ctx.fillRect(0, 0, W, H);

    // Stone colonnade pillars & arches
    ctx.save();
    ctx.strokeStyle = 'rgba(223, 179, 84, 0.14)';
    ctx.fillStyle = 'rgba(13, 22, 40, 0.65)';
    ctx.lineWidth = 2;

    const pillarPositions = [110, 290, 990, 1170];
    for (const px of pillarPositions) {
      ctx.fillRect(px - 22, 70, 44, 460);
      ctx.strokeRect(px - 22, 70, 44, 460);
      // Pillar capital
      ctx.fillStyle = 'rgba(146, 96, 41, 0.25)';
      ctx.fillRect(px - 30, 62, 60, 14);
      ctx.fillStyle = 'rgba(13, 22, 40, 0.65)';
    }

    // Vaulted amphitheater arch behind vessels
    ctx.beginPath();
    ctx.arc(640, 350, 340, Math.PI, 0);
    ctx.strokeStyle = 'rgba(223, 179, 84, 0.22)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Stone dais floor
    const floorGrad = ctx.createLinearGradient(0, 495, 0, H);
    floorGrad.addColorStop(0, '#23140c');
    floorGrad.addColorStop(1, '#110905');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, 495, W, H - 495);

    ctx.strokeStyle = 'rgba(223, 179, 84, 0.35)';
    ctx.beginPath();
    ctx.moveTo(0, 495);
    ctx.lineTo(W, 495);
    ctx.stroke();

    // Subtle chamber watermark
    ctx.fillStyle = 'rgba(247, 216, 129, 0.08)';
    ctx.font = '700 14px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(
      `CHAMBER ${engine.level.roman} · ${engine.level.amphitheater.toUpperCase()}`,
      640,
      54
    );
    ctx.restore();
  }

  _drawInterlockingGears(ctx, engine) {
    const angle = this.settings.reducedMotion ? 0 : engine.gearAngle;
    this._drawGear(ctx, 220, 250, 74, 14, angle, 'rgba(184, 126, 60, 0.34)');
    this._drawGear(ctx, 326, 305, 48, 10, -angle * 1.4, 'rgba(223, 179, 84, 0.28)');
    this._drawGear(ctx, 1060, 250, 74, 14, -angle, 'rgba(184, 126, 60, 0.34)');
    this._drawGear(ctx, 954, 305, 48, 10, angle * 1.4, 'rgba(223, 179, 84, 0.28)');
  }

  _drawGear(ctx, cx, cy, radius, teeth, angle, strokeColor) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.strokeStyle = strokeColor;
    ctx.fillStyle = 'rgba(26, 18, 11, 0.55)';
    ctx.lineWidth = 3;

    ctx.beginPath();
    const outerR = radius + 10;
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

    // Inner hub & spokes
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
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fillStyle = strokeColor;
    ctx.fill();
    ctx.restore();
  }

  _drawAqueductAndGate(ctx, engine) {
    ctx.save();
    // Overhead bronze aqueduct pipe
    const pipeGrad = ctx.createLinearGradient(0, 96, 0, 142);
    pipeGrad.addColorStop(0, '#b87e3c');
    pipeGrad.addColorStop(0.5, '#f1ca6c');
    pipeGrad.addColorStop(1, '#5c3a1a');

    ctx.fillStyle = pipeGrad;
    ctx.fillRect(360, 106, 560, 26);
    ctx.strokeStyle = 'rgba(255, 232, 168, 0.45)';
    ctx.strokeRect(360, 106, 560, 26);

    // Central brass gate housing
    const activeVessel = engine.vessels[engine.activeVesselIndex] || engine.vessels[0];
    const spacing = 190;
    const startX = 640 - ((engine.vessels.length - 1) * spacing) / 2;
    const gateX = startX + activeVessel.index * spacing;

    ctx.fillStyle = '#2d1a0f';
    ctx.strokeStyle = '#dfb354';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(gateX - 54, 132, 108, 72, 10);
    ctx.fill();
    ctx.stroke();

    // Gate sluice shutters (parting open based on gateAnim)
    const aperture = engine.gateAnim * 24;
    ctx.fillStyle = engine.gateOpen ? '#5ce1ff' : '#926029';
    ctx.fillRect(gateX - 28 - aperture * 0.5, 198, 26, 12);
    ctx.fillRect(gateX + 2 + aperture * 0.5, 198, 26, 12);

    // Gate status indicator light & label
    ctx.fillStyle = engine.gateOpen ? '#5ce1ff' : '#dfb354';
    ctx.beginPath();
    ctx.arc(gateX, 158, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = '700 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f6eedc';
    ctx.fillText(engine.gateOpen ? 'GATE OPEN [SPACE]' : 'GATE SEALED [SPACE]', gateX, 184);
    ctx.restore();
  }

  _drawVessels(ctx, engine) {
    const count = engine.vessels.length;
    const spacing = 190;
    const startX = 640 - ((count - 1) * spacing) / 2;
    const vesselW = 112;
    const vesselH = 200;
    const topY = 268;

    engine.vessels.forEach((vessel, idx) => {
      const cx = startX + idx * spacing;
      const leftX = cx - vesselW / 2;
      const isActive = idx === engine.activeVesselIndex;
      const inZone = Math.abs(vessel.level - vessel.target) <= vessel.tolerance;

      ctx.save();

      // Vessel shadow & pedestal
      ctx.fillStyle = '#3d2212';
      ctx.strokeStyle = isActive ? '#f7d881' : 'rgba(223, 179, 84, 0.45)';
      ctx.lineWidth = isActive ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.roundRect(leftX - 10, topY + vesselH, vesselW + 20, 18, 6);
      ctx.fill();
      ctx.stroke();

      // Glass chamber interior
      ctx.fillStyle = 'rgba(7, 15, 29, 0.82)';
      ctx.beginPath();
      ctx.roundRect(leftX, topY, vesselW, vesselH, 10);
      ctx.fill();

      // Target tolerance band
      const tolHeight = vessel.tolerance * 2 * vesselH;
      const targetY = topY + vesselH * (1 - vessel.target);
      ctx.fillStyle = inZone ? 'rgba(74, 222, 128, 0.22)' : 'rgba(247, 216, 129, 0.14)';
      ctx.fillRect(leftX + 3, targetY - tolHeight / 2, vesselW - 6, tolHeight);

      // Clip liquid inside vessel
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(leftX + 3, topY + 3, vesselW - 6, vesselH - 6, 8);
      ctx.clip();

      const liquidTopY = topY + vesselH * (1 - vessel.level);
      const liqGrad = ctx.createLinearGradient(0, liquidTopY, 0, topY + vesselH);
      liqGrad.addColorStop(0, inZone ? '#7ef3d0' : '#5ce1ff');
      liqGrad.addColorStop(1, '#0e4f6e');

      ctx.fillStyle = liqGrad;
      ctx.beginPath();
      ctx.moveTo(leftX, topY + vesselH);
      for (let x = 0; x <= vesselW; x += 8) {
        const wave = Math.sin(vessel.wavePhase + x * 0.08) * 2.5;
        ctx.lineTo(leftX + x, liquidTopY + wave);
      }
      ctx.lineTo(leftX + vesselW, topY + vesselH);
      ctx.closePath();
      ctx.fill();

      // Meniscus highlight
      ctx.strokeStyle = 'rgba(225, 251, 255, 0.8)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x <= vesselW; x += 8) {
        const wave = Math.sin(vessel.wavePhase + x * 0.08) * 2.5;
        if (x === 0) ctx.moveTo(leftX + x, liquidTopY + wave);
        else ctx.lineTo(leftX + x, liquidTopY + wave);
      }
      ctx.stroke();
      ctx.restore();

      // Glass outline & golden target watermark line
      ctx.strokeStyle = vessel.locked
        ? '#4ade80'
        : isActive
          ? '#f7d881'
          : 'rgba(223, 179, 84, 0.42)';
      ctx.lineWidth = isActive ? 3 : 2;
      ctx.beginPath();
      ctx.roundRect(leftX, topY, vesselW, vesselH, 10);
      ctx.stroke();

      // Target level indicator line
      ctx.strokeStyle = '#f7d881';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(leftX - 8, targetY);
      ctx.lineTo(leftX + vesselW + 8, targetY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Percentage readout
      ctx.font = '700 13px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = inZone ? '#4ade80' : '#f6eedc';
      ctx.fillText(`${Math.round(vessel.level * 100)}%`, cx, topY - 12);
      ctx.fillStyle = '#dfb354';
      ctx.font = '600 11px "JetBrains Mono", monospace';
      ctx.fillText(`TARGET ${Math.round(vessel.target * 100)}%`, cx, topY + vesselH + 36);

      ctx.restore();
    });
  }

  _drawDropletsAndRipples(ctx, engine) {
    ctx.save();
    for (const drop of engine.droplets) {
      ctx.fillStyle = '#7ae7ff';
      ctx.beginPath();
      ctx.moveTo(drop.x, drop.y - 8);
      ctx.quadraticCurveTo(drop.x + 6, drop.y + 2, drop.x, drop.y + 7);
      ctx.quadraticCurveTo(drop.x - 6, drop.y + 2, drop.x, drop.y - 8);
      ctx.fill();
    }

    for (const ripple of engine.ripples) {
      ctx.strokeStyle = `rgba(194, 244, 255, ${ripple.alpha})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(ripple.x, ripple.y, ripple.radius, ripple.radius * 0.28, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawMarimba(ctx, engine) {
    const startX = 250;
    const totalW = 780;
    const barSlot = totalW / MARIMBA_BARS.length;
    const baseY = 542;

    ctx.save();
    // Wooden & bronze marimba chassis rail
    ctx.fillStyle = '#2a170e';
    ctx.strokeStyle = 'rgba(223, 179, 84, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(startX - 24, baseY - 14, totalW + 48, 126, 14);
    ctx.fill();
    ctx.stroke();

    MARIMBA_BARS.forEach((bar, idx) => {
      const bx = startX + idx * barSlot + 10;
      const bw = barSlot - 20;
      // Graduated marimba bar lengths (lower notes slightly taller)
      const bh = 96 - idx * 7;
      const by = baseY + (96 - bh) * 0.5;
      const isSelected = idx === engine.selectedBarIndex;
      const glow = engine.barGlows[idx] || 0;

      // Resonator tube behind bar
      ctx.fillStyle = '#5c3a1a';
      ctx.fillRect(bx + bw * 0.25, by + bh - 6, bw * 0.5, 22);

      // Rosewood bar gradient
      const barGrad = ctx.createLinearGradient(bx, by, bx, by + bh);
      barGrad.addColorStop(0, isSelected ? '#8d4d2c' : '#623520');
      barGrad.addColorStop(1, '#2a170e');
      ctx.fillStyle = barGrad;

      if (glow > 0.05) {
        ctx.shadowColor = 'rgba(247, 216, 129, 0.7)';
        ctx.shadowBlur = 18 * glow;
      }

      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 8);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.strokeStyle = isSelected ? '#f7d881' : 'rgba(223, 179, 84, 0.35)';
      ctx.lineWidth = isSelected ? 2.8 : 1.5;
      ctx.stroke();

      // Brass mounting pins
      ctx.fillStyle = '#dfb354';
      ctx.beginPath();
      ctx.arc(bx + bw / 2, by + 10, 3, 0, Math.PI * 2);
      ctx.arc(bx + bw / 2, by + bh - 10, 3, 0, Math.PI * 2);
      ctx.fill();

      if (this.settings.showPitchGuides) {
        ctx.textAlign = 'center';
        ctx.fillStyle = isSelected ? '#fff5d6' : '#cbb999';
        ctx.font = '700 15px "Cinzel", serif';
        ctx.fillText(bar.note, bx + bw / 2, by + bh * 0.48);

        ctx.fillStyle = isSelected ? '#5ce1ff' : '#8b7e6a';
        ctx.font = '600 11px "JetBrains Mono", monospace';
        ctx.fillText(`${bar.dripRate.toFixed(2)}x`, bx + bw / 2, by + bh * 0.7);
      }
    });

    // Animated Mallet hovering over selected bar
    const malletCx = startX + (engine.malletPos + 0.5) * barSlot;
    const strikeDip = Math.sin((engine.malletStrikeTimer / 0.22) * Math.PI) * 18;
    const malletHeadY = baseY - 22 + strikeDip;

    ctx.strokeStyle = '#dfb354';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(malletCx, malletHeadY);
    ctx.lineTo(malletCx + 38, malletHeadY - 46);
    ctx.stroke();

    ctx.fillStyle = '#f7d881';
    ctx.beginPath();
    ctx.arc(malletCx, malletHeadY, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6b4218';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.restore();
  }
}
