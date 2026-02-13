import * as THREE from 'three';
import { Entity } from './Entity.js';
import { COLORS } from '../constants.js';

export class Explosion extends Entity {
  constructor(position) {
    super();
    this.duration = 0.8;
    this.elapsed = 0;
    this.maxScale = 6;

    const geometry = new THREE.IcosahedronGeometry(1, 1);
    const edges = new THREE.EdgesGeometry(geometry);
    this.material = new THREE.LineBasicMaterial({
      color: COLORS.GREEN,
      transparent: true,
      opacity: 1,
    });
    this.mesh = new THREE.LineSegments(edges, this.material);
    this.group.add(this.mesh);

    this.group.position.copy(position);
  }

  update(delta) {
    this.elapsed += delta;
    const t = this.elapsed / this.duration;

    if (t >= 1) {
      this.alive = false;
      return;
    }

    const scale = 1 + t * this.maxScale;
    this.group.scale.setScalar(scale);
    this.material.opacity = 1 - t;
    this.group.rotation.x += delta * 3;
    this.group.rotation.y += delta * 5;
  }
}
