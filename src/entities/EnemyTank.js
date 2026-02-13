import * as THREE from 'three';
import { Entity } from './Entity.js';
import { ENEMY, COLORS, AI_STATE } from '../constants.js';
import { createWireframeMesh } from '../utils/WireframeFactory.js';

export class EnemyTank extends Entity {
  constructor(position) {
    super();
    this.radius = ENEMY.TANK_RADIUS;
    this.hp = ENEMY.TANK_HP;
    this.speed = ENEMY.TANK_SPEED;
    this.turnSpeed = ENEMY.TANK_TURN_SPEED;
    this.fireCooldown = ENEMY.TANK_FIRE_COOLDOWN;
    this.fireTimer = this.fireCooldown;
    this.scoreValue = ENEMY.TANK_SCORE;
    this.aiState = AI_STATE.SPAWNING;
    this.spawnTimer = 1.5;
    this.retreatTimer = 0;
    this.isEnemy = true;
    this.isUFO = false;

    this.buildMesh();
    this.group.position.copy(position);
    this.group.position.y = 0;
  }

  buildMesh() {
    // Body — flattened box
    const bodyGeo = new THREE.BoxGeometry(4, 1.5, 5);
    const body = createWireframeMesh(bodyGeo, COLORS.GREEN);
    body.position.y = 1.2;
    this.group.add(body);

    // Turret
    const turretGeo = new THREE.BoxGeometry(2.5, 1, 3);
    const turret = createWireframeMesh(turretGeo, COLORS.GREEN);
    turret.position.y = 2.2;
    this.group.add(turret);

    // Barrel
    const barrelGeo = new THREE.CylinderGeometry(0.15, 0.15, 3, 4);
    const barrel = createWireframeMesh(barrelGeo, COLORS.GREEN);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 2.2, -3);
    this.group.add(barrel);
  }

  takeDamage() {
    this.hp--;
    if (this.hp <= 0) {
      this.alive = false;
    }
    return !this.alive;
  }

  update(delta) {
    if (this.aiState === AI_STATE.SPAWNING) {
      this.spawnTimer -= delta;
      if (this.spawnTimer <= 0) {
        this.aiState = AI_STATE.PURSUING;
      }
    }
    this.fireTimer -= delta;
  }

  canFire() {
    return this.fireTimer <= 0 && this.aiState === AI_STATE.FIRING;
  }

  fire() {
    this.fireTimer = this.fireCooldown;
    const direction = new THREE.Vector3(0, 0, 1);
    direction.applyQuaternion(this.group.quaternion);
    const origin = this.group.position.clone();
    origin.y = 2.2;
    return { origin, direction };
  }
}
