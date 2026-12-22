import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RenderPixelatedPass } from "three/addons/postprocessing/RenderPixelatedPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";

/* Snaps the graded image to a small palette, dithered on the big-pixel grid. */
const PaletteShader = {
  name: "PaletteShader",
  uniforms: {
    tDiffuse: { value: null },
    pixelSize: { value: 4 },
    levels: { value: 14 },
    dither: { value: 0.9 },
    saturation: { value: 1.12 },
    contrast: { value: 1.06 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float pixelSize;
    uniform float levels;
    uniform float dither;
    uniform float saturation;
    uniform float contrast;
    varying vec2 vUv;
    float bayer2(vec2 a) { a = floor(a); return fract(a.x * 0.5 + a.y * a.y * 0.75); }
    float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
    void main() {
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      c = (c - 0.5) * contrast + 0.5;
      c = mix(vec3(dot(c, vec3(0.299, 0.587, 0.114))), c, saturation);
      vec2 cell = floor(gl_FragCoord.xy / pixelSize);
      c += (bayer4(cell) - 0.5) * dither / levels;
      c = floor(clamp(c, 0.0, 1.0) * levels + 0.5) / levels;
      gl_FragColor = vec4(c, 1.0);
    }
  `,
};

export function make_pixel_pipeline(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.OrthographicCamera,
  pixel_size: number,
) {
  const composer = new EffectComposer(renderer);
  const pixels = new RenderPixelatedPass(pixel_size, scene, camera, {
    normalEdgeStrength: 0.22,
    depthEdgeStrength: 0.38,
  });
  const palette = new ShaderPass(PaletteShader);
  const set_pixel_size = (size: number) => {
    pixels.setPixelSize(size);
    const uniform = palette.uniforms["pixelSize"];
    if (uniform) uniform.value = size;
  };
  set_pixel_size(pixel_size);
  composer.addPass(pixels);
  composer.addPass(new OutputPass());
  composer.addPass(palette);
  return { composer, set_pixel_size };
}
