import * as T from 'three';
import { side, studio } from '../lighting.ts';
import { frontFit } from './fit.ts';
import type { Parts } from '../renderer.ts';
import { exteriorGeometry } from './index.ts';
import { finishes, type Finish } from './geometry.ts';

// Paint, glass and brightwork need different coverage at the same slider
// setting. Grazing angles retain a stronger outline to show the silhouette.
const surfaces: Record<Finish, [number, number, number]> = {
  paint: [0x8bcbd0, 0.49, 1],
  glass: [0x2e5364, 0.48, 0.54],
  trim: [0x20343e, 0.26, 1.35],
  bright: [0xd6f6f2, 0.48, 2.4],
  rubber: [0x26373e, 0.13, 1.56],
  alloy: [0xcce3e9, 0.55, 2.45],
  light: [0xe8ffff, 0.08, 4.2],
  red: [0xf46561, 0.12, 2.5],
  seam: [0x142a33, 0.12, 2.25],
};
export function exteriorAtlas() {
  const pixels = studio(finishes.map((k) => [surfaces[k][0], surfaces[k][1]]));
  finishes.forEach((f, i) => {
    const weight = surfaces[f][2];
    for (let y = 0; y < side; y++)
      for (let x = 0; x < side; x++) {
        const radius = (((x + 0.5) * 2) / side - 1) ** 2 + (((y + 0.5) * 2) / side - 1) ** 2;
        const rim = Math.min(1, radius) ** 5;
        const k = 4 * ((i * side + y) * side + x);
        const shine = f === 'glass' || f === 'paint' ? rim * 0.54 : 0;
        for (let j = 0; j < 3; j++) pixels[k + j] += Math.round((255 - pixels[k + j]) * shine);
        pixels[k + 3] = Math.min(255, Math.round(51 * (weight + rim * 1.35)));
      }
  });
  return pixels;
}

export function exterior() {
  const geometry = exteriorGeometry(),
    atlas = exteriorAtlas();
  const texture = new T.DataTexture(atlas, side, side * finishes.length, T.RGBAFormat);
  texture.magFilter = texture.minFilter = T.LinearFilter;
  texture.needsUpdate = true;
  const opacity = { value: 0 };
  const vertexShader = `
    attribute float finish;
    varying float style;
    varying vec3 n;
    void main(){
      style=finish;
      n=normalMatrix*normal;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      gl_Position.z/=3.;
    }`;
  // Resolve only the closest sheet before blending. This keeps the far
  // wheels and hidden door seams from stacking up through the cabin.
  const scene = new T.Scene();
  const depth = new T.ShaderMaterial({
    vertexShader,
    side: T.DoubleSide,
    colorWrite: false,
    fragmentShader: 'void main(){gl_FragColor=vec4(0.);}',
  });
  const skin = new T.ShaderMaterial({
    vertexShader,
    side: T.DoubleSide,
    transparent: true,
    forceSinglePass: true,
    depthWrite: false,
    depthFunc: T.EqualDepth,
    uniforms: { tex: { value: texture }, amount: opacity },
    fragmentShader: `
    varying float style;
    varying vec3 n;
    uniform sampler2D tex;
    uniform float amount;
    void main(){
      vec2 uv=normalize(n).xy*(n.z<0.?-.496:.496)+.5;
      vec4 c=texture2D(tex,vec2(uv.x,(uv.y+style)/${finishes.length}.));
      float w=5.*c.a;
      gl_FragColor=vec4(c.rgb,amount*w/(1.+amount*(w-1.)));
    }`,
  });
  const mesh = new T.Mesh(geometry, skin);
  scene.add(new T.Mesh(geometry, depth), mesh);
  function draw(renderer: T.WebGLRenderer, camera: T.OrthographicCamera) {
    if (opacity.value <= 0) return;
    const auto = renderer.autoClear;
    renderer.autoClear = false;
    try {
      renderer.render(scene, camera);
    } finally {
      renderer.autoClear = auto;
    }
  }
  let adjust: ReturnType<typeof frontFit> | undefined;
  function fit(parts: Parts, coverage: number) {
    if (coverage) adjust ??= frontFit(parts);
    adjust?.(coverage);
  }
  return { draw, opacity, mesh, atlas, fit };
}
export type Exterior = ReturnType<typeof exterior>;
