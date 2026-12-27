import * as T from 'three';
import {materials,ids} from './model.js';
const side=192,nmat=Object.keys(materials).length;
const N=T.Vector3, clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
function studio(){
 // Procedural matcaps in display RGB: broad overhead panels, vertical light strips,
 // an underlit rim, and a warm bounce coming from the left.
 const pixels=new Uint8Array(side*side*nmat*4);
 const lob=(v,r)=>Math.exp(-v*v/(r*r)), glow=(v,k)=>Math.pow(Math.max(0,v),k);
 for(let j=0;j<side;j++)for(let i=0;i<side;i++){
   let x=2*(i+.5)/side-1,y=2*(j+.5)/side-1,z=Math.sqrt(Math.max(0,1-x*x-y*y));
   let rx=2*z*x,ry=2*z*y,rz=2*z*z-1;
   let key=Math.max(0,-.52*x+.76*y+.39*z),fill=Math.max(0,.84*x+.45*y+.28*z);
   let sky=.42+.54*key+.25*fill+.16*z+.12*y;
   let vertical=glow(.82*rx+.35*ry+.45*rz,9),shine=glow(-.57*rx+.72*ry+.39*rz,9);
   let edge=glow(1-z,3),v=ry+.2*rx;
   let env=.44+.28*ry+.1*rz-.31*lob(v+.34,.284)+.31*lob(v-.84,.18)+.78*lob(v-.31,.13)*(.67-.29*rx)+.61*lob(v+.86,.098)+.37*lob(rx+.91,.066)+.69*lob(rx-.94,.062);
   let k=((j*side+i)*4);
   for(let [c,met] of Object.values(materials)){
     let d=sky*(1-met)+env*met;
     let hi=(.065+met*.77)*(vertical*.82+shine)+edge*(.24+met*.31)+.16*glow(.7*x+.69*y+.17*z,13);
     pixels[k]=clamp((c>>>16)*d+hi*255+5*key,0,255);
     pixels[k+1]=clamp(((c>>>8)&255)*d+hi*255+1,0,255);
     pixels[k+2]=clamp((c&255)*d+hi*252+5*fill,0,255);pixels[k+3]=255;k+=4*side*side;
   }
 }
 return pixels
}
export async function makeView(canvas){
 const zip=Uint8Array.from(atob(document.getElementById('geometry').textContent.trim()),c=>c.charCodeAt(0));
 const bytes=new DataView(await new Response(new Blob([zip]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
 let idx=0;
 const read=(n,step)=>{let o=idx;idx+=n*step;return o};
 const camera=new T.OrthographicCamera(-1,1,1,-1,.1,12000),scene=new T.Scene(),atlas=studio(),parts={},ray=new T.Raycaster();
 const tex=new T.DataTexture(atlas,side,side*nmat,T.RGBAFormat);
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearFilter;tex.needsUpdate=true;
 for(let id of ids){
   let n=bytes.getUint32(read(1,4),true),t=bytes.getUint32(read(1,4),true);
   let pos=new Float32Array(n*3),nor=new Float32Array(n*3),ind=new Uint32Array(t);
   for(let j=0;j<3;j++){
     let sum=0;
     for(let i=0;i<n;i++){sum+=bytes.getInt32(read(1,4),true);pos[i*3+j]=sum/64}
     for(let i=0;i<n;i++)nor[i*3+j]=bytes.getInt8(read(1,1))/127;
   }
   const mt=new Uint8Array(bytes.buffer,read(n,1),n),ao=new Uint8Array(bytes.buffer,read(n,1),n);
   for(let i=0,last=0;i<t;i++){last=(last+bytes.getInt32(read(1,4),true));ind[i]=last}
   if(!n||!t||t%3||ind.some(k=>k>=n))throw Error("Geometrie "+id);
   let g=new T.BufferGeometry();
   g.setAttribute('position',new T.BufferAttribute(pos,3));
   g.setAttribute('normal',new T.BufferAttribute(nor,3));
   g.setAttribute('finish',new T.BufferAttribute(mt,1));g.setAttribute('ao',new T.BufferAttribute(ao,1,true));
   g.setIndex(new T.BufferAttribute(ind,1));g.computeBoundingBox();g.computeBoundingSphere();
   let mat=new T.ShaderMaterial({uniforms:{atlas:{value:tex},emph:{value:0}},vertexShader:`
    attribute float finish,ao;
    varying vec3 vN;varying float vF,vA;
    void main(){vF=finish;vA=ao;vN=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
   `,fragmentShader:`
    varying vec3 vN;varying float vF,vA; uniform sampler2D atlas;uniform float emph;
    void main(){
      vec2 uv=normalize(vN).xy*.496+.5;uv.y=(uv.y+vF)/${nmat}.;
      vec3 c=texture2D(atlas,uv).rgb*(vA*.91+.09);
      if(emph>0.)c=mix(c,vec3(1.,.345,.065)*(.28+c.r*.86),emph);
      if(emph<0.)c=mix(c,vec3(.895,.91,.93),-emph);
      gl_FragColor=vec4(c,1.);
    }`});
   let mesh=new T.Mesh(g,mat);mesh.name=id;scene.add(mesh);parts[id]=mesh;
 }
 let renderer,ctx;
 const options={antialias:true,alpha:true,powerPreference:'high-performance'};
 const gl=canvas.getContext('webgl2',options);
 if(gl)renderer=new T.WebGLRenderer({canvas,context:gl,...options});
 else ctx=canvas.getContext('2d',{alpha:true});
 let w=1,h=1;
 function render(width,height,moving=false){
   let ratio=renderer?Math.min(2.2,Math.max(1.35,window.devicePixelRatio||1)):Math.min(moving?.8:2,Math.sqrt((moving?650000:3100000)/(width*height)));
   let pw=Math.floor(width*ratio),ph=Math.floor(height*ratio);
   if(w!==pw||h!==ph){w=pw;h=ph;if(renderer)renderer.setSize(w,h,false);else{canvas.width=w;canvas.height=h}}
   scene.updateMatrixWorld(true);
   if(renderer)renderer.render(scene,camera);
   else raster(ctx,scene,camera,atlas,w,h)
 }
 function pick(x,y){
  ray.setFromCamera({x:x*2-1,y:1-y*2},camera);
  return ray.intersectObjects(scene.children.filter(o=>o.visible),false)[0]?.object.name
 }
 return {parts,camera,pick,render}
}
// Fallback for environments where WebGL2 is disabled. The same Three.js meshes,
// camera and transforms are rasterized with a depth buffer in orthographic view.
let depth,frame;
function raster(ctx,scene,cam,atlas,W,H){
 if(!frame||frame.width!==W||frame.height!==H){frame=ctx.createImageData(W,H);depth=new Float32Array(W*H)}
 depth.fill(-1e8);let out=frame.data;out.fill(0);
 let vp=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
 for(let o of scene.children){
  if(!o.visible)continue;
  const g=o.geometry,a=g.attributes,p=a.position.array,n=a.normal.array,oc=a.ao.array,mt=a.finish.array,ix=g.index.array;
  const q=new T.Matrix4().multiplyMatrices(vp,o.matrixWorld).elements, r=cam.matrixWorldInverse.elements;
  const v=o.buff||(o.buff=new Float32Array(p.length*2));
  for(let i=0,j=0;i<p.length;i+=3,j+=6){
    let x=p[i],y=p[i+1],z=p[i+2];
    v[j]=(q[0]*x+q[4]*y+q[8]*z+q[12]+1)*W*.5;v[j+1]=(1-q[1]*x-q[5]*y-q[9]*z-q[13])*H*.5;
    v[j+2]=-(q[2]*x+q[6]*y+q[10]*z+q[14])*4096;
    x=n[i];y=n[i+1];z=n[i+2];v[j+3]=r[0]*x+r[4]*y+r[8]*z;v[j+4]=r[1]*x+r[5]*y+r[9]*z;v[j+5]=r[2]*x+r[6]*y+r[10]*z;
  }
  let emp=o.material.uniforms.emph.value;
  for(let f=0;f<ix.length;f+=3){
    let ia=ix[f],ib=ix[f+1],ic=ix[f+2],i=ia*6,j=ib*6,k=ic*6;
    let x=v[i],y=v[i+1],dx=v[j]-x,dy=v[j+1]-y,tx=v[k]-x,ty=v[k+1]-y;
    let det=dx*ty-dy*tx;if(det>=-.00001)continue;
    const minx=Math.max(0,Math.ceil(Math.min(x,v[j],v[k]))),maxx=Math.min(W-1,Math.floor(Math.max(x,v[j],v[k]))),miny=Math.max(0,Math.ceil(Math.min(y,v[j+1],v[k+1]))),maxy=Math.min(H-1,Math.floor(Math.max(y,v[j+1],v[k+1])));
    const bm=mt[ia]*side*side;
    for(let py=miny;py<=maxy;py++){
     for(let px=minx;px<=maxx;px++){
      const b=((px-x)*ty-(py-y)*tx)/det;if(b<-.00001||b>1.00001)continue;
      const c=((py-y)*dx-(px-x)*dy)/det,aa=1-b-c;if(c<-.00001||aa<-.00001)continue;
      const z=aa*v[i+2]+b*v[j+2]+c*v[k+2],l=py*W+px;if(z<=depth[l])continue;
      depth[l]=z;
      const nx=v[i+3]*aa+v[j+3]*b+v[k+3]*c,ny=v[i+4]*aa+v[j+4]*b+v[k+4]*c,nz=v[i+5]*aa+v[j+5]*b+v[k+5]*c;
      const sc=(side*.496)/Math.sqrt(nx*nx+ny*ny+nz*nz+1e-8);
      let idx=4*(bm+((nx*sc+side*.5)|0)+side*((ny*sc+side*.5)|0)),s=(aa*oc[ia]+b*oc[ib]+c*oc[ic])*.91/255+.09;
      let cr=atlas[idx]*s,cg=atlas[idx+1]*s,cb=atlas[idx+2]*s;
      if(emp<0){cr+=(cr-228)*emp;cg+=(cg-232)*emp;cb+=(cb-237)*emp}
      if(emp>0){const hot=72+cr*.86;cr+=(hot-cr)*emp;cg+=(hot*.345-cg)*emp;cb+=(hot*.065-cb)*emp}
      out[4*l]=cr;out[4*l+1]=cg;out[4*l+2]=cb;out[4*l+3]=255;
     }
    }
  }
 }
 ctx.putImageData(frame,0,0)
}
