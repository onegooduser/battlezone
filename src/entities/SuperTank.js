import * as THREE from 'three';
import { Entity } from './Entity.js';
import { ENEMY, COLORS, AI_STATE } from '../constants.js';
import { createWireframeMesh } from '../utils/WireframeFactory.js';

export class SuperTank extends Entity {
  constructor(position) {
    super();
    this.radius = ENEMY.SUPER_RADIUS;
    this.hp = ENEMY.SUPER_HP;
    this.speed = ENEMY.SUPER_SPEED;
    this.turnSpeed = ENEMY.SUPER_TURN_SPEED;
    this.fireCooldown = ENEMY.SUPER_FIRE_COOLDOWN;
    this.fireTimer = this.fireCooldown;
    this.scoreValue = ENEMY.SUPER_SCORE;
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
    // Heavier body
    const bodyGeo = new THREE.BoxGeometry(5, 2, 6);
    const body = createWireframeMesh(bodyGeo, COLORS.YELLOW);
    body.position.y = 1.5;
    this.group.add(body);

    // Double turret
    const turretGeo = new THREE.BoxGeometry(3, 1.2, 3.5);
    const turret = createWireframeMesh(turretGeo, COLORS.YELLOW);
    turret.position.y = 2.8;
    this.group.add(turret);

    // Dual barrels
    for (const xOff of [-0.5, 0.5]) {
      const barrelGeo = new THREE.CylinderGeometry(0.15, 0.15, 3.5, 4);
      const barrel = createWireframeMesh(barrelGeo, COLORS.YELLOW);
      barrel.rotation.x = Math.PI / 2;
      barrel.position.set(xOff, 2.8, -3.5);
      this.group.add(barrel);
    }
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
    origin.y = 2.8;
    return { origin, direction };
  }
}
