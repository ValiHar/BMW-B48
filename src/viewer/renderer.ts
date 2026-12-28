import { meshIds } from '../catalog/index.ts';
import type { Surface } from './surface.ts';
import { materials } from '../model/materials.ts';
import * as T from 'three';
import { side, nmat, studio } from './lighting.ts';
import { decodeGeometry } from './decode.ts';
import { exterior } from './exterior/render.ts';
import { raster } from './raster.ts';
export type Parts = Record<string, T.Mesh<T.BufferGeometry, T.ShaderMaterial>>;
const finishIndex = (key: keyof typeof materials) => Object.keys(materials).indexOf(key);
export async function makeView(canvas: HTMLCanvasElement) {
  const zip = Uint8Array.from(atob(document.getElementById('geometry')!.textContent.trim()), (c) =>
    c.charCodeAt(0),
  );
  const bytes = new DataView(
    await new Response(new Blob([zip]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),
  );
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 12000),
    scene = new T.Scene(),
    atlas = studio(),
    parts: Parts = {},
    ray = new T.Raycaster();
  const tex = new T.DataTexture(atlas, side, side * nmat, T.RGBAFormat);
  tex.magFilter = T.LinearFilter;
  tex.minFilter = T.LinearFilter;
  tex.needsUpdate = true;

  const shell = exterior();
  const picking = { value: false };
  const geometries = decodeGeometry(bytes);
  for (const [i, id] of meshIds.entries()) {
    const g = geometries[id];
    let mat = new T.ShaderMaterial({
      uniforms: {
        atlas: { value: tex },
        emph: { value: 0 },
        layer: { value: 0 },
        opacity: { value: 1 },
        picking,
        code: { value: i + 1 },
        tint: { value: new T.Vector3() },
      },
      vertexShader: `
    attribute float finish,ao;
    uniform float layer;
    varying vec3 vN, vLocal;varying float vF,vA;
    void main(){
      vLocal=position;vF=finish;vA=ao;vN=normalMatrix*normal;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      // Separate depth ranges for the reference housing, model and selection.
      gl_Position.z=(gl_Position.z-2.*layer*gl_Position.w)/3.;
    }
   `,
      fragmentShader: `
    varying vec3 vN, vLocal;varying float vF,vA; uniform sampler2D atlas;uniform float emph,code,layer,opacity;uniform bool picking;uniform vec3 tint;
    // Ordered coverage changes once per pixel, regardless of how many
    // overlapping skins or small components are fading past that pixel.
    float bayer(vec2 p){
      vec2 b=mod(floor(p),2.);
      return 2.*abs(b.x-b.y)+b.y;
    }
    void main(){
      if(picking) {
        if(layer<0. || opacity<1.) discard;
        gl_FragColor=vec4(mod(code,256.0)/255.0,floor(code/256.0)/255.0,0.,1.);
        return;
      }
      if(layer>=0. && opacity<1.){
        vec2 p=gl_FragCoord.xy;
        if(opacity*64.<16.*bayer(p)+4.*bayer(p*.5)+bayer(p*.25)+.5) discard;
      }
      vec2 uv=normalize(vN).xy*.496+.5;uv.y=(uv.y+vF)/${nmat}.;
      vec3 c=texture2D(atlas,uv).rgb*(vA*.91+.09);
      // Anchor grain to the casting, keeping the machined faces smooth.
      float grit = abs(vF-${finishIndex('cast')}.)<.1 ? .092 :
        abs(vF-${finishIndex('trimEdge')}.)<.1 ? .19 :
        abs(vF-${finishIndex('trim')}.)<.1 ? .10 :
        abs(vF-${finishIndex('foam')}.)<.1 ? .24 : 0.;
      if(grit>0.){
        vec3 p=fract(floor(vLocal*3.)*.1031);
        p+=dot(p,p.yzx+33.33);
        c*=1.+(fract((p.x+p.y)*p.z)-.5)*grit;
      }
      if(layer<0.){
        gl_FragColor=vec4((vec3(.11,.18,.19)+.54*c)*opacity,opacity);
        return;
      }
      if(tint.x>0.)c=mix(c,tint*(.27+dot(c,vec3(.3,.55,.15))*.96),.76);
      if(emph>0.)c=mix(c,vec3(.52,1.,.87)*(.53+c.r*.69),emph);
      if(emph<0.)c=mix(c,vec3(.07,.135,.137),-emph);
      gl_FragColor=vec4(c,1.);
    }`,
    });
    let mesh = new T.Mesh(g, mat);
    mesh.name = id;
    scene.add(mesh);
    parts[id] = mesh;
  }
  let softwareSurface: Surface | undefined;
  let renderer: T.WebGLRenderer | undefined,
    ctx: CanvasRenderingContext2D | null = null;
  const options: WebGLContextAttributes = {
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  };
  const gl = canvas.getContext('webgl2', options);
  if (gl) renderer = new T.WebGLRenderer({ canvas, context: gl, ...options });
  else ctx = canvas.getContext('2d', { alpha: true });
  let w = 1,
    h = 1;
  function render(width: number, height: number, moving = false) {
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
    if (renderer) {
      renderer.render(scene, camera);
      shell.draw(renderer, camera);
    } else if (ctx) softwareSurface = raster(ctx, scene, camera, atlas, w, h, shell);
    else throw Error('Rendering unavailable');
  }
  // Use the same geometry, camera and depth testing for the visible model
  // and a small ID image. Read it only after motion stops, never on hover.
  let target: T.WebGLRenderTarget | undefined;
  let pixels = new Uint8Array();
  function surface(): Surface {
    if (!renderer) return softwareSurface!;
    const scale = Math.min(1, 880 / Math.max(canvas.clientWidth, canvas.clientHeight));
    const width = Math.ceil(canvas.clientWidth * scale),
      height = Math.ceil(canvas.clientHeight * scale);
    target ??= new T.WebGLRenderTarget(width, height);
    target.setSize(width, height);
    if (pixels.length !== 4 * width * height) pixels = new Uint8Array(4 * width * height);
    picking.value = true;
    try {
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      renderer.readRenderTargetPixels(target, 0, 0, width, height, pixels);
    } finally {
      picking.value = false;
      renderer.setRenderTarget(null);
    }
    const owner = new Uint16Array(width * height);
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        const i = 4 * ((height - 1 - y) * width + x);
        owner[y * width + x] = pixels[i] + 256 * pixels[i + 1];
      }
    return { width, height, owner };
  }
  const pointer = new T.Vector2();
  function pick(x: number, y: number) {
    ray.setFromCamera(pointer.set(x * 2 - 1, 1 - y * 2), camera);
    const layer = (name: string) => parts[name].material.uniforms.layer.value as number;
    const hits = ray.intersectObjects(
      scene.children.filter(
        (o) => o.visible && layer(o.name) >= 0 && parts[o.name].material.uniforms.opacity.value === 1,
      ),
      false,
    );
    return (hits.find((hit) => layer(hit.object.name) > 0) ?? hits[0])?.object.name;
  }
  return { parts, camera, pick, render, surface, shell };
}
