import * as THREE from 'three';
import { Entity } from './Entity.js';
import { ENEMY, COLORS } from '../constants.js';
import { createWireframeMesh } from '../utils/WireframeFactory.js';

export class UFO extends Entity {
  constructor(startPos, direction) {
    super();
    this.radius = ENEMY.UFO_RADIUS;
    this.hp = 1;
    this.speed = ENEMY.UFO_SPEED;
    this.scoreValue = ENEMY.UFO_SCORE;
    this.direction = direction.clone().normalize();
    this.isEnemy = true;
    this.isUFO = true;
    this.lifetime = 15;

    this.buildMesh();
    this.group.position.copy(startPos);
    this.group.position.y = ENEMY.UFO_HEIGHT;
  }

  buildMesh() {
    // Saucer shape — two cones
    const topGeo = new THREE.ConeGeometry(2.5, 1.2, 8);
    const top = createWireframeMesh(topGeo, COLORS.YELLOW);
    top.position.y = 0.6;
    this.group.add(top);

    const bottomGeo = new THREE.ConeGeometry(2.5, 0.8, 8);
    const bottom = createWireframeMesh(bottomGeo, COLORS.YELLOW);
    bottom.rotation.x = Math.PI;
    bottom.position.y = -0.4;
    this.group.add(bottom);

    // Ring
    const ringGeo = new THREE.TorusGeometry(3, 0.1, 4, 8);
    const ring = createWireframeMesh(ringGeo, COLORS.YELLOW);
    ring.rotation.x = Math.PI / 2;
    this.group.add(ring);
  }

  takeDamage() {
    this.hp--;
    if (this.hp <= 0) {
      this.alive = false;
    }
    return !this.alive;
  }

  update(delta) {
    this.group.position.addScaledVector(this.direction, this.speed * delta);
    this.group.rotation.y += delta * 2;
    this.lifetime -= delta;
    if (this.lifetime <= 0) {
      this.alive = false;
    }
  }
}
