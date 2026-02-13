import * as THREE from 'three';
import { Entity } from './Entity.js';
import { PLAYER, COLORS } from '../constants.js';
import { createWireframeMesh } from '../utils/WireframeFactory.js';

export class PlayerTank extends Entity {
  constructor(camera) {
    super();
    this.camera = camera;
    this.radius = PLAYER.RADIUS;
    this.fireCooldown = 0;
    this.isMoving = false;

    // Attach camera to player group
    this.camera.position.set(0, PLAYER.HEIGHT, 0);
    this.group.add(this.camera);

    // Gun barrel (visible at bottom of view)
    const barrelGeo = new THREE.CylinderGeometry(0.08, 0.08, 3, 4);
    this.barrel = createWireframeMesh(barrelGeo, COLORS.GREEN);
    this.barrel.position.set(0, PLAYER.HEIGHT - 0.4, -1.8);
    this.barrel.rotation.x = Math.PI / 2;
    this.group.add(this.barrel);

    this.group.position.set(0, 0, 0);
  }

  update(delta, input) {
    this.isMoving = false;

    if (input.isDown('KeyW') || input.isDown('ArrowUp')) {
      const dir = new THREE.Vector3(0, 0, -1);
      dir.applyQuaternion(this.group.quaternion);
      this.group.position.addScaledVector(dir, PLAYER.MOVE_SPEED * delta);
      this.isMoving = true;
    }
    if (input.isDown('KeyS') || input.isDown('ArrowDown')) {
      const dir = new THREE.Vector3(0, 0, -1);
      dir.applyQuaternion(this.group.quaternion);
      this.group.position.addScaledVector(dir, -PLAYER.MOVE_SPEED * 0.6 * delta);
      this.isMoving = true;
    }
    if (input.isDown('KeyA') || input.isDown('ArrowLeft')) {
      this.group.rotation.y += PLAYER.TURN_SPEED * delta;
    }
    if (input.isDown('KeyD') || input.isDown('ArrowRight')) {
      this.group.rotation.y -= PLAYER.TURN_SPEED * delta;
    }

    if (this.fireCooldown > 0) {
      this.fireCooldown -= delta;
    }
  }

  canFire() {
    return this.fireCooldown <= 0;
  }

  fire() {
    this.fireCooldown = PLAYER.FIRE_COOLDOWN;
    const direction = new THREE.Vector3(0, 0, -1);
    direction.applyQuaternion(this.group.quaternion);
    const origin = this.group.position.clone();
    origin.y = PLAYER.HEIGHT;
    return { origin, direction };
  }

  reset() {
    this.group.position.set(0, 0, 0);
    this.group.rotation.set(0, 0, 0);
    this.fireCooldown = 0;
    this.alive = true;
  }
}
