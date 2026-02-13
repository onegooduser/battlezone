import * as THREE from 'three';
import { AI_STATE } from '../constants.js';
import { wrapAngle, distance } from '../utils/MathUtils.js';

export class AISystem {
  update(enemies, playerPos, obstacles, delta) {
    for (const enemy of enemies) {
      if (!enemy.alive || enemy.isUFO) continue;
      if (enemy.aiState === AI_STATE.SPAWNING) {
        enemy.update(delta);
        continue;
      }

      this.updateEnemy(enemy, playerPos, obstacles, delta);
    }
  }

  updateEnemy(enemy, playerPos, obstacles, delta) {
    const dist = distance(enemy.position, playerPos);

    // Determine desired angle to player
    const dx = playerPos.x - enemy.position.x;
    const dz = playerPos.z - enemy.position.z;
    const targetAngle = Math.atan2(dx, dz);
    const currentAngle = enemy.group.rotation.y;
    let angleDiff = wrapAngle(targetAngle - currentAngle);

    // State transitions
    if (enemy.aiState === AI_STATE.RETREATING) {
      enemy.retreatTimer -= delta;
      if (enemy.retreatTimer <= 0) {
        enemy.aiState = AI_STATE.PURSUING;
      }
    } else if (dist < 15 && Math.abs(angleDiff) < 0.3) {
      enemy.aiState = AI_STATE.FIRING;
    } else if (dist < 10) {
      // Too close, retreat
      enemy.aiState = AI_STATE.RETREATING;
      enemy.retreatTimer = 2;
    } else {
      enemy.aiState = AI_STATE.PURSUING;
    }

    // Behavior based on state
    switch (enemy.aiState) {
      case AI_STATE.PURSUING:
        this.pursue(enemy, angleDiff, obstacles, delta);
        break;
      case AI_STATE.FIRING:
        this.aim(enemy, angleDiff, delta);
        break;
      case AI_STATE.RETREATING:
        this.retreat(enemy, angleDiff, delta);
        break;
    }

    enemy.update(delta);
  }

  pursue(enemy, angleDiff, obstacles, delta) {
    // Turn toward player
    const turnAmount = Math.sign(angleDiff) * Math.min(Math.abs(angleDiff), enemy.turnSpeed * delta);
    enemy.group.rotation.y += turnAmount;

    // Move forward
    const dir = new THREE.Vector3(0, 0, 1);
    dir.applyQuaternion(enemy.group.quaternion);

    // Simple obstacle avoidance: check if moving forward would hit an obstacle
    const futurePos = enemy.position.clone().addScaledVector(dir, enemy.speed * delta * 3);
    let blocked = false;
    for (const obs of obstacles) {
      if (distance(futurePos, obs.position) < enemy.radius + obs.radius + 2) {
        blocked = true;
        break;
      }
    }

    if (blocked) {
      // Strafe around obstacle
      enemy.group.rotation.y += enemy.turnSpeed * delta * 2;
    } else {
      enemy.group.position.addScaledVector(dir, enemy.speed * delta);
    }
  }

  aim(enemy, angleDiff, delta) {
    const turnAmount = Math.sign(angleDiff) * Math.min(Math.abs(angleDiff), enemy.turnSpeed * delta * 1.5);
    enemy.group.rotation.y += turnAmount;
  }

  retreat(enemy, angleDiff, delta) {
    // Turn away and move
    const awayAngle = angleDiff + Math.PI;
    const turnAmount = Math.sign(awayAngle) * Math.min(Math.abs(wrapAngle(awayAngle)), enemy.turnSpeed * delta);
    enemy.group.rotation.y += turnAmount;

    const dir = new THREE.Vector3(0, 0, 1);
    dir.applyQuaternion(enemy.group.quaternion);
    enemy.group.position.addScaledVector(dir, enemy.speed * delta);
  }
}
