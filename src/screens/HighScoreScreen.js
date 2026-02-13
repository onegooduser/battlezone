import { CSS_COLORS } from '../constants.js';

export class HighScoreScreen {
  constructor(scoreManager) {
    this.scoreManager = scoreManager;
    this.entering = false;
    this.initials = ['A', 'A', 'A'];
    this.cursorPos = 0;
    this.playerScore = 0;
    this.timer = 0;
  }

  startEntry(score) {
    this.entering = true;
    this.playerScore = score;
    this.initials = ['A', 'A', 'A'];
    this.cursorPos = 0;
  }

  handleInput(input) {
    if (!this.entering) {
      if (input.wasPressed('Space')) return 'start';
      return null;
    }

    if (input.wasPressed('ArrowUp') || input.wasPressed('KeyW')) {
      const code = this.initials[this.cursorPos].charCodeAt(0);
      this.initials[this.cursorPos] = String.fromCharCode(code >= 90 ? 65 : code + 1);
    }
    if (input.wasPressed('ArrowDown') || input.wasPressed('KeyS')) {
      const code = this.initials[this.cursorPos].charCodeAt(0);
      this.initials[this.cursorPos] = String.fromCharCode(code <= 65 ? 90 : code - 1);
    }
    if (input.wasPressed('ArrowRight') || input.wasPressed('KeyD')) {
      this.cursorPos = Math.min(2, this.cursorPos + 1);
    }
    if (input.wasPressed('ArrowLeft') || input.wasPressed('KeyA')) {
      this.cursorPos = Math.max(0, this.cursorPos - 1);
    }
    if (input.wasPressed('Enter') || input.wasPressed('Space')) {
      this.scoreManager.addScore(this.initials.join(''), this.playerScore);
      this.entering = false;
      return 'submitted';
    }
    return null;
  }

  update(delta) {
    this.timer += delta;
  }

  render(ctx, w, h) {
    ctx.fillStyle = CSS_COLORS.GREEN;
    ctx.textAlign = 'center';
    ctx.font = `bold ${Math.floor(h * 0.05)}px monospace`;
    ctx.fillText('HIGH SCORES', w / 2, h * 0.1);

    const scores = this.scoreManager.getScores();
    ctx.font = `${Math.floor(h * 0.03)}px monospace`;

    for (let i = 0; i < scores.length; i++) {
      const y = h * 0.18 + i * h * 0.055;
      const rank = String(i + 1).padStart(2, ' ');
      const name = scores[i].name;
      const score = String(scores[i].score).padStart(7, '0');
      ctx.fillStyle = i === 0 ? CSS_COLORS.YELLOW : CSS_COLORS.GREEN;
      ctx.fillText(`${rank}. ${name}  ${score}`, w / 2, y);
    }

    if (this.entering) {
      ctx.fillStyle = CSS_COLORS.YELLOW;
      ctx.font = `${Math.floor(h * 0.03)}px monospace`;
      ctx.fillText('ENTER YOUR INITIALS', w / 2, h * 0.78);

      ctx.font = `bold ${Math.floor(h * 0.06)}px monospace`;
      const initialsStr = this.initials.map((c, i) => {
        if (i === this.cursorPos && Math.floor(this.timer * 3) % 2 === 0) {
          return '_';
        }
        return c;
      }).join(' ');
      ctx.fillText(initialsStr, w / 2, h * 0.87);

      ctx.font = `${Math.floor(h * 0.02)}px monospace`;
      ctx.fillText('UP/DOWN TO CHANGE  LEFT/RIGHT TO MOVE  ENTER TO CONFIRM', w / 2, h * 0.94);
    } else {
      const blink = Math.floor(this.timer * 2) % 2 === 0;
      if (blink) {
        ctx.fillStyle = CSS_COLORS.GREEN;
        ctx.font = `${Math.floor(h * 0.03)}px monospace`;
        ctx.fillText('PRESS SPACE TO PLAY', w / 2, h * 0.9);
      }
    }
  }
}
