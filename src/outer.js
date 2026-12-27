// Axis x is the crankshaft. The drive planes are deliberately separate.
// Cast outlines and the belt path are reconstructions from exploded plates.
export function outer({T,part,m,box,cyl,ring,pipe,bolt,extrude}){
 const pi=Math.PI,tau=2*pi,s=Math.sin,c=Math.cos;
 const chain=part('chain'),van=part('vanos'),cas=part('timingcase'),belt=part('belt');
 const ac=part('ac'),water=part('water'),filter=part('filter'),stat=part('thermostat');
 const point=(x,y,z)=>new T.Vector3(x,y,z);
 function yz(g,mat,x,d,shape,r=0){
  let b=extrude(g,mat,shape,d,r);b.rotation.y=pi/2;b.position.x=x-d/2;return b
 }
 function shape(points){
  const q=new T.Shape(points.map(([y,z])=>new T.Vector2(-z,y)));q.closePath();return q
 }
 function bore(q,y,z,r){let p=new T.Path();p.absarc(-z,y,r,0,tau,true);q.holes.push(p)}
 function rib(g,mat,x,[a,b],[d,e],w=4,h=5,r=.8){
  return box(g,mat,x,(a+d)/2,(b+e)/2,w,Math.hypot(d-a,e-b)+r,h,r).rotation.x=Math.atan2(e-b,d-a)
 }
 function circ(n,fn){for(let i=0;i<n;i++)fn(i*tau/n,i)}
 // 11_9063. The adjuster hubs, guide shoes and chain are separated in the viewer.
 for(const side of [-1,1]){
  let z=side*44;
  ring(van,m.steel,206,350,z,31,10,16,'x');
  ring(van,m.dark,215,350,z,32,10,2,'x');
  ring(van,m.light,222,350,z,30.5,10,12,'x');
  ring(van,m.chrome,228,350,z,30,27,1.8,'x');
  ring(van,m.iron,222,350,z,35.8,30.7,6,'x');
  ring(van,m.steel,228,350,z,15.2,10,3,'x');
  circ(6,a=>bolt(van,229,350+21*c(a),z+21*s(a),'x',3.3));
  cyl(van,m.iron,215,350,z,9.9,35,'x');cyl(van,m.steel,231,350,z,12,4,'x',12);
  for(let i=0;i<3;i++)ring(van,m.dark,236+3*i,350,z,9,7.9,1.6,'x',24);
  cyl(van,m.steel,239,350,z,8,13,'x');
  // External central-valve actuator with stepped socket and two mounting lugs
  const actuator=part('solenoids');
  ring(actuator,m.rubber,244,350,z,23,10,3.8,'x');
  cyl(actuator,m.dark,251,350,z,20,10,'x');cyl(actuator,m.black,258,350,z,17.5,7,'x');
  cyl(actuator,m.dark,262,350,z,11,2,'x');
  box(actuator,m.black,253,370,z+side*7,16,19,15,2);
  box(actuator,m.void,253,380,z+side*7,11,2,10,1);
  for(let u of [-1,1]){
   rib(actuator,m.steel,248,[350+u*12,z-u*6],[350+u*23,z-u*14],6,13,2);
   bolt(actuator,252,350+u*23,z-u*14,'x',4.1)
  }
 }
 ring(chain,m.steel,222,0,0,17.4,13.2,8,'x');
 for(let [g,y,z,r,n] of [[chain,0,0,18.3,15],[van,350,44,37.2,30],[van,350,-44,37.2,30]]){
  circ(n,a=>{box(g,m.steel,222,y+r*c(a),z+r*s(a),5.4,4.4,3.25,.5).rotation.x=a})
 }
 // Link plate positions follow the length of one continuous loop.
 let path=[];
 function arc(y,z,r,a,b,n){for(let i=0;i<=n;i++){let t=a+(b-a)*i/n;path.push(point(222,y+r*c(t),z+r*s(t)))}}
 arc(350,44,38,0,2.01,12);
 path.push(point(222,275,51),point(222,224,31),point(222,156,20),point(222,80,18));
 arc(0,0,19,pi/2,1.5*pi,13);
 path.push(point(222,80,-18),point(222,156,-20),point(222,224,-31),point(222,275,-51));
 arc(350,-44,38,-2.01,0,12);path.push(point(222,388,0));
 let curve=new T.CatmullRomCurve3(path,true);curve.arcLengthDivisions=1200;
 const num=2*Math.round(curve.getLength()/16);
 for(let i=0;i<num;i++){
   let p=curve.getPointAt(i/num),q=curve.getPointAt((i+1)/num);
   let a=Math.atan2(q.z-p.z,q.y-p.y);
   cyl(chain,m.iron,p.x,p.y,p.z,2.22,10,'x',9);
   for(let sign of [-1,1]){
     box(chain,i%2?m.dark:m.steel,p.x+sign*(i%2?5:3.75),(p.y+q.y)/2,(p.z+q.z)/2,1.4,10.8,5.4).rotation.x=a;
     cyl(chain,m.light,p.x+sign*5.7,p.y,p.z,1.47,1.2,'x',8)
   }
 }
 for(const sign of [-1,1]){
   let pts=[[18,25],[74,24],[136,25],[182,29],[226,38],[266,54],[295,66]].map(([y,z])=>[y,z*sign]);
   let p=pts.map(([y,z])=>[y,z+sign*(sign<0?22:14)]);
   let body=shape(pts.concat(p.slice().reverse()));
   if(sign<0)bore(body,136,-36.5,8.5);
   yz(chain,m.dark,222,12,body,.8);
   for(let i=1;i<pts.length;i++){
    rib(chain,m.chain,222,pts[i-1],pts[i],16,3);
    rib(chain,m.al,229,pts[i-1],pts[i],2,2);
    rib(chain,m.steel,229,p[i-1],p[i],2,2);
    if(sign<0)rib(chain,m.steel,229,i%2?p[i-1]:pts[i-1],i%2?pts[i]:p[i],2,3)
   }
   for(let i of sign===1?[1]:[1,4]){let y=pts[i][0],z=.5*(pts[i][1]+p[i][1]);cyl(chain,m.al,218,y,z,8.8,28,'x');bolt(chain,232,y,z,'x',5)}
 }
 yz(chain,m.al,222,7,shape([[382,-31],[382,31],[372,20],[338,7],[326,11],[322,-9],[368,-13]]),.5);
 box(chain,m.black,222,383,0,14,4,72,1.5);bolt(chain,227,329,0,'x',5);
 cyl(chain,m.al,222,245,80,9,50,'z');cyl(chain,m.dark,222,245,106,11,4,'z',6);
 for(let i=0;i<9;i++)ring(chain,m.steel,222,245,71+i*3,9.8,8.5,1.5,'z',18);
 // 11_9047. Lower aluminium fan of ribs, seal, sensor, upper chain tunnel.
 let outline=[[-66,-137],[-15,-137],[35,-135],[65,-118],[96,-89],[116,-75],[224,-71],[224,71],[115,75],[92,93],[55,129],[23,138],[-66,138]];
 let lower=shape(outline);bore(lower,0,0,52.4);yz(cas,m.al,235,5,lower,.8);
 ring(cas,m.al,235.1,0,0,57.5,52,9,'x',64);
 ring(cas,m.rubber,235,0,0,52,45,9,'x',64);ring(cas,m.dark,239,0,0,50,48,1.8,'x',64);
 for(let i=1;i<outline.length;i++){
   let a=outline[i-1],b=outline[i];
   rib(cas,m.al,214.5,a,b,37,5,1);
   rib(cas,m.light,238,a,b,3,7,1);
 }
 for(let sign of [-1,1]){
  for(let [y,z] of [[-49,133],[-9,133],[27,127],[60,114],[94,82],[109,45],[166,62],[207,66]]){
    let a=Math.atan2(sign*z,y);
    rib(cas,m.al,238,[57*c(a),57*s(a)],[y,sign*z],3.7,3.9);
    cyl(cas,m.al,233,y,sign*z,7.5,11,'x',20);bolt(cas,240,y,sign*z,'x',4.9)
  }
  rib(cas,m.steel,239,[115,sign*72],[115,0],2.6,4)
 }
 cyl(cas,m.dark,216,25,141,7,29,'z');box(cas,m.black,216,26,157,15,19,20,3);
 const uv=[[225,-78],[272,-86],[330,-96],[372,-96],[396,-76],[396,76],[372,96],[330,96],[272,86],[225,78]];
 let upper=shape(uv);for(let z of [-44,44])bore(upper,350,z,14);
 yz(cas,m.al,237.8,7.8,upper,.6);
 for(let i=1;i<uv.length;i++)rib(cas,m.al,215.5,uv[i-1],uv[i],37,4);
 for(let z of [-44,44])ring(cas,m.steel,241,350,z,24,14,3,'x');
 for(let sign of [-1,1]){
   for(let [y,z] of [[236,65],[287,71],[350,85],[384,66]]){
    bolt(cas,244,y,z*sign,'x',5.3);rib(cas,m.light,242,[y,z*sign],[319,sign*40],2.4,4.2)
   }
 }
 // 11_9082. Tangent construction for both sides of the poly-V belt.
 // Signed pitch radii. The water pump runs on the smooth back of the belt.
 let xB=-238,ps=[[0,0,81],[182,-30,55],[90,267.501,37],[-10,149,-42]];
 let angles=ps.map(([z,y,r],i)=>{let [Z,Y,R]=ps[(i+1)%4];return Math.atan2(Y-y,Z-z)-Math.acos((r-R)/Math.hypot(Z-z,Y-y))});
 function drivePath(off){
   let a=[];
   ps.forEach(([z,y,r],i)=>{
    let start=angles[(i+3)%4],sign=Math.sign(r),span=((angles[i]-start)*sign+tau*4)%tau*sign;
    for(let j=0;j<=32;j++){
     let t=start+span*j/32;a.push([y+(r+off)*s(t),z+(r+off)*c(t)])
    }
   });
   return a
 }
 function beltring(x,w,a,b,material){
   let q=shape(drivePath(a));q.holes.push(shape(drivePath(b).reverse()));yz(belt,material,x,w,q)
 }
 beltring(xB,21.4,2.1,-.7,m.rubber);
 for(let i=0;i<6;i++)beltring(xB+(i-2.5)*3.56,1.8,-.6,-2.36,m.black);
 for(let [i,[z,y,r]] of ps.entries()){
   let g=[belt,ac,belt,water][i],rad=Math.abs(r)-2.5;
   ring(g,m.dark,xB,y,z,rad,rad-6,24,'x',56);
   if(r>0)for(let k=-3;k<=3;k++)ring(g,m.black,xB+3.56*k,y,z,rad+1.6,rad-1,1.68,'x',52);
   else ring(g,m.steel,xB,y,z,rad+.32,rad-1,23,'x',56);
   for(let j of [-1,1])ring(g,m.dark,xB+12*j,y,z,rad+2,rad-4,2,'x',56);
   if(i===0){
    ring(g,m.black,xB-2,0,0,rad-5,rad-13,30,'x',60);ring(g,m.steel,xB-3,0,0,rad-12,rad-16,32,'x',60);
    ring(g,m.iron,xB,0,0,rad-16,27,10,'x',56);ring(g,m.dark,xB-9,0,0,rad-16,rad-19,9,'x',48);
    ring(g,m.dark,-221,0,0,27.5,15.2,48,'x');ring(g,m.rubber,-201,0,0,34,27.5,8,'x');
    cyl(g,m.steel,-245,0,0,24,16,'x');bolt(g,-255,0,0,'x',14,-1);
    circ(4,a=>{rib(g,m.iron,-247,[25*c(a),25*s(a)],[46*c(a),46*s(a)],6,13,2);bolt(g,-251,42*c(a),42*s(a),'x',6,-1)});
   }else{
    cyl(g,m.al,xB+12,y,z,rad-5,15,'x',42);
    cyl(g,m.steel,xB-2,y,z,rad-11,14,'x');
    ring(g,m.dark,xB-10,y,z,rad-12,rad-15,3,'x');
    cyl(g,m.dark,xB+30,y,z,rad-11,17,'x');
    bolt(g,xB-12,y,z,'x',6,-1)
   }
 }
 // Tensioner pivot and bracket.
 yz(belt,m.al,-212,15,shape([[194,98],[263,59],[289,72],[301,127],[279,134],[243,108],[198,113]]),2);
 cyl(belt,m.dark,-207,246,93,26,17,'x');
 for(let [y,z] of [[292,122],[206,105]])bolt(belt,-223,y,z,'x',6,-1);
 // 64_2805. Compressor case with front clutch, ports and four mounting ears.
 for(let [x,r,d,mat] of [[-208,46,16,m.dark],[-190,53,21,m.al],[-143,52,74,m.steel],[-93,56,28,m.al],[-76,49,10,m.steel]]){
   cyl(ac,mat,x,-30,182,r,d,'x',44);ring(ac,m.light,x-d/2,-30,182,r+1,r-2,3,'x',40)
 }
 circ(8,a=>{
   let y=-30+50*c(a),z=182+50*s(a);
   cyl(ac,m.al,-132,y,z,5,111,'x',12);bolt(ac,-75,y,z,'x',4.4)
 });
 for(let x of [-176,-99]){
  for(let y of [-60,3]){
   box(ac,m.al,x,y,127,21,27,48,5);cyl(ac,m.steel,x,y,114,11.8,27,'x');bolt(ac,x+15,y,114,'x',6)
  }
  box(ac,m.al,x,20,200,30,18,28,5);
  ring(ac,m.dark,x,34,200,11,7,15);ring(ac,m.steel,x,40,200,12,8,4)
 }
 cyl(ac,m.dark,-252,-30,182,33,8,'x');circ(3,a=>bolt(ac,-257,-30+23*c(a),182+23*s(a),'x',4,-1));
 // Water pump bracket is a stepped casting on the pulley end.
 let wp=shape([[-40,122],[36,123],[90,100],[146,72],[200,58],[215,33],[210,-33],[175,-57],[112,-54],[87,-17],[70,48],[20,66],[-39,82]]);
 wp.holes.push(shape([[0,99],[34,101],[43,82],[0,88]]));yz(water,m.al,-208,15,wp,1.5);
 for(let ab of [[[0,83],[84,65]],[[76,83],[195,48]],[[118,-45],[191,45]],[[148,-36],[126,73]],[[208,-24],[178,51]]])rib(water,m.light,-218,...ab,5,5);
 cyl(water,m.al,-209,149,-10,43,23,'x');
 for(let [y,z] of [[111,15],[186,-31],[173,30],[64,104],[-28,102],[204,41]])bolt(water,-222,y,z,'x',5,-1);
 ring(water,m.dark,-219,149,-10,38,33,3,'x');
 pipe(water,m.al,[[-210,112,48],[-211,96,98],[-170,94,123],[-116,108,126],[-90,110,135]],12);
 for(let x of [-113,-100,-91])ring(water,m.steel,x,110,132,14,9,4,'x');
 // 11_9067. Coolant module including electrical actuator, hose and couplings.
 cyl(stat,m.black,-26,100,150,37,106,'x',40);
 for(let x of [-77,-60,-27,8,22])ring(stat,m.dark,x,100,150,39,35,4,'x');
 cyl(stat,m.dark,-80,100,150,30,14,'x',10);
 box(stat,m.black,-29,72,177,73,26,32,5);
 box(stat,m.dark,-49,70,199,26,17,18,2);
 box(stat,m.void,-49,70,209,21,11,3,1);
 for(let x of [-51,1]){
   cyl(stat,m.black,x,110,123,17,52,'z');ring(stat,m.rubber,x,110,99,19,15,4,'z');
   for(let y of [83,133])bolt(stat,x,y,177,'z',4)
 }
 for(let [x,y,z,sign] of [[-44,133,158,1],[9,60,159,-1],[-32,56,144,-1]]){
   ring(stat,m.black,x,y,z,13,9,31);ring(stat,m.steel,x,y+sign*13,z,15,11,4)
 }
 pipe(stat,m.rubber,[[-20,112,165],[-18,131,193],[-70,149,202],[-127,136,188],[-147,106,141],[-147,93,124]],10);
 for(let x of [-50,-60,-68])ring(stat,m.steel,x,148,202,12,9,3,'x');
 // 11_9065. Four galleries, plate cooler, inclined housing and replaceable cartridge.
 const fx=110;
 box(filter,m.al,fx,103,127,94,76,23,9);
 for(let x of [80,100,120,140]){
   box(filter,m.rubber,x,102,115,18,35,4,4);
   box(filter,m.dark,x,102,112,13,29,5,4)
 }
 for(let sgn of [-1,1]){
  pipe(filter,m.steel,[[fx+sgn*35,118,132],[fx+sgn*35,68,143],[fx+sgn*22,51,162],[fx+sgn*20,24,166]],12);
  for(let y of [73,132])bolt(filter,fx+sgn*41,y,141,'z',5.4)
 }
 box(filter,m.steel,fx,99,166,76,88,37,8);
 for(let i=0;i<11;i++)box(filter,m.al,fx,99,147+3.68*i,80,92,2.8,1.32);
 box(filter,m.light,fx,99,188,77,89,6,3);
 box(filter,m.steel,fx,99,191,70,82,2,1.1);
 pipe(filter,m.al,[[83,131,193],[105,108,194],[138,67,193]],3);
 for(let x of [94,121]){cyl(filter,m.al,x,103,196,11,9,'z');bolt(filter,x,103,203,'z',6)}
 ring(filter,m.dark,fx,20,164,37,30,68,'y',48);
 ring(filter,m.al,fx,-10,164,39,30,10);
 for(let y of [41,25,-2,-13])ring(filter,m.steel,fx,y,164,38,32,3);
 const elem=part('cartridge');
 cyl(elem,m.brass,fx,9,164,23,73);circ(38,a=>box(elem,m.brass,fx+24*c(a),9,164+24*s(a),5,70,1.65).rotation.y=-a);
 for(let y of [46,-28])cyl(elem,m.dark,fx,y,164,27,4);
 ring(elem,m.black,fx,-29,164,36,28,27,'y',36);
 for(let y of [-18,-22,-26])ring(elem,m.dark,fx,y,164,37,31,2);
 cyl(elem,m.black,fx,-44,164,35,8,'y',24);
 cyl(elem,m.dark,fx,-50,164,16,7,'y',6);bolt(elem,fx,-57,164,'y',8,-1)

 // 12_2897. Separate starter and pinion beside the flywheel.
 const st=part('starter'),sy=-15,sz=-164;
 for(let [x,r,h,mat] of [[66,30,18,m.steel],[79,33,8,m.al],[123,32.4,81,m.steel],[168,34,11,m.al],[184,33,22,m.al],[202,25,16,m.al],[224,21,32,m.steel]]){
   cyl(st,mat,x,sy,sz,r,h,'x',36);ring(st,m.light,x-h/2,sy,sz,r+1.3,r-2,2.4,'x',36)
 }
 for(let d of [-1,1]){
  cyl(st,m.dark,130,sy+d*32,sz,3.8,111,'x',14);bolt(st,75,sy+d*32,sz,'x',4.4,-1)
 }
 cyl(st,m.chrome,248,sy,sz,7,38,'x',24);ring(st,m.dark,247,sy,sz,13.3,7,10,'x');
 circ(14,a=>{box(st,m.steel,247,sy+14*c(a),sz+14*s(a),9.2,3.5,3.2,.35).rotation.x=a});
 cyl(st,m.steel,135,sy+22,sz-35,15,68,'x');cyl(st,m.dark,98,sy+22,sz-35,14,9,'x');
 box(st,m.black,82,sy+11,sz-43,29,31,16,3);box(st,m.rubber,82,sy-13,sz-44,29,23,14,3);
 for(let [y,z] of [[sy+37,sz-6],[sy-36,sz+4],[sy,sz-39]]){
  rib(st,m.al,192,[sy,sz],[y,z],11,21,3);cyl(st,m.steel,191,y,z,8,15,'x',16);bolt(st,181,y,z,'x',5,-1)
 }
 pipe(st,m.al,[[197,sy-8,sz-22],[224,sy-13,sz-23],[253,sy-11,sz-21],[266,sy,sz-13],[266,sy,sz]],6);
 cyl(st,m.al,268,sy,sz,10,7,'x')
}
