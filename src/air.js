// U11 61EE. Reference plates 11_9088–9091, 13_2526/28/29/32/33.
// Approximate surfaces in mm. Hidden flow passages and harness routes simplified.
export function air({T,part,m,box,cyl,ring,pipe,bolt,extrude}){
 const tau=2*Math.PI, {sin,cos}=Math, X=[-136.5,-45.5,45.5,136.5];
 const [a,t,h,l,c]=['intake','turbo','high','low','intercooler'].map(part);
 function sub(g,x,y,z,theta=0){const o=new T.Group();g.add(o);o.position.set(x,y,z);o.rotation.x=theta;return o}
 function shaft(g,mat,x,y,z,len,r1,r2=r1,n=36){return cyl(g,mat,x,y,z,r2,len,'x',n,r1)}
 function bead(g,mat,x,y,z,r,width=1.5){
   const b=new T.Mesh(new T.TorusGeometry(r,width,6,36),mat);b.position.set(x,y,z);b.rotation.y=Math.PI/2;g.add(b);return b
 }
 function hex(g,x,y,z,axis,r=7){cyl(g,m.light,x,y,z,r,9,axis,6);cyl(g,m.steel,x,y,z,r*.78,12,axis,14)}
 function plug(g,x,y,z,w=13){
   box(g,m.black,x,y,z,w,10,15,2);box(g,m.dark,x,y,z+6,w+1,11,4,1.8);
   box(g,m.void,x,y,z+8,w-2,7,.7,1);
   for(let s of [-1,1])box(g,m.brass,x+s*w/6,y,z+8.6,1,2,1.5)
   box(g,m.rubber,x,y+5.5,z,5,2,9,.5)
 }
 // Four flanged runners and the stiffening webs of the moulded plenum.
 for(const x of X){
   const g=sub(a,x,269,92);
   for(let [mat,z,d,r,i] of [[m.rubber,1,2,21,17],[m.black,6.6,9,24,17],[m.dark,12,2,24,17]]){
     ring(g,mat,0,0,z,r,i,d,'z',32).scale.x=1.28
   }
   for(let s of [-1,1]){
     box(g,m.black,s*29,10*s,7,17,17,10,3);
     cyl(g,m.black,s*35,12*s,9,9,14,'z',20);
     bolt(g,s*35,12*s,17,'z',4.4)
   }
   const bend=[[0,0,12],[0,0,34],[0,-3,58],[0,-12,78],[0,-31,92],[0,-54,94]];
   pipe(g,m.black,bend,20.7).scale.x=1.37;
   for(let dx of [-20,-10,0,10,20]){
     const lift=23.8*Math.sqrt(1-(dx/31)**2);
     pipe(g,m.black,[[dx,lift-2,12],[dx,lift,38],[dx,lift-4,69],[dx,lift-11,89],[dx,lift-28,109],[dx,lift-54,118]],1.8);
     box(g,m.black,dx,lift-8,43,2.4,15,62)
   }
   cyl(g,m.black,0,21,46,12,14,'y',18);
   ring(g,m.dark,0,28,46,10,5,2,'y',18)
 }
 // Main volume, radial ribs and seams.
 const Y=218,Z=190;
 shaft(a,m.black,0,Y,Z,330,35.6,38,56);
 shaft(a,m.black,-170,Y,Z,10,30,35.6);
 shaft(a,m.black,-176,Y,Z,3,28,30);
 shaft(a,m.black,182,Y,Z,34,38,31);
 for(let i=0;i<34;i++){
   let x=-165+i*10.6,r=35.6+Math.min(i*.077,2.4)-Math.max(0,i-31)*2.1;
   ring(a,m.black,x,Y,Z,r+4.4,r-1,2.6,'x',28);
 }
 box(a,m.dark,0,Y,Z+37,338,3,4,1.4);
 box(a,m.black,0,256,164,335,5,8,2);
 for(let x of [-96,0,96]){
   box(a,m.black,x,268,131,12,10,58,2);
   cyl(a,m.dark,x,275,116,7,19,'y',20);bolt(a,x,286,116,'y',4)
 }
 // Pressure sensor and breather connection.
 box(a,m.black,-68,219,228,43,30,13,5);
 cyl(a,m.dark,-64,219,238,12,12,'z',20);plug(a,-64,219,249,17);
 bolt(a,-82,219,237,'z',4);
 shaft(a,m.black,102,189,220,43,11);
 for(let i=0;i<3;i++)shaft(a,m.dark,80-5*i,189,220,5,7+i%2*2);
 shaft(a,m.rubber,132,189,220,18,8);bead(a,m.steel,126,189,220,8);
 // Throttle body, drive, sealing ring and hose adaptor.
 for(let [x,r,ri,d,mat] of [[201,37,27,6,m.black],[205,32,27,2,m.rubber],[220,33,27,28,m.al],[236,34,27,4,m.light],[250,31,27,24,m.al],[263,33,27,4,m.light]]){
   ring(a,mat,x,Y,Z,r,ri,d,'x',36)
 }
 for(let s of [-1,1])for(let q of [-1,1]){
   let y=Y+s*24,z=Z+24*q;
   shaft(a,m.black,201,y,z,7,7);
   shaft(a,m.al,220,y,z,31,6.7);bolt(a,237,y,z,'x',4.2)
 }
 shaft(a,m.brass,221,Y,Z,1.6,26.8).rotateX(.51);
 cyl(a,m.chrome,221,Y,Z,2.7,64,'y',16);
 box(a,m.al,218,220,148,34,61,23,7);
 box(a,m.black,214,220,132,29,60,15,6);
 cyl(a,m.dark,214,230,124,11,3,'z',24);plug(a,214,194,124);
 cyl(a,m.black,250,251,Z,7,9,'y',16);plug(a,250,260,Z);
 // Separate direct injectors and port injectors. The injector axes are
 // local y, with the direct nozzles set deeper into the cylinder head.
 const RY=323,RZ=105;
 shaft(h,m.steel,0,RY,RZ,344,10.4);
 for(let s of [-1,1]){
   shaft(h,m.light,s*171,RY,RZ,7,11);
   shaft(h,m.dark,s*175,RY,RZ,2,7)
 }
 hex(h,181,RY,RZ,'x',9);
 shaft(h,m.black,196,RY,RZ,22,10);plug(h,200,RY,RZ+11,16)
 box(l,m.al,0,337,157,335,14,16,2.1);
 box(l,m.steel,0,341,165,329,2.5,1.6);
 for(let s of [-1,1]){
   box(l,m.al,171*s,337,151,23,7,26,3);
   bolt(l,175*s,342,145,'y',4.3)
 }
 for(let x of X){
   const len=Math.hypot(87,88),rise=len-63.5;
   const d=sub(h,x,236+rise*87/len,17+rise*88/len,Math.atan2(88,87)),p=sub(l,x,288,138,Math.atan2(19,49));
   function stack(g,profile){
     for(let [y0,y1,r,mat,r2=r] of profile)cyl(g,mat,0,(y0+y1)/2,0,r2,y1-y0,'y',18,r);
   }
   stack(d,[[-rise,2-rise,1.55,m.dark,2.6],[2-rise,-2,2.6,m.chrome],[4-rise,6-rise,2.85,m.white],[-2,5,3.8,m.light,6.6],[5,10,6.6,m.steel],[5,7,7.1,m.copper],[10,14,8,m.steel],[14,34,8.6,m.dark],[34,39,9.7,m.light],[39,43,8,m.rubber],[43,51,10.7,m.steel],[51,58,11,m.light]]);
   box(d,m.black,0,25,-8,11,20,10,2);
   const dp=sub(d,0,36,-13,-1.2);plug(dp,0,0,0);
   box(d,m.steel,0,51,0,51,7,20,3);
   for(let s of [-1,1]){
     cyl(d,m.al,s*20,42,0,5.8,27,'y',14);
     bolt(d,s*20,57,0,'y',3.9)
   }
   stack(p,[[-6,8,3.8,m.steel],[4,7,5.3,m.rubber],[8,12,6.7,m.al],[12,31,8.6,m.dark],[30,35,7,m.light],[35,38,5.6,m.rubber],[38,48,9.7,m.al]]);
   plug(p,0,21,11);
   for(let s of [-1,1])box(p,m.steel,8.3*s,36,0,1.5,11,13,1);
   pipe(l,m.rubber,[[x,307,157],[x,308,165],[x+10,313,176],[x+15,323,179]],2.5);
 }
 box(l,m.black,8,324,180,302,10,11,3);
 for(let x of [-121,-30,61,152])box(l,m.dark,x,324,180,8,12,13,1);
 plug(l,-148,324,183,18);
 cyl(l,m.steel,143,341,174,10,20,'z',20);plug(l,143,341,190,17);
 // Pump flange, tappet and its two dedicated lines (13_2528).
 const pump=sub(h,-140,380,96,.44);
 for(let [y,r,d,mat] of [[-25,10,19,m.dark],[-16,11,7,m.steel],[-7,12,16,m.al],[0,20,7,m.al],[6,17,5,m.dark],[17,19,21,m.steel],[29,20,4,m.light],[33,18,4,m.al]])
   cyl(pump,mat,0,y,0,r,d,'y',28);
 for(let i=0;i<4;i++)cyl(pump,m.chrome,0,-10+i*2.7,0,13,1.3,'y',24);
 box(pump,m.rubber,0,-4,0,66,2.4,22,1);
 box(pump,m.al,0,0,0,66,6.6,22,3);
 for(let s of [-1,1]){bolt(pump,s*27,5,0,'y',5);hex(pump,22*s,17,0,'x')}
 cyl(pump,m.dark,0,17,20,8,13,'z',18);plug(pump,0,17,31,16);
 pipe(h,m.light,[[-113,395,103],[-98,395,103],[-85,387,109],[-72,386,122],[-58,383,112],[-53,349,105],[-53,330,105]],3.1);
 hex(h,-53,337,105,'y');
 pipe(h,m.steel,[[-166,395,103],[-187,395,103],[-198,382,122],[-198,366,147],[-177,361,157],[-131,362,157],[-97,359,157],[-97,342,157]],4);
 hex(h,-97,348,157,'y');
 pipe(l,m.al,[[28,341,157],[28,355,157],[14,365,157],[-14,365,157]],4.7);
 pipe(l,m.rubber,[[-14,365,157],[-33,365,157],[-45,370,172],[-65,375,183],[-146,375,185],[-161,376,185]],6.5);
 for(let x of [-159,-150])shaft(l,m.steel,x,376,185,5,8,8,16);
 hex(l,-16,365,157,'x',8);
 // Single turbine fed by the two stacked passages of the integrated manifold.
 const flange=new T.Shape([[-42,-8],[-34,-31],[-24,-33],[24,-33],[34,-31],[42,-8],[42,8],[34,31],[24,33],[-24,33],[-34,31],[-42,8]].map(([x,y])=>new T.Vector2(x,y)));
 for(let s of [-1,1]){
   const hole=new T.Path();hole.absellipse(0,14*s,23,9.7,0,tau,true,0);flange.holes.push(hole)
 }
 for(let [mat,z,d] of [[m.chain,-95.6,1.6],[m.iron,-105,9.4]]){
   const f=extrude(t,mat,flange,d);f.position.set(0,270,z)
 }
 for(let s of [-1,1])for(let q of [-1,1]){
   cyl(t,m.steel,30*s,270+20*q,-103,3.8,20,'z',12);
   bolt(t,30*s,270+20*q,-108,'z',6,-1)
 }
 for(let s of [-1,1]){
   let z=270+14*s;pipe(t,m.iron,[[0,z,-105],[0,z,-125],[0,z-2,-152],[0,z-7,-179],[0,z-19,-204]],12.7).scale.x=1.96;
 }
 const H=217,K=-185;
 // Scroll centres grow away from the shaft. Each starts under its outlet.
 function scroll(x,mat,start,R,width){
   const v=[],n=[],idx=[],N=64,P=22;
   for(let i=0;i<=N;i++){
     let u=i/N,b=start+tau*u,r=R-5+10*u,w=width*(.49+.53*u);
     for(let j=0;j<P;j++){
       let a=tau*j/P,p=r+w*cos(a);
       v.push(x+w*sin(a),H+p*cos(b),K+p*sin(b));n.push(sin(a),cos(b)*cos(a),sin(b)*cos(a));
       if(i<N){let f=i*P+j,g=i*P+(j+1)%P;idx.push(f,f+P,g,g,f+P,g+P)}
     }
   }
   const geo=new T.BufferGeometry();geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('normal',new T.Float32BufferAttribute(n,3));t.add(new T.Mesh(geo,mat))
 }
 scroll(0,m.iron,0,39,22);
 shaft(t,m.iron,0,H,K,41,38,42);shaft(t,m.iron,28,H,K,23,40,31);
 shaft(t,m.dark,-38,H,K,38,25);
 for(let [x,r,mat] of [[-23,36,m.chain],[-29,30,m.steel],[-48,34,m.dark],[-52,38,m.light]])
   shaft(t,mat,x,H,K,5,r);
 scroll(-73,m.al,Math.PI,38,19);
 shaft(t,m.al,-66,H,K,26,38,43);
 shaft(t,m.al,-88,H,K,22,30,39);
 ring(t,m.al,-106,H,K,30,24,16,'x',36);
 bead(t,m.steel,-111,H,K,30);
 // Inlet elbow and the compressor outlet stub.
 pipe(t,m.al,[[-113,H,K],[-130,H,K],[-151,224,K],[-160,246,K],[-160,275,K]],28);
 ring(t,m.al,-160,279,K,31,25,11,'y',40);
 ring(t,m.light,-160,286,K,33,25,5,'y',40);
 ring(t,m.rubber,-160,289,K,29,25,2,'y',36);
 pipe(t,m.al,[[-73,181,-199],[-80,166,-193],[-103,157,K],[-157,157,K]],19);
 ring(t,m.light,-155,157,K,22,17,9,'x',32);
 // Compressor bypass valve, electric wastegate actuator, lever and rod.
 const bypass=sub(t,-85,209,-231);bypass.rotation.y=Math.PI;
 cyl(bypass,m.al,0,0,0,20,15,'z',24);cyl(bypass,m.black,0,0,14,16,19,'z',24);
 for(let i=0;i<3;i++)bolt(bypass,18*cos(i*tau/3),18*sin(i*tau/3),10,'z',3.3);
 plug(bypass,0,0,28);
 box(t,m.steel,-56,262,-226,75,7,32,3);
 box(t,m.black,-59,278,-232,60,28,32,7);
 shaft(t,m.dark,-61,277,-244,51,13);shaft(t,m.steel,-30,277,-244,10,9);
 for(let i=0;i<4;i++)box(t,m.black,-79+11*i,277,-247,2,23,16,1);
 shaft(t,m.chrome,1,277,-244,54,3);hex(t,9,277,-244,'x',5);
 box(t,m.steel,27,263,-244,10,38,5,2).rotation.z=-.16;
 cyl(t,m.dark,24,248,-234,5,25,'z',16);bolt(t,24,248,-249,'z',4,-1);
 bolt(t,29,277,-249,'z',4,-1);
 // Oil supply, return and water hoses.
 pipe(t,m.steel,[[-36,238,K],[-36,258,K],[-46,275,-158],[-60,279,-130],[-60,300,-77]],3.8);
 hex(t,-36,246,K,'y');
 pipe(t,m.dark,[[-36,193,K],[-36,165,K],[-27,141,-164],[-24,125,-105],[-24,125,-76]],8);
 for(let j=0;j<5;j++)cyl(t,m.steel,-36,187-j*4,K,9.5,2,'y',16);
 pipe(t,m.steel,[[-38,217,-162],[-42,217,-131],[-74,213,-119],[-93,177,-103],[-93,177,-75]],5);
 pipe(t,m.steel,[[-38,217,-207],[-38,187,-219],[-21,158,-208],[2,151,-161],[15,164,-109],[48,171,-79]],5);
 for(let z of [-158,-211])hex(t,-38,217,z,'z');
 // Exhaust-side canister with two separate formed heat shields (11_9090).
 for(let [x,d,r,s,mat] of [[43,8,34,34,m.steel],[56,20,30,51,m.iron],[124,116,51,51,m.steel],[195,26,51,25,m.iron],[214,12,25,25,m.steel]])
   shaft(t,mat,x,H,K,d,r,s,48);
 for(let [x,r] of [[42,35],[69,51],[132,51],[180,51],[215,25]])bead(t,m.light,x,H,K,r,2.1);
 cyl(t,m.void,220.4,H,K,21,1,'x');
 cyl(t,m.steel,179,255,-219,8,23,'y',18);
 hex(t,179,270,-219,'y');cyl(t,m.dark,179,280,-219,5,17,'y',14);
 for(let s of [-1,1]){
   const shield=sub(t,121,H,K,s<0?Math.PI:0);
   const sh=new T.Shape();sh.absarc(0,0,61,-1.27,1.27,false);sh.absarc(0,0,58,1.27,-1.27,true);sh.closePath();
   const shell=extrude(shield,m.al,sh,164,.8);shell.rotation.set(0,Math.PI/2,Math.PI/2);shell.position.x=-82;
   for(let z of [-55,55])box(shield,m.light,0,18,z,166,10,3,1.3);
   for(let x of [-66,-55,23,34,65]){
     const rib=[];for(let i=-6;i<=6;i++)rib.push([x,61*cos(i*.18),61*sin(i*.18)]);
     pipe(shield,m.light,rib,1.5)
   }
   for(let x of [-33,48])bolt(shield,x,63,0,'y',5)
 }
 // Air-to-air heat exchanger. Ducts deliberately abbreviated to nearby
 // installation points rather than attempting to model the vehicle body.
 box(c,m.dark,0,45,405,416,107,48,2);
 for(let y=-10;y<=100;y+=11)box(c,m.al,0,y,405,423,3.8,53,1.4);
 for(let s of [-1,1]){
   let z=405+s*24.6;
   for(let i=0;i<130;i++)box(c,m.steel,(i-64.5)*3.2,45,z,.9,107,1.7);
   let x=231*s;
   box(c,m.black,x,45,405,48,110,56,11);
   box(c,m.dark,210*s,45,405,6,117,60,2);
   for(let j=0;j<7;j++)box(c,m.dark,x,j*14+3,405,50,3.1,59,1.5);
   for(let k of [-1,1]){
     box(c,m.black,x+k*10,45,405,2.7,99,60,1);
     box(c,m.dark,x+k*8,102,405,9,16,19,2)
   }
   cyl(c,m.black,x,48,361,24.5,50,'z',28);
   for(let j=0;j<3;j++)cyl(c,j===1?m.steel:m.dark,x,48,337+j*6,27-j%2,5,'z',28)
 }
 const hot=part('hotpipe'),cold=part('coldpipe');
 pipe(hot,m.dark,[[-160,157,K],[-212,157,K],[-269,144,-162],[-299,103,-101],[-299,82,-23],[-299,73,125],[-291,57,197],[-240,48,256],[-231,48,290],[-231,48,337]],21.5);
 for(let x of [-167,-176,-201])shaft(hot,x===-176?m.steel:m.rubber,x,157,K,8,24);
 pipe(cold,m.rubber,[[265,Y,Z],[287,Y,Z],[307,195,206],[300,143,237],[269,109,263],[236,72,296],[231,48,337]],23.7);
 for(let i=0;i<6;i++)cyl(hot,m.black,-231,48,284+i*9,24,5,'z',22);
 for(let x of [269,278])shaft(cold,x===269?m.steel:m.black,x,Y,Z,7,28)
 // 13_2530: moulded two-piece air cleaner, filter, fresh-air duct and
 // temperature sensor. Part locations are representative of the transverse package.
 const filter=part('airbox'),f=sub(filter,-350,304,16);
 const outline=[[-93,-60],[-82,-78],[36,-78],[89,-30],[89,50],[58,80],[-76,80],[-93,65]];
 // Loft several asymmetric plan views. The open faces at the filter joint
 // are filled by the two lips and the rubber rim of the filter element.
 function loft(mat,levels,cap=0){
   const verts=[], idx=[],N=outline.length;
   for(let j=0;j<levels.length;j++){
     let [y,k,u=0,v=0]=levels[j];
     outline.forEach(([x,z],i)=>{
       verts.push(x*k+u,y,z*k+v);
       let a=j*N+i,b=j*N+(i+1)%N;
       if(j)idx.push(a-N,a,b,b,b-N,a-N)
     })
   }
   if(cap!==0){
     let start=cap>0?(levels.length-1)*N:0;
     for(let i=1;i<N-1;i++)idx.push(start,start+i+(cap>0?1:0),start+i+(cap<0?1:0));
   }
   let geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(idx);
   geo=geo.toNonIndexed();geo.computeVertexNormals();f.add(new T.Mesh(geo,mat))
 }
 loft(m.black,[[-85,.67],[-81,.74],[-55,.84],[-11,.985],[-7,.993]],-1);
 loft(m.dark,[[-10,.985],[-9,1.032],[-4,1.032],[-3,1]]);
 loft(m.rubber,[[-4,1],[3,1]]);
 loft(m.copper,[[-1.3,1.001],[.5,1.001]]);
 loft(m.dark,[[2,1],[3,1.032],[8,1.032],[9,.992]]);
 loft(m.black,[[8,.992],[31,.968,-1,-1],[49,.89,-5,-5],[64,.64,-15,-18],[71,.40,-22,-27],[72,.32,-23,-29]],1);
 // Filter pleats inside the sealed housing.
 for(let i=-16;i<=16;i++)box(f,m.white,i*3.48,-12,0,1.7,21,105).rotation.z=i%2?.1:-.1;
 for(let q of [-1,1]){
   for(let x of [-55,-35,-15,5,25]){
     box(f,m.black,x,-33,71*q,3,48,9,1).rotation.x=.228*q
   }
   for(let z of [-17,3,23,43])box(f,m.black,86*q,-30,z,11,45,3,1).rotation.z=-q*.22;
   for(let z of [1,17,33])box(f,m.black,84*q,23,z,9,31,3,1).rotation.z=q*.2;
   for(let x of [-65,19]){
     box(f,m.black,x,0,82*q,20,23,9,1.7);
     box(f,m.dark,x,4,87*q,14,9,3,1);
     box(f,m.steel,x,1,89*q,10,2,1)
   }
 }
 for(let [x,z] of [[-89,53],[88,29],[-62,-79]]){
   box(f,m.black,x*.92,-50,z*.92,27,15,27,4);
   cyl(f,m.rubber,x,-58,z,10.5,18,'y',22);
   cyl(f,m.steel,x,-67,z,4.2,8,'y',16);
   bolt(f,x,-47,z,'y',5)
 }
 // Front intake snorkel with an inset grille, three pinned mounting points.
 box(f,m.black,-3,-40,117,105,47,105,10);
 box(f,m.black,-2,-37,171,153,49,65,11);
 box(f,m.dark,-2,-41,205,151,43,9,4);
 box(f,m.void,-2,-41,210,142,35,3,3);
 for(let i=-10;i<=10;i++)box(f,m.black,-2+i*6.7,-41,212,1.6,36,5);
 for(let i=-2;i<=2;i++)box(f,m.black,-2,-41+i*7,212,142,1.6,5);
 for(let [x,z] of [[-83,187],[80,190],[78,157]]){
   box(f,m.black,x,-36,z,34,10,22,3);cyl(f,m.dark,x,-30,z,7,4,'y',14);
   cyl(f,m.rubber,x,-27,z,4,4,'y',12)
 }
 // 13_2529: flexible bellows, resonator and filtered-air elbow at the compressor.
 const C=-377, CY=339;
 cyl(filter,m.black,C,CY,-62,29,53,'z',36);
 cyl(filter,m.dark,C,CY,-84,31.5,6,'z',36);
 box(filter,m.black,C+28,CY,-73,11,37,17,2);
 for(let u of [-12,12])bolt(filter,C+35,CY+u,-73,'x',3.6);
 const sensor=sub(filter,C+40,CY,-73);sensor.rotation.y=Math.PI/2;plug(sensor,0,0,0,17);
 cyl(filter,m.rubber,C,CY,-112,29.3,51,'z',36);
 for(let i=0;i<8;i++)cyl(filter,m.black,C,CY,-91-i*5.7,31.3,2.8,'z',32);
 for(let z of [-87,-136])cyl(filter,m.steel,C,CY,z,31,4,'z',36);
 pipe(filter,m.black,[[C,CY,-138],[C,CY,-147],[-365,340,-173],[-340,342,-184],[-285,342,-185],[-213,342,-185],[-183,340,-185],[-163,324,-185],[-160,299,-185]],29.4);
 box(filter,m.black,-254,340,-185,154,64,64,17);
 box(filter,m.dark,-254,337,-185,159,4,68,1.9);
 for(let x of [-325,-309,-199,-184])box(filter,m.black,x,338,-185,4,65,67,1.9);
 for(let x of [-296,-209]){
   box(filter,m.black,x,329,-150,22,17,19,3);
   bolt(filter,x,340,-147,'y',5);
 }
 cyl(filter,m.black,-160,297,K,32,14,'y',36);
 ring(filter,m.steel,-160,295,K,33,31,3,'y',36);
 box(filter,m.steel,-160,295,K+33,17,5,5,1)
}
