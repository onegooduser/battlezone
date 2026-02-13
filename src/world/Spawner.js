import * as THREE from 'three';
import { ENEMY, OBSTACLE, DIFFICULTY } from '../constants.js';
import { EnemyTank } from '../entities/EnemyTank.js';
import { SuperTank } from '../entities/SuperTank.js';
import { UFO } from '../entities/UFO.js';
import { Obstacle } from '../entities/Obstacle.js';
import { randomRange } from '../utils/MathUtils.js';

export class Spawner {
  constructor() {
    this.spawnTimer = 3;
    this.ufoTimer = 30;
    this.killCount = 0;
  }

  reset() {
    this.spawnTimer = 3;
    this.ufoTimer = 30;
    this.killCount = 0;
  }

  createObstacles() {
    const obstacles = [];
    for (let i = 0; i < OBSTACLE.COUNT; i++) {
      const angle = (i / OBSTACLE.COUNT) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
      const dist = OBSTACLE.PLACE_RADIUS * (0.4 + Math.random() * 0.6);
      const pos = new THREE.Vector3(
        Math.sin(angle) * dist,
        0,
        Math.cos(angle) * dist
      );
      const type = Math.random() > 0.5 ? 'pyramid' : 'cube';
      const size = OBSTACLE.MIN_SIZE + Math.random() * (OBSTACLE.MAX_SIZE - OBSTACLE.MIN_SIZE);
      obstacles.push(new Obstacle(pos, type, size));
    }
    return obstacles;
  }

  getSpawnPosition(playerPos) {
    const angle = Math.random() * Math.PI * 2;
    const dist = randomRange(ENEMY.SPAWN_DISTANCE_MIN, ENEMY.SPAWN_DISTANCE_MAX);
    return new THREE.Vector3(
      playerPos.x + Math.sin(angle) * dist,
      0,
      playerPos.z + Math.cos(angle) * dist
    );
  }

  update(delta, score, enemyCount, playerPos) {
    const spawns = [];

    // Enemy spawn timer
    const interval = Math.max(
      DIFFICULTY.MIN_SPAWN_INTERVAL,
      DIFFICULTY.BASE_SPAWN_INTERVAL - this.killCount * DIFFICULTY.SPAWN_INTERVAL_DECREASE
    );
    this.spawnTimer -= delta;

    if (this.spawnTimer <= 0 && enemyCount < ENEMY.MAX_ENEMIES) {
      this.spawnTimer = interval;
      const pos = this.getSpawnPosition(playerPos);

      if (score >= DIFFICULTY.SUPER_TANK_SCORE && Math.random() < 0.3) {
        spawns.push(new SuperTank(pos));
      } else {
        spawns.push(new EnemyTank(pos));
      }
    }

    // UFO spawn
    if (score >= DIFFICULTY.UFO_SCORE) {
      this.ufoTimer -= delta;
      if (this.ufoTimer <= 0) {
        this.ufoTimer = 20 + Math.random() * 20;
        const side = Math.random() > 0.5 ? 1 : -1;
        const startPos = new THREE.Vector3(
          playerPos.x + side * 100,
          ENEMY.UFO_HEIGHT,
          playerPos.z + (Math.random() - 0.5) * 50
        );
        const dir = new THREE.Vector3(-side, 0, (Math.random() - 0.5) * 0.5);
        spawns.push(new UFO(startPos, dir));
      }
    }

    return spawns;
  }

  onEnemyKilled() {
    this.killCount++;
  }
}
