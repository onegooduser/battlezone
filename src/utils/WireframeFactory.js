import * as THREE from 'three';
import { COLORS } from '../constants.js';

export function createWireframeMesh(geometry, color = COLORS.GREEN) {
  const edges = new THREE.EdgesGeometry(geometry);
  const material = new THREE.LineBasicMaterial({ color });
  const lineSegments = new THREE.LineSegments(edges, material);
  return lineSegments;
}

export function createWireframeGroup(geometry, color = COLORS.GREEN) {
  const group = new THREE.Group();
  const wireframe = createWireframeMesh(geometry, color);
  group.add(wireframe);
  return group;
}
