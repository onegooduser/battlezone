import * as THREE from 'three';
import { COLORS, WORLD } from '../constants.js';

export class Terrain {
  constructor() {
    this.mesh = this.createGrid();
  }

  createGrid() {
    const grid = new THREE.GridHelper(
      WORLD.GRID_SIZE,
      WORLD.GRID_DIVISIONS,
      COLORS.DARK_GREEN,
      COLORS.DARK_GREEN
    );
    grid.position.y = 0;
    return grid;
  }

  addTo(scene) {
    scene.add(this.mesh);
  }
}
