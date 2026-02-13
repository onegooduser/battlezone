import * as THREE from 'three';

export class Entity {
  constructor() {
    this.group = new THREE.Group();
    this.alive = true;
    this.radius = 1;
    this.velocity = new THREE.Vector3();
  }

  get position() {
    return this.group.position;
  }

  get rotation() {
    return this.group.rotation;
  }

  update(delta) {
    // Override in subclasses
  }

  destroy() {
    this.alive = false;
  }

  addTo(scene) {
    scene.add(this.group);
  }

  removeFrom(scene) {
    scene.remove(this.group);
  }
}
