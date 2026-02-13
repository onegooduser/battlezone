import { GAME_STATE, PLAYER } from '../constants.js';
import { eventBus } from './EventBus.js';

export class Game {
  constructor() {
    this.state = GAME_STATE.TITLE;
    this.score = 0;
    this.lives = PLAYER.START_LIVES;
    this.nextExtraLife = PLAYER.EXTRA_LIFE_SCORE;
    this.enemies = [];
    this.shells = [];
    this.obstacles = [];
    this.explosions = [];
    this.player = null;
    this.warning = null;

    eventBus.on('enemy_killed', (data) => this.addScore(data.score));
    eventBus.on('player_hit', () => this.playerHit());
  }

  setState(newState) {
    this.state = newState;
    eventBus.emit('state_change', newState);
  }

  start() {
    this.score = 0;
    this.lives = PLAYER.START_LIVES;
    this.nextExtraLife = PLAYER.EXTRA_LIFE_SCORE;
    this.warning = null;
    this.setState(GAME_STATE.PLAYING);
  }

  addScore(points) {
    this.score += points;
    if (this.score >= this.nextExtraLife) {
      this.lives++;
      this.nextExtraLife += PLAYER.EXTRA_LIFE_SCORE;
      eventBus.emit('extra_life');
    }
  }

  playerHit() {
    this.lives--;
    if (this.lives <= 0) {
      this.setState(GAME_STATE.GAME_OVER);
    } else {
      eventBus.emit('player_respawn');
    }
  }

  getHUDState() {
    return {
      state: this.state,
      score: this.score,
      lives: this.lives,
      playerPos: this.player?.group?.position ?? null,
      playerRotation: this.player?.group?.rotation?.y ?? 0,
      enemies: this.enemies,
      warning: this.warning,
    };
  }
}
