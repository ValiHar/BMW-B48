import {build} from './model.js';
import * as T from 'three';
let groups=build(); for(let g of Object.values(groups))g.updateMatrixWorld(true);
let bad=0;
function test(start,axis,depth,names,title){
 const v=new T.Vector3(...axis).normalize();
 for(let side of [1,-1]){
   const ray=new T.Raycaster(new T.Vector3(...start).addScaledVector(v,side<0?depth:0),v.clone().multiplyScalar(side),0,depth);
   for(let id of names){
    let h=ray.intersectObject(groups[id],true);
    if(h.length){bad++;console.log(title,id,start,h.slice(0,4).map(q=>q.point.toArray().map(x=>+x.toFixed(1))))}
   }
 }
}
for(let x of [-182,-91,0,91,182])for(let s of [-1,1])test([x,120,56*s],[0,1,0],200,['block','gasket','head'],'M11');
for(let x of [-136.5,-45.5,45.5,136.5]){
 test([x,227,0],[0,1,0],174,['head','cover'],'plug');
 test([x,236,17],[0,87,88],123,['head'],'DI');
 for(let s of [-1,1])for(let t of [-1,1])test([x+18*t,231,16.9*s],[0,Math.cos(.242),s*Math.sin(.242)],94,['head'],'valve');
}
console.log('intersections along centerlines',bad);
import {data,families,callouts} from './info.js';
import {positions,position,compactView} from './motion.js';
import assert from 'node:assert/strict';
assert.equal(bad,0);
const names=Object.keys(data),familySet=Object.values(families).flat();
assert.deepEqual(familySet.sort(),[...names].sort());
const parts={};
for(const id of names){
  assert(groups[id].children.length&&data[id][6]&&callouts[id],id);
  const boundingBox=new T.Box3().setFromObject(groups[id],true);
  assert(!boundingBox.isEmpty(),id);
  parts[id]={geometry:{boundingBox}};
}
const offsets=positions(parts);
for(let f=0;f<=100;f++){
  const t=f/100;
  let locations={};
  for(let id of names){
    let p=position(new T.Vector3(),id,t,offsets[id]);
    locations[id]=p;
    if(!f)assert(p.length()<1e-8,id);
    if(f===100)assert(p.distanceTo(offsets[id])<1e-7,id);
    let q=p.clone();compactView(id,q,t);assert([...p,...q].every(Number.isFinite),id);
  }
  // Pistons only move sideways when completely outside the four bores.
  let p=locations.pistons,b=parts.pistons.geometry.boundingBox;
  if(p.x<-.001&&b.max.x+p.x>-200&&b.min.z+p.z<110)assert(p.y+b.min.y>225);
  if(p.z+b.min.z<95)assert(p.y+b.max.y<locations.gasket.y+225.6);
}
console.log(names.length+' groups, 34 component axes and 101 animation positions verified');
