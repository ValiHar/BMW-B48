import {build,compact,ids} from './model.js';
import fs from 'node:fs';
import {gzipSync} from 'node:zlib';
import {execFileSync} from 'node:child_process';
const all=build(),data=[],toBake=[],b=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength);
for(let id of ids){
 const {pos:p,normal:n,ind:k,mat:m}=compact(all[id]);
 if(!m.length||k.length%3||k.some(i=>i>=m.length)||!p.every(Number.isFinite)||!n.every(Number.isFinite))throw Error(id);
 toBake.push(b(Uint32Array.of(m.length,k.length/3)),b(p),b(n),b(k));
 data.push({id,p,n,k,m});
}
execFileSync('g++',['-O3','-fopenmp','bake.cpp','-o','../bake']);
console.time('ambient occlusion');
const ao=process.env.PREVIEW_MESH?Buffer.alloc(data.reduce((a,g)=>a+g.m.length,0),225):execFileSync('../bake',[],{input:Buffer.concat(toBake),maxBuffer:10e6});console.timeEnd('ambient occlusion');
const out=[];let ix=0;
for(let {id,p,n,k,m} of data){
 // The large planar casting triangles end inside reinforcing ribs. Preserve
 // some light on their exposed centres despite shadowed perimeter vertices.
 if(id==='timingcase')for(let i=0;i<m.length;i++){
   if(n[3*i]>.99&&p[i*3]>237&&p[i*3]<238.6)ao[ix+i]=Math.max(ao[ix+i],198);
 }
 out.push(b(Uint32Array.of(m.length,k.length)));
 for(let j=0;j<3;j++){
   let coords=new Int32Array(m.length),norm=new Int8Array(m.length),last=0;
   for(let i=0;i<m.length;i++){const pos=Math.round(p[3*i+j]*64);coords[i]=pos-last;last=pos;norm[i]=Math.round(n[3*i+j]*127)}
   out.push(b(coords),b(norm));
 }
 let indexes=new Int32Array(k.length),last=0;
 for(let i=0;i<k.length;i++){indexes[i]=k[i]-last;last=k[i]}
 out.push(b(m),ao.subarray(ix,ix+m.length),b(indexes));ix+=m.length;
}
let zipped=gzipSync(Buffer.concat(out),{level:process.env.PREVIEW_MESH?3:9});fs.writeFileSync('../geometry.gz',zipped);console.log(ix,zipped.length);
