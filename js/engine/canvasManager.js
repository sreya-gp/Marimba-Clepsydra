/**
 * Manages HiDPI Canvas sizing and maps viewport coordinates to a fixed 1280x720 logical stage.
 */
export class CanvasManager {
  constructor(canvas, container) {
    this.canvas = canvas;
    this.container = container;
    this.ctx = canvas.getContext('2d');

    this.logicalWidth = 1280;
    this.logicalHeight = 720;
    this.scale = 1;
    this.offsetX = 0;
    this.offsetY = 0;
    this.dpr = 1;

    this._resizeObserver = null;
    this.resize();

    if (typeof ResizeObserver !== 'undefined' && this.container) {
      this._resizeObserver = new ResizeObserver(() => this.resize());
      this._resizeObserver.observe(this.container);
    } else {
      window.addEventListener('resize', () => this.resize());
    }
  }

  resize() {
    if (!this.canvas || !this.container) return;

    const rect = this.container.getBoundingClientRect();
    const cssWidth = Math.max(320, Math.floor(rect.width));
    const cssHeight = Math.max(220, Math.floor(rect.height));

    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(cssWidth * this.dpr);
    this.canvas.height = Math.floor(cssHeight * this.dpr);

    const scaleX = cssWidth / this.logicalWidth;
    const scaleY = cssHeight / this.logicalHeight;
    this.scale = Math.min(scaleX, scaleY);

    const drawnWidth = this.logicalWidth * this.scale;
    const drawnHeight = this.logicalHeight * this.scale;
    this.offsetX = (cssWidth - drawnWidth) * 0.5;
    this.offsetY = (cssHeight - drawnHeight) * 0.5;
  }

  beginFrame() {
    const { ctx, dpr, canvas } = this;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.setTransform(
      dpr * this.scale,
      0,
      0,
      dpr * this.scale,
      dpr * this.offsetX,
      dpr * this.offsetY
    );
    return ctx;
  }

  endFrame() {
    this.ctx.restore();
  }

  clientToLogical(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const localX = clientX - rect.left;
    const localY = clientY - rect.top;
    return {
      x: (localX - this.offsetX) / this.scale,
      y: (localY - this.offsetY) / this.scale,
    };
  }

  destroy() {
    this._resizeObserver?.disconnect();
  }
}
