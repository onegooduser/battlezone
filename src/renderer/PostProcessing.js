import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import * as THREE from 'three';
import { POST } from '../constants.js';

const ScanlineShader = {
  uniforms: {
    tDiffuse: { value: null },
    resolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
    time: { value: 0 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform vec2 resolution;
    uniform float time;
    varying vec2 vUv;

    void main() {
      vec4 color = texture2D(tDiffuse, vUv);

      // Scanlines
      float scanline = sin(vUv.y * resolution.y * 1.5) * 0.08;
      color.rgb -= scanline;

      // Vignette
      vec2 uv = vUv * 2.0 - 1.0;
      float vignette = 1.0 - dot(uv * 0.5, uv * 0.5);
      vignette = clamp(vignette, 0.0, 1.0);
      color.rgb *= vignette;

      gl_FragColor = color;
    }
  `,
};

export class PostProcessing {
  constructor(sceneManager) {
    this.composer = new EffectComposer(sceneManager.renderer);

    const renderPass = new RenderPass(sceneManager.scene, sceneManager.camera);
    this.composer.addPass(renderPass);

    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      POST.BLOOM_STRENGTH,
      POST.BLOOM_RADIUS,
      POST.BLOOM_THRESHOLD
    );
    this.composer.addPass(bloomPass);
    this.bloomPass = bloomPass;

    this.scanlinePass = new ShaderPass(ScanlineShader);
    this.composer.addPass(this.scanlinePass);

    const outputPass = new OutputPass();
    this.composer.addPass(outputPass);

    window.addEventListener('resize', () => this.onResize());
  }

  onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.composer.setSize(w, h);
    this.scanlinePass.uniforms.resolution.value.set(w, h);
  }

  render(delta) {
    this.scanlinePass.uniforms.time.value += delta;
    this.composer.render(delta);
  }
}
