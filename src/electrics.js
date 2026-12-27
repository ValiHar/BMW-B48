// BMW U11 61EE 12_2916 and 12_2894. Representative paths between the
// modeled interfaces. These are not the harness manufacturing dimensions.
// The body/gearbox side ends at the multipole connectors.
export function electrics({T,part,m,box,cyl,pipe,bolt}){
 const loom=part('harness'),filter=part('filter'), X=[-136.5,-45.5,45.5,136.5];
 const wire=(p,r=3,mat=m.rubber)=>pipe(loom,mat,p,r);
 // The socket on the sensor remains with its original assembly.
 function mate(x,y,z,angle,w=14,len=11,rot=0){
   const f=new T.Group();loom.add(f);f.position.set(x,y,z);f.rotation.set(angle,rot,0,'YXZ');
   box(f,m.black,0,0,len*.5,w,9,len,1.3);
   box(f,m.rubber,0,0,1.8,w+1,10,3.2,.7);
   box(f,m.dark,0,4.7,len*.46,w*.44,2.4,len*.76,.6);
   box(f,m.steel,0,5.6,len*.33,w*.39,.8,1.6);
   cyl(f,m.rubber,0,0,len+1.1,3.75,3.5,'z',12);
   return f.localToWorld(new T.Vector3(0,0,len+2.7)).toArray();
 }
 // Coil connectors and the two Hall sensor plugs. Follow the top edge of
 // the cover, underneath the separate acoustic trim, outside the filler.
 wire([[-218,391,37],[-205,406,9],[-202,410,-64],[-182,411,-83],[-124,411,-84],[-40,411,-84],[40,411,-84],[69,411,-79],[81,411,-58],[80,411,-5],[80,411,43],[98,411,70],[126,411,73],[136.5,411,62]],5.2);
 for(const x of X){
   const back=x<100,side=back?-1:1;
   const pin=mate(x,411,43*side,0,22,12,back?Math.PI:0);
   wire([pin,[x,411,65*side],back?[x+6,411,-77]:[133,411,68],back?[x+18,411,-84]:[126,411,73]],3.5);
 }
 for(const s of [-1,1]){
   const pin=mate(-161,408,62*s,0,14,9,s<0?Math.PI:0);
   if(s<0)wire([pin,[-162,409,-79],[-168,411,-83]]);
   else wire([pin,[-167,408,81],[-184,410,80],[-199,409,55],[-205,406,9]]);
 }
 for(const x of [-170,-101,-19,58]){
   box(loom,m.black,x,411,-84,6,13,13,2);
   box(loom,m.dark,x,417,-84,7,2,8,1);
 }
 // Short injector tails fitted in the clearance under the high-pressure
 // rail. The port injector pigtails are already part of the low rail.
 const slope=Math.atan2(88,87),a=slope-1.2;
 const dy=323-27.5*Math.cos(slope)+13*Math.sin(slope)-8*Math.sin(a);
 const dz=105-27.5*Math.sin(slope)-13*Math.cos(slope)+8*Math.cos(a);
 for(const x of X){
   const p=mate(x,dy,dz,a,11,5.4);
   wire([p,[x,328,91],[x+5,336,94],[x+11,340,104]],2.25);
 }
 wire([[-220,373,85],[-213,356,104],[-190,343,106],[-166,340,104],[-87,340,104],[-19,340,104],[69,340,104],[147.5,340,104]],4.1);
 for(const x of [-170,-94,-28,15,99,142])cyl(loom,m.dark,x,340,104,4.8,5,'x',14);
 wire([mate(200,323,124,0,16),[189,329,139],[182,340,122],[167,341,106],[147.5,340,104]],2.9);
 wire([mate(-148,324,191,0,17),[-170,326,207],[-200,331,191],[-220,356,147],[-220,373,85]],4);
 wire([mate(143,341,198,0,16),[160,338,215],[171,326,201],[165,324,183],[157,324,180]],2.7);
 // Separate lead to the Valvetronic servo and the pump.
 wire([mate(-15,349,127,0,16,8),[-18,364,138],[-39,377,138],[-90,380,142],[-151,355,142],[-195,346,141],[-220,356,147]],4.2,m.black);
 const pumpY=380+17*Math.cos(.44)-39*Math.sin(.44);
 const pumpZ=96+17*Math.sin(.44)+39*Math.cos(.44);
 wire([mate(-140,pumpY,pumpZ,.44,16,8),[-155,366,154],[-167,356,149],[-195,346,141]],2.65);
 // The drawing identifies an oil pressure sender separately from the
 // sump level probe. Its boss on this simplified filter housing is inferred.
 cyl(filter,m.al,157,113,127,11,10,'x',20);
 cyl(filter,m.copper,162,113,127,9,1.5,'x',18);
 cyl(filter,m.steel,166,113,127,10,7,'x',6);
 cyl(filter,m.light,170,113,127,8.75,3,'x',18);
 box(filter,m.black,179,113,127,17,10,15,3);
 box(filter,m.void,187.6,113,127,1,7,11,1);
 for(const d of [-3,0,3])box(filter,m.brass,188,113,127,2.6,2,1.1);
 const op=mate(188,113,127,0,15,11,Math.PI/2);
 wire([op,[211,113,140],[206,123,185],[170,145,219],[103,157,231],[14,158,236],[-66,162,236],[-145,169,235],[-192,199,220],[-214,254,186],[-220,309,155],[-220,356,147]],4);
 wire([mate(-64,219,257,0,17),[-70,209,272],[-78,190,258],[-83,163,236]],2.8);
 wire([mate(-49,70,210,0,18),[-57,86,233],[-71,119,237],[-83,163,236]],2.8);
 // Wiring duct, two mounting screws and separable vehicle-side couplers.
 box(loom,m.rubber,-220,378,72,26,38,86,6);
 box(loom,m.black,-220,386,72,28,25,87,5);
 for(const z of [38,107]){
   box(loom,m.black,-220,388,z,32,28,7,1);
   bolt(loom,-220,403,z,'y',4.4);
 }
 for(const [z,w] of [[48,23],[75,22],[98,16]]){
   box(loom,m.dark,-237,382,z,13,23,w,2);
   box(loom,m.black,-243,382,z,4,20,w-2,1);
   box(loom,m.void,-245,382,z,2,16,w-5,1);
   for(const y of [378,382,386])for(let i=-1;i<=1;i++)box(loom,m.brass,-246,y,z+4*i,2,1.3,1.4);
 }
}
