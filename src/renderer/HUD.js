import { CSS_COLORS, RADAR } from '../constants.js';

export class HUD {
  constructor() {
    this.canvas = document.getElementById('hud-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.w = this.canvas.width;
    this.h = this.canvas.height;
  }

  clear() {
    this.ctx.clearRect(0, 0, this.w, this.h);
  }

  drawCockpit() {
    const ctx = this.ctx;
    const w = this.w;
    const h = this.h;

    ctx.strokeStyle = CSS_COLORS.GREEN;
    ctx.lineWidth = 2;

    // Bottom cockpit frame
    const cockpitY = h * 0.75;
    ctx.beginPath();
    ctx.moveTo(0, cockpitY);
    ctx.lineTo(w * 0.15, h * 0.85);
    ctx.lineTo(w * 0.15, h);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(w, cockpitY);
    ctx.lineTo(w * 0.85, h * 0.85);
    ctx.lineTo(w * 0.85, h);
    ctx.stroke();

    // Bottom bar
    ctx.beginPath();
    ctx.moveTo(w * 0.15, h * 0.92);
    ctx.lineTo(w * 0.85, h * 0.92);
    ctx.stroke();

    // Crosshair
    const cx = w / 2;
    const cy = h / 2;
    const size = 15;
    ctx.beginPath();
    ctx.moveTo(cx - size, cy);
    ctx.lineTo(cx - size / 3, cy);
    ctx.moveTo(cx + size / 3, cy);
    ctx.lineTo(cx + size, cy);
    ctx.moveTo(cx, cy - size);
    ctx.lineTo(cx, cy - size / 3);
    ctx.moveTo(cx, cy + size / 3);
    ctx.lineTo(cx, cy + size);
    ctx.stroke();
  }

  drawRadar(playerPos, playerRotation, entities) {
    const ctx = this.ctx;
    const radarX = this.w / 2;
    const radarY = this.h * 0.92 + (this.h - this.h * 0.92) / 2;
    const radarR = Math.min(this.w, this.h) * 0.04;

    // Radar circle
    ctx.strokeStyle = CSS_COLORS.DARK_GREEN;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(radarX, radarY, radarR, 0, Math.PI * 2);
    ctx.stroke();

    // Cross lines
    ctx.beginPath();
    ctx.moveTo(radarX - radarR, radarY);
    ctx.lineTo(radarX + radarR, radarY);
    ctx.moveTo(radarX, radarY - radarR);
    ctx.lineTo(radarX, radarY + radarR);
    ctx.stroke();

    // Player dot
    ctx.fillStyle = CSS_COLORS.GREEN;
    ctx.beginPath();
    ctx.arc(radarX, radarY, 2, 0, Math.PI * 2);
    ctx.fill();

    // Entity blips
    if (entities && playerPos) {
      for (const entity of entities) {
        if (!entity.alive || !entity.position) continue;
        const dx = entity.position.x - playerPos.x;
        const dz = entity.position.z - playerPos.z;
        const dist = Math.sqrt(dx * dx + dz * dz);
        if (dist > RADAR.RANGE) continue;

        // Rotate relative to player facing
        const angle = Math.atan2(dx, dz) + playerRotation;
        const normDist = (dist / RADAR.RANGE) * radarR;
        const bx = radarX + Math.sin(angle) * normDist;
        const by = radarY - Math.cos(angle) * normDist;

        ctx.fillStyle = entity.isUFO ? CSS_COLORS.YELLOW : CSS_COLORS.RED;
        ctx.beginPath();
        ctx.arc(bx, by, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  drawScore(score, lives) {
    const ctx = this.ctx;
    ctx.font = `${Math.floor(this.h * 0.03)}px monospace`;
    ctx.fillStyle = CSS_COLORS.GREEN;
    ctx.textAlign = 'left';
    ctx.fillText(`SCORE ${String(score).padStart(7, '0')}`, this.w * 0.05, this.h * 0.05);

    // Lives as small tank icons
    ctx.textAlign = 'right';
    const lifeText = '\u25C6'.repeat(lives);
    ctx.fillText(lifeText, this.w * 0.95, this.h * 0.05);
  }

  drawWarning(direction) {
    if (!direction) return;
    const ctx = this.ctx;
    ctx.font = `bold ${Math.floor(this.h * 0.025)}px monospace`;
    ctx.fillStyle = CSS_COLORS.RED;
    ctx.textAlign = 'center';
    ctx.fillText(direction, this.w / 2, this.h * 0.12);
  }

  render(gameState) {
    this.clear();
    if (gameState.state === 'PLAYING') {
      this.drawCockpit();
      this.drawScore(gameState.score, gameState.lives);
      this.drawRadar(gameState.playerPos, gameState.playerRotation, gameState.enemies);
      if (gameState.warning) {
        this.drawWarning(gameState.warning);
      }
    }
  }
}
