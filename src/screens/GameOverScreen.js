import { CSS_COLORS } from '../constants.js';

export class GameOverScreen {
  constructor() {
    this.timer = 0;
    this.duration = 4;
  }

  reset() {
    this.timer = 0;
  }

  update(delta) {
    this.timer += delta;
    return this.timer >= this.duration;
  }

  render(ctx, w, h, score) {
    ctx.fillStyle = CSS_COLORS.RED;
    ctx.textAlign = 'center';
    ctx.font = `bold ${Math.floor(h * 0.08)}px monospace`;
    ctx.fillText('GAME OVER', w / 2, h * 0.35);

    ctx.fillStyle = CSS_COLORS.GREEN;
    ctx.font = `${Math.floor(h * 0.04)}px monospace`;
    ctx.fillText(`FINAL SCORE: ${score}`, w / 2, h * 0.5);
  }
}
