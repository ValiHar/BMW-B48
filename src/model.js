import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {rotating} from './rotating.js';
import {castings} from './castings.js';
import {top} from './top.js';
import {outer} from './outer.js';
import {air} from './air.js';
import {electrics} from './electrics.js';
import {data} from './info.js';
export const ids=Object.keys(data);
export const materials={
 al:[0xb3bdc6,.35], light:[0xd6dce1,.49],steel:[0x929eab,.63],dark:[0x56606d,.43],black:[0x343b46,.15],rubber:[0x232933,.055],chrome:[0xdce3ec,.83],brass:[0xd8ad68,.55],copper:[0xcb7d4d,.5],void:[0x151b20,.0],orange:[0xff6026,.14], white:[0xe8ecf1,.08],iron:[0x8e807b,.34], chain:[0x63594b,.62]
};
export function build(){
 const m={}, groups={};
 for(let [name,[color,metalness]] of Object.entries(materials))m[name]=new T.MeshStandardMaterial({color,metalness,name});
 ids.forEach(id=>groups[id]=new T.Group());
 const part=id=>groups[id];
 function add(g,geo,mat,x,y,z,axis){
   const b=new T.Mesh(geo,mat); b.position.set(x,y,z);
   if(axis==='x')b.rotation.z=-Math.PI/2;
   if(axis==='z')b.rotation.x=Math.PI/2;
   g.add(b);return b
 }
 function box(g,c,x,y,z,w,h,d,r=0){return add(g,r?new RoundedBoxGeometry(w,h,d,1,Math.min(w/2,h/2,d/2,r)):new T.BoxGeometry(w,h,d),c,x,y,z)}
 function cyl(g,c,x,y,z,r,h,a='y',n=32,b=r){return add(g,new T.CylinderGeometry(r,b,h,n),c,x,y,z,a)}
 function ring(g,c,x,y,z,r,ri,h,a='y',n=40){
   const o=new T.Shape();o.absarc(0,0,r,0,Math.PI*2,false);let q=new T.Path();q.absarc(0,0,ri,0,Math.PI*2,true);o.holes.push(q);
   const geo=new T.ExtrudeGeometry(o,{depth:h,curveSegments:n/2,bevelEnabled:false});geo.translate(0,0,-h/2);geo.rotateX(-Math.PI/2);
   const N=geo.attributes.normal,P=geo.attributes.position;
   for(let i=0;i<N.count;i++)if(Math.abs(N.getY(i))<.5){let v=P.getX(i),w=P.getZ(i),len=Math.hypot(v,w);let s=len>(r+ri)/2?1:-1;N.setXYZ(i,s*v/len,0,s*w/len)}
   return add(g,geo,c,x,y,z,a)
 }
 function pipe(g,c,p,r){return add(g,new T.TubeGeometry(new T.CatmullRomCurve3(p.map(d=>new T.Vector3(...d))),Math.max(10,p.length*4),r,12,false),c,0,0,0)}
 function bolt(g,x,y,z,a='y',s=5,sign=1){
   function d(c,off,r,h,n){return cyl(g,c,x+(a==='x'?off*sign:0),y+(a==='y'?off*sign:0),z+(a==='z'?off*sign:0),r,h,a,n)}
   d(m.steel,-.28*s,1.22*s,.25*s,14);d(m.dark,.375*s,.55*s,.03*s,6);return d(m.light,0,s,.74*s,6)
 }
 function extrude(g,c,shape,depth,r=0){return add(g,new T.ExtrudeGeometry(shape,{depth,bevelEnabled:!!r,bevelSegments:2,bevelThickness:r,bevelSize:r,curveSegments:5}),c,0,0,0)}
 const api={T,part,m,box,cyl,ring,pipe,bolt,extrude};top(api);castings(api);rotating(api);outer(api);air(api);electrics(api);
 return groups
}
// Weld only vertices on the same part with the same normal & finish. 1 draw call per part.
export function compact(g){
 let pos=[],normal=[],mat=[],ind=[],lookup=new Map(),cm=new T.Matrix3(),v=new T.Vector3(),n=new T.Vector3(),names=Object.keys(materials);
 g.updateMatrixWorld(true);
 g.traverse(o=>{
   if(!o.isMesh)return;
   let a=o.geometry,ps=a.attributes.position,ns=a.attributes.normal;
   cm.getNormalMatrix(o.matrixWorld);
   let mapped=[],mi=names.indexOf(o.material.name);
   if(mi<0)throw Error('material '+o.material.name);
   for(let i=0;i<ps.count;i++){
    v.fromBufferAttribute(ps,i).applyMatrix4(o.matrixWorld);n.fromBufferAttribute(ns,i).applyMatrix3(cm).normalize();
    let hash=(Math.round(v.x*100)*73856093 ^ Math.round(v.y*100)*19349663 ^ Math.round(v.z*100)*83492791 ^ Math.round(n.x*1000)*351161 ^ Math.round(n.y*1000)*545579 ^ Math.round(n.z*1000)*125887 ^mi*6780319)>>>0;
    let j=lookup.get(hash);
    while(j!==undefined&&(Math.abs(pos[3*j]-v.x)>.01||Math.abs(pos[3*j+1]-v.y)>.01||Math.abs(pos[3*j+2]-v.z)>.01||mat[j]!==mi||Math.abs(normal[3*j]-n.x)>.001||Math.abs(normal[3*j+1]-n.y)>.001||Math.abs(normal[3*j+2]-n.z)>.001))j=lookup.get(++hash);
    if(j===undefined){j=mat.length;pos.push(v.x,v.y,v.z);normal.push(n.x,n.y,n.z);mat.push(mi);lookup.set(hash,j)}
    mapped.push(j)
   }
   if(a.index)for(let i of a.index.array)ind.push(mapped[i]);else for(let i of mapped)ind.push(i);
 });
 return {pos:new Float32Array(pos),normal:new Float32Array(normal),mat:new Uint8Array(mat),ind:new Uint32Array(ind)}
}
