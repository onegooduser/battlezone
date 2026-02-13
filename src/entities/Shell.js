import * as THREE from 'three';
import { Entity } from './Entity.js';
import { SHELL, COLORS } from '../constants.js';
import { createWireframeMesh } from '../utils/WireframeFactory.js';

export class Shell extends Entity {
  constructor(origin, direction, isEnemy = false) {
    super();
    this.radius = SHELL.RADIUS;
    this.direction = direction.clone().normalize();
    this.speed = SHELL.SPEED;
    this.lifetime = SHELL.LIFETIME;
    this.isEnemy = isEnemy;
    this.previousPosition = origin.clone();

    const geo = new THREE.SphereGeometry(0.15, 4, 4);
    const color = isEnemy ? COLORS.RED : COLORS.GREEN;
    const mesh = createWireframeMesh(geo, color);
    this.group.add(mesh);

    this.group.position.copy(origin);
  }

  update(delta) {
    this.previousPosition.copy(this.group.position);
    this.group.position.addScaledVector(this.direction, this.speed * delta);
    this.lifetime -= delta;
    if (this.lifetime <= 0) {
      this.alive = false;
    }
  }
}
