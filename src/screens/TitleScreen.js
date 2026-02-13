import { CSS_COLORS } from '../constants.js';

export class TitleScreen {
  constructor(canvas) {
    this.ctx = canvas.getContext('2d');
    this.w = canvas.width;
    this.h = canvas.height;
    this.blinkTimer = 0;
    this.showText = true;
  }

  update(delta) {
    this.blinkTimer += delta;
    if (this.blinkTimer >= 0.6) {
      this.blinkTimer = 0;
      this.showText = !this.showText;
    }
  }

  render(ctx, w, h) {
    // Title
    ctx.fillStyle = CSS_COLORS.GREEN;
    ctx.textAlign = 'center';

    ctx.font = `bold ${Math.floor(h * 0.1)}px monospace`;
    ctx.fillText('BATTLEZONE', w / 2, h * 0.3);

    // Subtitle
    ctx.font = `${Math.floor(h * 0.025)}px monospace`;
    ctx.fillText('A CLASSIC ARCADE EXPERIENCE', w / 2, h * 0.4);

    // Blinking start text
    if (this.showText) {
      ctx.font = `${Math.floor(h * 0.035)}px monospace`;
      ctx.fillText('PRESS SPACE TO START', w / 2, h * 0.6);
    }

    // Controls
    ctx.font = `${Math.floor(h * 0.02)}px monospace`;
    ctx.fillStyle = CSS_COLORS.DARK_GREEN;
    ctx.fillText('WASD / ARROWS - MOVE    SPACE - FIRE', w / 2, h * 0.75);
  }
}
