export class GameLoop {
  constructor() {
    this.lastTime = 0;
    this.running = false;
    this.updateFn = null;
    this.renderFn = null;
    this.rafId = null;
  }

  start(updateFn, renderFn) {
    this.updateFn = updateFn;
    this.renderFn = renderFn;
    this.running = true;
    this.lastTime = performance.now();
    this.tick(this.lastTime);
  }

  stop() {
    this.running = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  tick(now) {
    if (!this.running) return;
    this.rafId = requestAnimationFrame((t) => this.tick(t));

    const delta = Math.min((now - this.lastTime) / 1000, 0.1);
    this.lastTime = now;

    if (this.updateFn) this.updateFn(delta);
    if (this.renderFn) this.renderFn(delta);
  }
}
