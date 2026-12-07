/**
 * Procedural Web Audio synthesizer for marimba strikes, water drips, brass gates,
 * and harmonic success/failure cues.
 */
export class AudioService {
  constructor(settings) {
    this.settings = { ...settings };
    this.ctx = null;
    this._musicTimer = null;
    this._musicStep = 0;
  }

  updateSettings(settings) {
    this.settings = { ...settings };
    if (!this.settings.ambientEnabled || !this.settings.sfxEnabled || this.settings.masterVolume <= 0) {
      this.stopMusic();
    }
  }

  startMusic() {
    if (this._musicTimer || !this.settings.ambientEnabled || !this.settings.sfxEnabled) return;
    const pattern = [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 293.66, 392.0];
    this._musicTimer = setInterval(() => {
      const ctx = this._ensureContext();
      if (!ctx || !this.settings.ambientEnabled) return;
      const freq = pattern[this._musicStep % pattern.length];
      this._musicStep += 1;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * 0.5, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.03 * this.settings.masterVolume, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.48);
    }, 520);
  }

  stopMusic() {
    if (this._musicTimer) {
      clearInterval(this._musicTimer);
      this._musicTimer = null;
    }
  }

  _ensureContext() {
    if (!this.settings.sfxEnabled || this.settings.masterVolume <= 0) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _connectOutput(ctx, node, pan = 0) {
    if (typeof ctx.createStereoPanner === 'function' && pan !== 0) {
      const panner = ctx.createStereoPanner();
      panner.pan.value = Math.max(-1, Math.min(1, pan));
      node.connect(panner);
      panner.connect(ctx.destination);
    } else {
      node.connect(ctx.destination);
    }
  }

  playMarimbaNote(freq = 329.63, pan = 0) {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0.001, now);
    masterGain.gain.exponentialRampToValueAtTime(
      Math.max(0.01, 0.25 * this.settings.masterVolume),
      now + 0.012
    );
    masterGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.55);
    this._connectOutput(ctx, masterGain, pan);

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);

    const osc2 = ctx.createOscillator();
    const overtoneGain = ctx.createGain();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 4, now);
    overtoneGain.gain.setValueAtTime(0.18, now);
    overtoneGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc1.connect(masterGain);
    osc2.connect(overtoneGain);
    overtoneGain.connect(masterGain);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.58);
    osc2.stop(now + 0.12);
  }

  playWaterDrip(pitchFactor = 1.0, pan = 0) {
    if (!this.settings.ambientEnabled) return;
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    const baseFreq = 540 + pitchFactor * 150;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.6, now + 0.065);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.045 * this.settings.masterVolume, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.075);

    osc.connect(gain);
    this._connectOutput(ctx, gain, pan);
    osc.start(now);
    osc.stop(now + 0.085);
  }

  playGateToggle(isOpen) {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(isOpen ? 180 : 210, now);
    osc.frequency.exponentialRampToValueAtTime(isOpen ? 310 : 105, now + 0.12);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(680, now);

    gain.gain.setValueAtTime(0.12 * this.settings.masterVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  playSuccess() {
    const notes = [392.0, 493.88, 587.33, 783.99];
    notes.forEach((freq, idx) => {
      setTimeout(() => {
        this.playMarimbaNote(freq, (idx - 1.5) * 0.25);
      }, idx * 75);
    });
  }

  playFailure() {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    [146.83, 138.59].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.08);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.72, now + idx * 0.08 + 0.24);

      gain.gain.setValueAtTime(0.16 * this.settings.masterVolume, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.26);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.28);
    });
  }

  playMutedDampener() {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(58, now + 0.09);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(240, now);

    gain.gain.setValueAtTime(0.18 * this.settings.masterVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }

  playTideShift(tideState) {
    const ctx = this._ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const isFlood = tideState === 'FLOOD';

    osc.type = 'sine';
    osc.frequency.setValueAtTime(isFlood ? 330 : 220, now);
    osc.frequency.exponentialRampToValueAtTime(isFlood ? 165 : 330, now + 0.28);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14 * this.settings.masterVolume, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.34);
  }

  playUiClick() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.045);
    gain.gain.setValueAtTime(0.08 * this.settings.masterVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }
}
