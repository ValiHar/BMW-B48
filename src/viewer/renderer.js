import * as T from 'three';
import { side, nmat, studio } from './lighting.js';
import { decodeGeometry } from './decode.js';
import { raster } from './raster.js';
export async function makeView(canvas) {
  const zip = Uint8Array.from(atob(document.getElementById('geometry').textContent.trim()), (c) =>
    c.charCodeAt(0),
  );
  const bytes = new DataView(
    await new Response(new Blob([zip]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),
  );
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 12000),
    scene = new T.Scene(),
    atlas = studio(),
    parts = {},
    ray = new T.Raycaster();
  const tex = new T.DataTexture(atlas, side, side * nmat, T.RGBAFormat);
  tex.magFilter = T.LinearFilter;
  tex.minFilter = T.LinearFilter;
  tex.needsUpdate = true;

  for (const [id, g] of Object.entries(decodeGeometry(bytes))) {
    let mat = new T.ShaderMaterial({
      uniforms: { atlas: { value: tex }, emph: { value: 0 } },
      vertexShader: `
    attribute float finish,ao;
    varying vec3 vN;varying float vF,vA;
    void main(){vF=finish;vA=ao;vN=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
   `,
      fragmentShader: `
    varying vec3 vN;varying float vF,vA; uniform sampler2D atlas;uniform float emph;
    void main(){
      vec2 uv=normalize(vN).xy*.496+.5;uv.y=(uv.y+vF)/${nmat}.;
      vec3 c=texture2D(atlas,uv).rgb*(vA*.91+.09);
      if(emph>0.)c=mix(c,vec3(1.,.345,.065)*(.28+c.r*.86),emph);
      if(emph<0.)c=mix(c,vec3(.895,.91,.93),-emph);
      gl_FragColor=vec4(c,1.);
    }`,
    });
    let mesh = new T.Mesh(g, mat);
    mesh.name = id;
    scene.add(mesh);
    parts[id] = mesh;
  }
  let renderer, ctx;
  const options = { antialias: true, alpha: true, powerPreference: 'high-performance' };
  const gl = canvas.getContext('webgl2', options);
  if (gl) renderer = new T.WebGLRenderer({ canvas, context: gl, ...options });
  else ctx = canvas.getContext('2d', { alpha: true });
  let w = 1,
    h = 1;
  function render(width, height, moving = false) {
    let ratio = renderer
      ? Math.min(2.2, Math.max(1.35, window.devicePixelRatio || 1))
      : Math.min(moving ? 0.8 : 2, Math.sqrt((moving ? 650000 : 3100000) / (width * height)));
    let pw = Math.floor(width * ratio),
      ph = Math.floor(height * ratio);
    if (w !== pw || h !== ph) {
      w = pw;
      h = ph;
      if (renderer) renderer.setSize(w, h, false);
      else {
        canvas.width = w;
        canvas.height = h;
      }
    }
    scene.updateMatrixWorld(true);
    if (renderer) renderer.render(scene, camera);
    else raster(ctx, scene, camera, atlas, w, h);
  }
  function pick(x, y) {
    ray.setFromCamera({ x: x * 2 - 1, y: 1 - y * 2 }, camera);
    return ray.intersectObjects(
      scene.children.filter((o) => o.visible),
      false,
    )[0]?.object.name;
  }
  return { parts, camera, pick, render };
}
