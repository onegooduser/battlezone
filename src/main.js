import * as THREE from 'three';
import { SceneManager } from './renderer/SceneManager.js';
import { PostProcessing } from './renderer/PostProcessing.js';
import { HUD } from './renderer/HUD.js';
import { GameLoop } from './core/GameLoop.js';
import { Game } from './core/Game.js';
import { eventBus } from './core/EventBus.js';
import { GAME_STATE, PLAYER, ENEMY } from './constants.js';
import { InputManager } from './systems/InputManager.js';
import { CollisionSystem } from './systems/CollisionSystem.js';
import { AISystem } from './systems/AISystem.js';
import { ScoreManager } from './systems/ScoreManager.js';
import { AudioManager } from './audio/AudioManager.js';
import { Terrain } from './world/Terrain.js';
import { Mountains } from './world/Mountains.js';
import { Spawner } from './world/Spawner.js';
import { PlayerTank } from './entities/PlayerTank.js';
import { Shell } from './entities/Shell.js';
import { Explosion } from './entities/Explosion.js';
import { TitleScreen } from './screens/TitleScreen.js';
import { GameOverScreen } from './screens/GameOverScreen.js';
import { HighScoreScreen } from './screens/HighScoreScreen.js';
import { distance, wrapAngle } from './utils/MathUtils.js';

// Core systems
const canvas = document.getElementById('game-canvas');
const sceneManager = new SceneManager(canvas);
const postProcessing = new PostProcessing(sceneManager);
const hud = new HUD();
const loop = new GameLoop();
const game = new Game();
const input = new InputManager();
const collision = new CollisionSystem();
const ai = new AISystem();
const scoreManager = new ScoreManager();
const audio = new AudioManager();
const spawner = new Spawner();

// Screens
const titleScreen = new TitleScreen(hud.canvas);
const gameOverScreen = new GameOverScreen();
const highScoreScreen = new HighScoreScreen(scoreManager);

// World
const terrain = new Terrain();
const mountains = new Mountains();
terrain.addTo(sceneManager.scene);
mountains.addTo(sceneManager.scene);

// Player
const player = new PlayerTank(sceneManager.camera);
game.player = player;

// Timing
let radarPingTimer = 0;
let warningBeepTimer = 0;

// ---- Game flow ----

function startGame() {
  audio.init();

  // Clear old entities
  for (const e of game.enemies) e.removeFrom(sceneManager.scene);
  for (const s of game.shells) s.removeFrom(sceneManager.scene);
  for (const x of game.explosions) x.removeFrom(sceneManager.scene);
  for (const o of game.obstacles) o.removeFrom(sceneManager.scene);

  game.enemies = [];
  game.shells = [];
  game.explosions = [];
  game.obstacles = [];

  // Create obstacles
  const obstacles = spawner.createObstacles();
  for (const obs of obstacles) {
    obs.addTo(sceneManager.scene);
    game.obstacles.push(obs);
  }

  // Reset player
  player.reset();
  player.addTo(sceneManager.scene);

  // Reset spawner
  spawner.reset();

  // Start
  game.start();
}

function spawnExplosion(position) {
  const exp = new Explosion(position.clone());
  exp.addTo(sceneManager.scene);
  game.explosions.push(exp);
  audio.playExplosion();
}

function getDirectionWarning() {
  let closest = null;
  let closestDist = Infinity;

  for (const enemy of game.enemies) {
    if (!enemy.alive || enemy.isUFO) continue;
    const d = distance(enemy.position, player.position);
    if (d < closestDist) {
      closestDist = d;
      closest = enemy;
    }
  }

  // Also check enemy shells
  for (const shell of game.shells) {
    if (!shell.isEnemy || !shell.alive) continue;
    const d = distance(shell.position, player.position);
    if (d < 40 && d < closestDist) {
      closestDist = d;
      closest = shell;
    }
  }

  if (!closest || closestDist > 60) return null;

  const dx = closest.position.x - player.position.x;
  const dz = closest.position.z - player.position.z;
  const angleToEnemy = Math.atan2(dx, dz);
  const relAngle = wrapAngle(angleToEnemy - player.group.rotation.y);

  // Check if enemy is behind or to the sides (not in front view)
  if (Math.abs(relAngle) < Math.PI * 0.35) return null; // In front, visible

  if (relAngle > 0 && relAngle < Math.PI * 0.8) return 'ENEMY TO THE RIGHT >>>';
  if (relAngle < 0 && relAngle > -Math.PI * 0.8) return '<<< ENEMY TO THE LEFT';
  return '!!! ENEMY TO THE REAR !!!';
}

// ---- Update ----

function update(delta) {
  const state = game.state;

  if (state === GAME_STATE.TITLE) {
    titleScreen.update(delta);
    if (input.wasPressed('Space')) {
      startGame();
    }
  } else if (state === GAME_STATE.PLAYING) {
    updatePlaying(delta);
  } else if (state === GAME_STATE.GAME_OVER) {
    const done = gameOverScreen.update(delta);
    if (done) {
      if (scoreManager.isHighScore(game.score)) {
        highScoreScreen.startEntry(game.score);
      }
      game.setState(GAME_STATE.HIGH_SCORE);
    }
  } else if (state === GAME_STATE.HIGH_SCORE) {
    highScoreScreen.update(delta);
    const result = highScoreScreen.handleInput(input);
    if (result === 'start' || result === 'submitted') {
      game.setState(GAME_STATE.TITLE);
    }
  }

  input.endFrame();
}

function updatePlaying(delta) {
  // Player movement
  player.update(delta, input);
  audio.setEngineMoving(player.isMoving);

  // Fire
  if ((input.wasPressed('Space') || input.isDown('Space')) && player.canFire()) {
    const { origin, direction } = player.fire();
    const shell = new Shell(origin, direction, false);
    shell.addTo(sceneManager.scene);
    game.shells.push(shell);
    audio.playPlayerFire();
  }

  // Player-obstacle collision
  for (const obs of game.obstacles) {
    collision.resolvePlayerObstacle(player, obs);
  }

  // Spawn enemies
  const newEnemies = spawner.update(
    delta,
    game.score,
    game.enemies.filter(e => e.alive).length,
    player.position
  );
  for (const enemy of newEnemies) {
    enemy.addTo(sceneManager.scene);
    game.enemies.push(enemy);
  }

  // AI
  ai.update(game.enemies, player.position, game.obstacles, delta);

  // UFO updates
  for (const enemy of game.enemies) {
    if (enemy.isUFO && enemy.alive) {
      enemy.update(delta);
    }
  }

  // Enemy firing
  for (const enemy of game.enemies) {
    if (!enemy.alive || enemy.isUFO) continue;
    if (enemy.canFire()) {
      const { origin, direction } = enemy.fire();
      const shell = new Shell(origin, direction, true);
      shell.addTo(sceneManager.scene);
      game.shells.push(shell);
      audio.playEnemyFire();
    }
  }

  // Update shells
  for (const shell of game.shells) {
    if (shell.alive) shell.update(delta);
  }

  // Update explosions
  for (const exp of game.explosions) {
    if (exp.alive) exp.update(delta);
  }

  // Shell-enemy collisions (player shells hit enemies)
  for (const shell of game.shells) {
    if (!shell.alive || shell.isEnemy) continue;
    for (const enemy of game.enemies) {
      if (!enemy.alive) continue;
      if (collision.shellHitsEntity(shell, enemy, delta)) {
        shell.alive = false;
        const killed = enemy.takeDamage();
        if (killed) {
          spawnExplosion(enemy.position);
          eventBus.emit('enemy_killed', { score: enemy.scoreValue });
          spawner.onEnemyKilled();
        }
        break;
      }
    }
  }

  // Shell-obstacle collisions
  for (const shell of game.shells) {
    if (!shell.alive) continue;
    for (const obs of game.obstacles) {
      if (collision.checkSphereCollision(shell, obs)) {
        shell.alive = false;
        break;
      }
    }
  }

  // Enemy shell hits player
  for (const shell of game.shells) {
    if (!shell.alive || !shell.isEnemy) continue;
    const dist = distance(shell.position, player.position);
    if (dist < shell.radius + player.radius) {
      shell.alive = false;
      spawnExplosion(player.position);
      eventBus.emit('player_hit');
      if (game.state === GAME_STATE.PLAYING) {
        // Brief invulnerability handled by respawn
        player.reset();
      }
      break;
    }
  }

  // Cleanup dead entities
  game.shells = game.shells.filter(s => {
    if (!s.alive) { s.removeFrom(sceneManager.scene); return false; }
    return true;
  });
  game.enemies = game.enemies.filter(e => {
    if (!e.alive) { e.removeFrom(sceneManager.scene); return false; }
    return true;
  });
  game.explosions = game.explosions.filter(x => {
    if (!x.alive) { x.removeFrom(sceneManager.scene); return false; }
    return true;
  });

  // Direction warning
  game.warning = getDirectionWarning();

  // Radar ping sound
  radarPingTimer -= delta;
  if (radarPingTimer <= 0) {
    radarPingTimer = 2;
    if (game.enemies.some(e => e.alive)) {
      audio.playRadarPing();
    }
  }

  // Warning beep for close enemies
  warningBeepTimer -= delta;
  if (warningBeepTimer <= 0 && game.warning) {
    let closestDist = Infinity;
    for (const enemy of game.enemies) {
      if (!enemy.alive) continue;
      const d = distance(enemy.position, player.position);
      if (d < closestDist) closestDist = d;
    }
    const proximity = 1 - Math.min(closestDist, 60) / 60;
    warningBeepTimer = 0.5 - proximity * 0.35;
    audio.playWarningBeep(proximity);
  }

  // UFO hum
  for (const enemy of game.enemies) {
    if (enemy.isUFO && enemy.alive) {
      const d = distance(enemy.position, player.position);
      if (d < 80) {
        // Periodic hum handled via timer already in UFO update
      }
    }
  }
}

// ---- Render ----

function render(delta) {
  // 3D scene
  postProcessing.render(delta);

  // 2D HUD overlay
  hud.clear();
  const ctx = hud.ctx;
  const w = hud.w;
  const h = hud.h;

  const state = game.state;

  if (state === GAME_STATE.TITLE) {
    titleScreen.render(ctx, w, h);
  } else if (state === GAME_STATE.PLAYING) {
    hud.render(game.getHUDState());
  } else if (state === GAME_STATE.GAME_OVER) {
    gameOverScreen.render(ctx, w, h, game.score);
  } else if (state === GAME_STATE.HIGH_SCORE) {
    highScoreScreen.render(ctx, w, h);
  }
}

// ---- Event listeners ----

eventBus.on('state_change', (state) => {
  if (state === GAME_STATE.GAME_OVER) {
    gameOverScreen.reset();
    audio.stopEngine();
  }
});

eventBus.on('extra_life', () => {
  audio.playExtraLife();
});

// ---- Resize handling ----

window.addEventListener('resize', () => {
  hud.resize();
  postProcessing.onResize();
  sceneManager.onResize();
});

// ---- Start ----

loop.start(update, render);
