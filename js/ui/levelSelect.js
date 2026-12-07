import { LEVELS } from '../config/constants.js';

/**
 * Renders and manages the five-chamber amphitheater level selection interface.
 */
export class LevelSelectUI {
  constructor({ containerEl, summaryEl, onSelectLevel, onBack }) {
    this.containerEl = containerEl;
    this.summaryEl = summaryEl;
    this.onSelectLevel = onSelectLevel;
    this.onBack = onBack;

    document.getElementById('btn-levels-back')?.addEventListener('click', () => {
      this.onBack?.();
    });
  }

  render(progress) {
    if (!this.containerEl) return;

    const totalStars = Object.values(progress.levels).reduce(
      (sum, entry) => sum + (entry.stars || 0),
      0
    );
    const maxStars = LEVELS.length * 3;

    if (this.summaryEl) {
      this.summaryEl.innerHTML = `
        <span class="level-summary-pill">
          <span class="level-summary-pill__label">Resonance Stars</span>
          <span class="level-summary-pill__value">${totalStars} / ${maxStars} ★</span>
        </span>
        <span class="level-summary-pill">
          <span class="level-summary-pill__label">Best Score</span>
          <span class="level-summary-pill__value">${progress.totalScore.toLocaleString()}</span>
        </span>
      `;
    }

    this.containerEl.innerHTML = LEVELS.map((level) => {
      const state = progress.levels[level.id] || {
        unlocked: level.id === 1,
        completed: false,
        highScore: 0,
        stars: 0,
      };
      return this._createCardMarkup(level, state);
    }).join('');

    this.containerEl.querySelectorAll('[data-level-id]').forEach((card) => {
      const btn = card.querySelector('.level-card__btn');
      const levelId = Number(card.dataset.levelId);
      const isUnlocked = card.dataset.unlocked === 'true';

      if (btn && isUnlocked) {
        btn.addEventListener('click', () => this.onSelectLevel?.(levelId));
      }
    });
  }

  _createCardMarkup(level, state) {
    const isUnlocked = Boolean(state.unlocked);
    const starsMarkup = [1, 2, 3]
      .map(
        (n) =>
          `<span class="star-icon ${n <= state.stars ? 'is-earned' : ''}" aria-hidden="true">★</span>`
      )
      .join('');

    const difficultyPips = [1, 2, 3, 4, 5]
      .map(
        (n) =>
          `<span class="diff-pip ${n <= level.difficulty ? 'is-filled' : ''}"></span>`
      )
      .join('');

    const vesselsPreview = level.targetLevels
      .map((target) => {
        const fillHeight = Math.round(target * 38);
        const markY = 44 - fillHeight;
        return `
          <g>
            <rect x="0" y="4" width="18" height="40" rx="4" fill="rgba(9,18,34,0.85)" stroke="rgba(223,179,84,0.45)" stroke-width="1.4" />
            <rect x="2" y="${44 - fillHeight}" width="14" height="${fillHeight}" rx="2" fill="${level.accentColor}" opacity="0.55" />
            <line x1="-2" y1="${markY}" x2="20" y2="${markY}" stroke="#f7d881" stroke-width="1.6" />
          </g>
        `;
      })
      .map((svgContent, idx) => `<g transform="translate(${idx * 26}, 0)">${svgContent}</g>`)
      .join('');

    const previewWidth = level.targetLevels.length * 26 - 8;

    return `
      <article
        class="level-card ${isUnlocked ? 'is-unlocked' : 'is-locked'} ${state.completed ? 'is-completed' : ''}"
        data-level-id="${level.id}"
        data-unlocked="${isUnlocked}"
      >
        <div class="level-card__top">
          <div class="level-medallion" aria-hidden="true">${level.roman}</div>
          <div class="level-card__stars" aria-label="${state.stars} of 3 stars">
            ${starsMarkup}
          </div>
        </div>

        <div class="level-card__body">
          <div class="level-card__amphitheater">${level.amphitheater}</div>
          <h3 class="level-card__title">${level.name}</h3>
          <p class="level-card__desc">${level.targetDescription}</p>
        </div>

        <div class="level-card__preview">
          <svg
            class="vessels-mini-svg"
            viewBox="-4 0 ${Math.max(26, previewWidth + 8)} 48"
            width="${Math.max(26, previewWidth + 8)}"
            height="48"
            aria-hidden="true"
          >
            ${vesselsPreview}
          </svg>
          <div class="level-card__meta">
            <div class="diff-row" title="Difficulty: ${level.difficultyLabel}">
              <span class="diff-label">${level.difficultyLabel}</span>
              <span class="diff-pips">${difficultyPips}</span>
            </div>
            <div class="score-row">
              <span>Best:</span>
              <strong>${state.highScore > 0 ? state.highScore.toLocaleString() : '—'}</strong>
            </div>
          </div>
        </div>

        <div class="level-card__footer">
          ${
            isUnlocked
              ? `<button class="btn btn--primary btn--sm level-card__btn" type="button">
                   ${state.completed ? 'Replay Chamber' : 'Enter Chamber'}
                 </button>`
              : `<button class="btn btn--ghost btn--sm level-card__btn" type="button" disabled>
                   🔒 Complete Chamber ${level.id - 1}
                 </button>`
          }
        </div>
      </article>
    `;
  }
}
