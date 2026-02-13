import * as THREE from 'three';
import { Entity } from './Entity.js';
import { COLORS } from '../constants.js';
import { createWireframeMesh } from '../utils/WireframeFactory.js';

export class Obstacle extends Entity {
  constructor(position, type = 'pyramid', size = 4) {
    super();
    this.radius = size * 0.8;
    this.isObstacle = true;

    let geometry;
    if (type === 'pyramid') {
      geometry = new THREE.ConeGeometry(size, size * 1.5, 4);
    } else {
      geometry = new THREE.BoxGeometry(size, size, size);
    }

    const mesh = createWireframeMesh(geometry, COLORS.GREEN);
    if (type === 'pyramid') {
      mesh.position.y = size * 0.75;
    } else {
      mesh.position.y = size / 2;
    }
    this.group.add(mesh);

    this.group.position.set(position.x, 0, position.z);
  }

  update() {
    // Static — no update needed
  }
}
