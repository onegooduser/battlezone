import { distance, distance3D } from '../utils/MathUtils.js';

export class CollisionSystem {
  checkSphereCollision(a, b) {
    const dist = distance(a.position, b.position);
    return dist < a.radius + b.radius;
  }

  // Swept sphere check for fast-moving shells
  checkSweptSphere(shell, target, delta) {
    // Check current position
    if (this.checkSphereCollision(shell, target)) return true;

    // Check intermediate positions along the shell's path
    const dx = shell.position.x - shell.previousPosition.x;
    const dz = shell.position.z - shell.previousPosition.z;
    const travelDist = Math.sqrt(dx * dx + dz * dz);
    const combinedRadius = shell.radius + target.radius;

    if (travelDist <= combinedRadius) return false;

    const steps = Math.ceil(travelDist / combinedRadius);
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const testX = shell.previousPosition.x + dx * t;
      const testZ = shell.previousPosition.z + dz * t;
      const testDist = Math.sqrt(
        (testX - target.position.x) ** 2 +
        (testZ - target.position.z) ** 2
      );
      if (testDist < combinedRadius) return true;
    }

    return false;
  }

  // Check shell against entity, using swept sphere for better accuracy
  shellHitsEntity(shell, entity, delta) {
    // For UFOs, check 3D distance
    if (entity.isUFO) {
      const d = distance3D(shell.position, entity.position);
      return d < shell.radius + entity.radius;
    }
    return this.checkSweptSphere(shell, entity, delta);
  }

  // Push player away from obstacle
  resolvePlayerObstacle(player, obstacle) {
    const dx = player.position.x - obstacle.position.x;
    const dz = player.position.z - obstacle.position.z;
    const dist = Math.sqrt(dx * dx + dz * dz);
    const minDist = player.radius + obstacle.radius;

    if (dist < minDist && dist > 0) {
      const pushX = (dx / dist) * (minDist - dist);
      const pushZ = (dz / dist) * (minDist - dist);
      player.position.x += pushX;
      player.position.z += pushZ;
      return true;
    }
    return false;
  }
}
