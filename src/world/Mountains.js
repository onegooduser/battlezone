import * as THREE from 'three';
import { COLORS, WORLD } from '../constants.js';

export class Mountains {
  constructor() {
    this.group = new THREE.Group();
    this.createMountainRange();
    this.createVolcano();
  }

  createMountainRange() {
    const count = WORLD.MOUNTAIN_COUNT;
    const radius = WORLD.MOUNTAIN_RADIUS;

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const height = WORLD.MOUNTAIN_MIN_HEIGHT +
        Math.random() * (WORLD.MOUNTAIN_MAX_HEIGHT - WORLD.MOUNTAIN_MIN_HEIGHT);
      const width = 8 + Math.random() * 12;

      const geometry = new THREE.ConeGeometry(width, height, 4);
      const edges = new THREE.EdgesGeometry(geometry);
      const material = new THREE.LineBasicMaterial({ color: COLORS.GREEN });
      const mountain = new THREE.LineSegments(edges, material);

      const offset = (Math.random() - 0.5) * 30;
      mountain.position.set(
        Math.sin(angle) * (radius + offset),
        height / 2,
        Math.cos(angle) * (radius + offset)
      );
      mountain.rotation.y = Math.random() * Math.PI;

      this.group.add(mountain);
    }
  }

  createVolcano() {
    const radius = WORLD.MOUNTAIN_RADIUS;
    const height = WORLD.VOLCANO_HEIGHT;

    // Main cone
    const coneGeo = new THREE.ConeGeometry(20, height, 6);
    const coneEdges = new THREE.EdgesGeometry(coneGeo);
    const coneMat = new THREE.LineBasicMaterial({ color: COLORS.GREEN });
    const cone = new THREE.LineSegments(coneEdges, coneMat);
    cone.position.set(0, height / 2, -radius);

    // Crater ring at top
    const craterGeo = new THREE.RingGeometry(5, 8, 6);
    const craterEdges = new THREE.EdgesGeometry(craterGeo);
    const craterMat = new THREE.LineBasicMaterial({ color: COLORS.GREEN });
    const crater = new THREE.LineSegments(craterEdges, craterMat);
    crater.position.set(0, height, -radius);
    crater.rotation.x = -Math.PI / 2;

    this.group.add(cone);
    this.group.add(crater);
  }

  addTo(scene) {
    scene.add(this.group);
  }
}
