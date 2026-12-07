import { StorageService } from '../services/storage.js';

/**
 * Manages the Settings screen controls and persists changes to localStorage.
 */
export class SettingsPanel {
  constructor({ onSettingsChange, onResetProgress, onBack }) {
    this.onSettingsChange = onSettingsChange;
    this.onResetProgress = onResetProgress;
    this.onBack = onBack;

    this.elements = {
      volume: document.getElementById('setting-volume'),
      volumeLabel: document.getElementById('setting-volume-value'),
      sfx: document.getElementById('setting-sfx'),
      ambient: document.getElementById('setting-ambient'),
      pitchGuides: document.getElementById('setting-pitch-guides'),
      reducedMotion: document.getElementById('setting-reduced-motion'),
      resetBtn: document.getElementById('btn-reset-progress'),
      backBtn: document.getElementById('btn-settings-back'),
    };

    this._bindEvents();
  }

  _bindEvents() {
    const { volume, sfx, ambient, pitchGuides, reducedMotion, resetBtn, backBtn } =
      this.elements;

    volume?.addEventListener('input', () => {
      const val = Number(volume.value) / 100;
      this.elements.volumeLabel.textContent = `${volume.value}%`;
      this._emitUpdate({ masterVolume: val });
    });

    sfx?.addEventListener('change', () => {
      this._emitUpdate({ sfxEnabled: sfx.checked });
    });

    ambient?.addEventListener('change', () => {
      this._emitUpdate({ ambientEnabled: ambient.checked });
    });

    pitchGuides?.addEventListener('change', () => {
      this._emitUpdate({ showPitchGuides: pitchGuides.checked });
    });

    reducedMotion?.addEventListener('change', () => {
      this._emitUpdate({ reducedMotion: reducedMotion.checked });
    });

    resetBtn?.addEventListener('click', () => {
      if (resetBtn.dataset.confirm === 'armed') {
        resetBtn.dataset.confirm = '';
        resetBtn.textContent = 'Progress Reset';
        this.onResetProgress?.();
        setTimeout(() => {
          resetBtn.textContent = 'Reset Save Data';
        }, 1600);
      } else {
        resetBtn.dataset.confirm = 'armed';
        resetBtn.textContent = 'Click Again to Confirm';
        setTimeout(() => {
          if (resetBtn.dataset.confirm === 'armed') {
            resetBtn.dataset.confirm = '';
            resetBtn.textContent = 'Reset Save Data';
          }
        }, 3000);
      }
    });

    backBtn?.addEventListener('click', () => {
      this.onBack?.();
    });
  }

  _emitUpdate(patch) {
    const current = StorageService.loadSettings();
    const updated = { ...current, ...patch };
    StorageService.saveSettings(updated);
    this.applyVisualPreferences(updated);
    this.onSettingsChange?.(updated);
  }

  sync(settings) {
    const pct = Math.round((settings.masterVolume ?? 0.75) * 100);
    if (this.elements.volume) this.elements.volume.value = String(pct);
    if (this.elements.volumeLabel) this.elements.volumeLabel.textContent = `${pct}%`;
    if (this.elements.sfx) this.elements.sfx.checked = Boolean(settings.sfxEnabled);
    if (this.elements.ambient) this.elements.ambient.checked = Boolean(settings.ambientEnabled);
    if (this.elements.pitchGuides) {
      this.elements.pitchGuides.checked = Boolean(settings.showPitchGuides);
    }
    if (this.elements.reducedMotion) {
      this.elements.reducedMotion.checked = Boolean(settings.reducedMotion);
    }
    this.applyVisualPreferences(settings);
  }

  applyVisualPreferences(settings) {
    document.body.classList.toggle('reduced-motion', Boolean(settings.reducedMotion));
  }
}
