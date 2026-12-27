// Nominal sizes in millimetres. Four throws, paired outer and inner pistons.
// Piston pin heights follow the slider-crank geometry. Web outlines,
// gear tooth counts, rod shape and piston crown are illustrative.
export function rotating({T,part,m,box,cyl,ring,pipe,bolt,extrude}) {
  const shaft=part('crank'), set=part('pistons'), pi=Math.PI;
  const radius=47.3, rodLength=148.2, theta=0;
  const throwHeight=radius*Math.cos(theta), throwOffset=radius*Math.sin(theta);
  const rodRise=Math.sqrt(rodLength**2-throwOffset**2);
  const group=(parent,x,y,z,a=0)=>{
    const g=new T.Group();
    g.position.set(x,y,z);
    g.rotation.x=a;
    parent.add(g);
    return g;
  };
  // Extrude the outline in the crankshaft direction.
  function cheek(g,mat,s,x,w,b) {
    const obj=extrude(g,mat,s,w-2*b,b);
    obj.rotation.y=pi/2;
    obj.position.x=x-w/2+b;
    return obj;
  }
  function turned(g,mat,profile,sides=48,start=0,arc=2*pi) {
    const geo=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),sides,start,arc);
    const mesh=new T.Mesh(geo,mat);
    g.add(mesh);
    return mesh;
  }
  const web=new T.Shape();
  web.moveTo(-24,47.3);
  web.bezierCurveTo(-24,78,24,78,24,47.3);
  web.lineTo(24,18);
  web.quadraticCurveTo(25,2,46,-19);
  web.lineTo(49,-32);
  web.quadraticCurveTo(51,-39,43,-45.5);
  web.bezierCurveTo(19,-68.5,-19,-68.5,-43,-45.5);
  web.quadraticCurveTo(-51,-39,-49,-32);
  web.lineTo(-46,-19);
  web.quadraticCurveTo(-25,2,-24,18);
  web.closePath();
  const arm=new T.Shape();
  arm.moveTo(-19,24);
  arm.quadraticCurveTo(-11.5,26,-11.2,38);
  arm.lineTo(-8.1,126);
  arm.quadraticCurveTo(-7.9,133,-13.6,139.5);
  arm.lineTo(13.6,139.5);
  arm.quadraticCurveTo(7.9,133,8.1,126);
  arm.lineTo(11.2,38);
  arm.quadraticCurveTo(11.5,26,19,24);
  arm.closePath();
  const channel=new T.Shape();
  channel.moveTo(-5.4,39);
  channel.lineTo(-3.4,122);
  channel.bezierCurveTo(-3.4,130,3.4,130,3.4,122);
  channel.lineTo(5.4,39);
  channel.bezierCurveTo(5.4,31,-5.4,31,-5.4,39);
  arm.holes.push(channel);
  const caps=part('caps'),mains=part('mains'),block=part('block');
  function half(g,mat,r,R,w,x=0){
    const q=new T.Shape();
    for(let i=0;i<=36;i++){
      const a=i*pi/36;
      if(!i)q.moveTo(R,0);else q.lineTo(R*Math.cos(a),R*Math.sin(a));
    }
    for(let i=36;i>=0;i--)q.lineTo(r*Math.cos(i*pi/36),r*Math.sin(i*pi/36));
    q.closePath();
    cheek(g,mat,q,x,w,0);
  }
  for(let i=0;i<5;i++){
    const x=(i-2)*91;
    cyl(shaft,m.chrome,x,0,0,25,26,'x',56);
    for(const s of [-1,1]){
      const seat=group(s>0?block:mains,x,0,0,s>0?0:pi);
      half(seat,m.steel,25.15,27,19.5);
      half(seat,s>0?m.al:m.iron,27,38,19);
      half(seat,m.dark,25.08,25.3,1.9);
      if(i===2)for(const d of [-1,1])half(seat,m.brass,25.25,33,1.5,d*10.6);
      if(s>0)box(seat,m.al,0,56,0,18,45,68,2);
      for(const d of [-1,1]){
        box(seat,s>0?m.al:m.iron,0,s>0?19:16,d*41,19,s>0?38:32,28,2);
        cyl(seat,m.steel,0,1.6,d*45,9,3,'y',18);
        if(s<0){
          cyl(seat,m.iron,0,22,d*45,10,26);
          bolt(seat,0,38,d*45,'y',7.1);
        } else {
          box(seat,m.al,0,34,d*55,20,68,26,2);
          box(seat,m.al,0,54,d*31,19,52,22,1.7);
        }
      }
    }
    cyl(shaft,m.void,x,0,24.8,2.5,0.65,'z',14);
  }
  for(let i=0;i<4;i++){
    const x=(i-1.5)*91, phase=(i===0||i===3)?1:-1;
    const y=phase*throwHeight, z=phase*throwOffset;
    const crank=group(shaft,x,0,0,theta+(phase===1?0:pi));
    for(const s of [-1,1]){
      cheek(crank,m.steel,web,s*22.6,19.5,1.8);
      cyl(crank,m.dark,s*12.6,radius,0,25.8,1.6,'x');
      // Bored ends on the crank cheeks, offset balancing drillings.
      cyl(crank,m.dark,s*32.1,radius,0,14.2,1.25,'x');
      cyl(crank,m.void,s*32.8,radius,0,9.5,0.45,'x');
      ring(crank,m.al,s*32.9,radius,0,13.7,10.6,0.5,'x',24);
      for(const u of [-1,1]) {
        cyl(crank,m.void,s*32.4,-32,23*u,6.6,0.65,'x',20);
        ring(crank,m.al,s*32.65,-32,23*u,7.3,6.5,0.6,'x',20);
      }
    }
    cyl(crank,m.chrome,0,radius,0,25,25,'x',40);
    cyl(crank,m.void,0,radius,24.8,2.8,0.65,'z',16);
    const rod=group(set,x,y,z,Math.atan2(-z,rodRise));
    cheek(rod,m.al,arm,0,16,1.1);
    // Recesses in the connecting-rod forging.
    cheek(rod,m.steel,channel,0,5.5,0.45);
    const cap=group(caps,x,y,z,pi);
    for(const piece of [rod,cap]){
      half(piece,m.light,26.8,31.9,20.5);
      half(piece,m.steel,25.12,26.81,21);
      half(piece,m.al,31.7,33.2,10);
      for(const d of [-1,1]){
        cyl(piece,m.al,0,9.5,33*d,7.3,19,'y',20);
        box(piece,m.al,0,7,30.7*d,15,14,7,1);
        cyl(piece,m.dark,0,.4,33*d,7.45,.8,'y',20);
        if(piece===cap)bolt(piece,0,21.5,33*d,'y',5.9);
        else cyl(piece,m.steel,0,19,33*d,4.35,1,'y',16);
      }
    }
    ring(rod,m.light,0,rodLength,0,15.6,11.9,20.6,'x',32);
    ring(rod,m.brass,0,rodLength,0,12,11.05,21,'x',32);
    const piston=group(set,x,y+rodRise,0);
    // Central bowl and four machined reliefs following the parts drawing.
    turned(piston,m.light,[[0,11.8],[36,11.8],[39.9,11],[40.6,11.6],[40.6,28.7],[39.8,29.5]],72);
    const crown=new T.PlaneGeometry(1,1,72,16),pos=crown.attributes.position;
    for(let j=0;j<=16;j++)for(let k=0;k<=72;k++){
      const a=-k*pi/36, r=j*39.8/16, x=r*Math.cos(a),z=r*Math.sin(a);
      const bowl=3.9*Math.max(0,1-(r/26)**4);
      const cut=Math.min(1,Math.max(0,15.2-Math.hypot(Math.abs(x)-16.8,Math.abs(z)-15.3)));
      pos.setXYZ(73*j+k,x,29.5-Math.max(bowl,cut*(4.4-Math.abs(z)*.12)),z);
    }
    crown.computeVertexNormals();
    piston.add(new T.Mesh(crown,m.light));
    // Crown land, upper and lower compression rings and three-piece oil ring.
    for(const [h,t] of [[24.3,1.55],[19.9,1.75],[14.5,3.1]]){
      cyl(piston,m.dark,0,h,0,40.79,t+0.65,'y',56);
      if(h>15) cyl(piston,m.steel,0,h,0,40.93,t-0.18,'y',56);
      else {
        for(const v of [-1,1])
          cyl(piston,m.chrome,0,h+v*1.14,0,40.89,0.5,'y',56);
        for(let k=0;k<24;k++){
          const a=k*pi/12;
          const slot=box(piston,m.void,40.76*Math.sin(a),h,40.76*Math.cos(a),4.6,1.15,0.38,0);
          slot.rotation.y=a;
        }
      }
    }
    // Piston skirt is open at both sides so the wrist pin is visible.
    for(const s of [-1,1]) {
      const start=(s===1?0:pi)-0.765;
      const profile=[[36.7,12.7],[36.7,-16],[37.6,-17],[39.6,-17.25],[40.3,-16.3],[40.75,2],[40.5,12.75],[36.7,12.7]];
      turned(piston,m.al,profile,22,start,1.53);
      turned(piston,m.steel,[[40.51,-12.5],[40.87,2],[40.71,5.9]],20,start+0.13,1.27);
      for(const angle of [start,start+1.53]){
        const wall=box(piston,m.al,38.67*Math.sin(angle),-4.1,38.67*Math.cos(angle),1.25,24.8,3.8,0.4);
        wall.rotation.y=angle;
      }
      ring(piston,m.al,s*23,0,0,15.35,11.05,21.9,'x',32);
      ring(piston,m.dark,s*33.9,0,0,12.6,11.05,0.85,'x',32);
      ring(piston,m.chrome,s*34.7,0,0,11.94,10.34,0.86,'x',32);
      for(const v of [-1,1]){
        box(piston,m.al,20.9*s,0,17*v,15,19,12,3);
        box(piston,m.al,22.9*s,-1,25*v,7.5,21,13.2,2);
      }
    }
    ring(piston,m.chrome,0,0,0,10.95,6.1,68.3,'x',32);
  }
  // Spur gear outline. Teeth and web details inferred from assembly illustrations.
  function gear(g,r,count,w,bore,holes=0,mat=m.steel){
    const body=new T.Shape();
    for(let i=0;i<count;i++)for(const [u,d] of [[0,-1.25],[.16,-1.25],[.31,1.15],[.59,1.15],[.74,-1.25]]){
      const a=2*pi*(i+u)/count;
      body[i||u?'lineTo':'moveTo']((r+d)*Math.cos(a),(r+d)*Math.sin(a));
    }
    body.closePath();
    function cut(y,z,v){const h=new T.Path();h.absarc(-z,y,v,0,2*pi,true);body.holes.push(h)}
    cut(0,0,bore);
    for(let i=0;i<holes;i++)cut(.66*r*Math.cos(i*2*pi/holes),.66*r*Math.sin(i*2*pi/holes),.149*r);
    cheek(g,mat,body,0,w,0);
  }
  cyl(shaft,m.chrome,-213.5,0,0,15,37,'x');
  box(shaft,m.steel,-219,15.75,0,19,3,5,.5);
  cyl(shaft,m.chrome,217.5,0,0,13,45,'x');
  ring(shaft,m.al,246,0,0,48,13,12,'x',56);
  ring(shaft,m.chrome,235.25,0,0,44.95,13,9.5,'x',56);
  ring(shaft,m.steel,247,0,0,24,16,11,'x',48);
  for(let i=0;i<8;i++){
    const a=pi*i/4;
    cyl(shaft,m.void,252,36*Math.sin(a),36*Math.cos(a),6,.7,'x',16);
  }
  cyl(shaft,m.chrome,254,15,39,4,8,'x');
  // Twin mass flywheel: starter ring, splined hub and six damper sectors.
  const wheel=part('flywheel');
  gear(group(wheel,258,0,0),145,132,11,130);
  for(const [x,r,ri,d,mat] of [[266,135,17,27,m.steel],[281,141,125,32,m.iron],[301,139,133,29,m.steel],[287,128,73,14,m.dark],[293,86,75,18,m.steel],[287,71,16,16,m.al],[297,62,15,8,m.steel],[302,27,15,7,m.dark],[310,138,133,19,m.al]]){
    ring(wheel,mat,x,0,0,r,ri,d,'x',72);
  }
  for(let i=0;i<32;i++){
    const tooth=group(wheel,281,0,0,i*pi/16);
    box(tooth,m.al,0,15,0,48,3,1.5);
  }
  for(let i=0;i<8;i++){
    const w=group(wheel,0,0,0,i*pi/4);
    cyl(w,m.dark,301,36,0,12,1,'x');
    ring(w,m.chrome,301.7,36,0,12,10,1.3,'x',24);
    bolt(w,304,36,0,'x',8);
    cyl(w,m.dark,301,51,18,3.8,1,'x',12);
  }
  for(let i=0;i<6;i++){
    const w=group(wheel,0,0,0,i*pi/3);
    const sector=new T.Shape();
    sector.absarc(0,0,127,-.45,.45,false);sector.absarc(0,0,90,.45,-.45,true);sector.closePath();
    cheek(w,m.iron,sector,305,21,1);
    for(const s of [-1,1]){
      const tab=group(w,314,0,0,s*.24);
      box(tab,m.steel,0,0,-109,6,29,12,2);
      for(const d of [-1,1])cyl(tab,m.dark,4,8*d,-109,3.6,2,'x',10);
      cyl(w,m.light,316,s*13,-117,2.4,1.4,'x',10);
    }
  }
  // Crank gear, opposite-rotating balance shafts, idler and roller bearings.
  const balance=part('balance');
  gear(group(shaft,199,0,0),62,96,7.8,13.1);
  ring(shaft,m.dark,203,0,0,58,55,1,'x',64);
  ring(shaft,m.steel,203,0,0,31,13,1.1,'x',44);
  for(const z of [-88,93]){
    const b=group(balance,0,31,z);
    cyl(b,m.steel,4,0,0,8.5,374,'x',24);
    for(const x of [-179,-99,99,179])ring(b,m.chrome,x,0,0,12,8.5,13,'x',24);
    for(const x of [-99,99]){
      ring(b,m.dark,x,0,0,16.9,14.4,18,'x',32);
      for(let i=0;i<21;i++){
        const a=i*2*pi/21;
        cyl(b,m.chrome,x,13.7*Math.cos(a),13.7*Math.sin(a),1.8,16,'x',8);
      }
    }
    for(const [x,w] of [[0,165],[-139,48],[139,48]]){
      half(b,m.steel,1,13.5,w,x);
      box(b,m.steel,x,1,0,w,8,25,2.8);
    }
    gear(group(b,199,0,0),31,48,8,8.5,6);
    cyl(b,m.steel,197,0,0,13,24,'x');
    bolt(b,211,0,0,'x',6.5);
  }
  const idler=group(balance,199,-31,88);
  gear(idler,31,48,8,11);
  ring(idler,m.dark,4.2,0,0,27,19,1,'x',24);
  ring(idler,m.chrome,4.4,0,0,18,10,2,'x',24);
  cyl(idler,m.steel,-2,0,0,11,23,'x');
  bolt(idler,12,0,0,'x',7);
  // Dedicated oil-pump chain and two sprockets. Curved pickup and strainer.
  const oil=part('oilpump'), ox=208, height=113, R=22;
  gear(group(oil,ox,0,0),R,18,5,13.3);
  gear(group(oil,ox,-height,0),R,18,5,6,6);
  bolt(oil,ox+5,-height,0,'x',5.5);
  const L=2*(height+pi*R);
  function pin(t){
    if(t<height)return [-t,R];
    t-=height;
    if(t<pi*R)return [-height-R*Math.sin(t/R),R*Math.cos(t/R)];
    t-=pi*R;
    if(t<height)return [t-height,-R];
    t-=height;
    return [R*Math.sin(t/R),-R*Math.cos(t/R)];
  }
  for(let i=0;i<48;i++){
    const [y,z]=pin(i*L/48),[v,u]=pin((i+1)*L/48);
    cyl(oil,m.dark,ox,y,z,2.1,8.5,'x',10);
    cyl(oil,m.light,ox,y,z,1.3,9,'x',8);
    for(const s of [-1,1])box(oil,i%2?m.chain:m.steel,ox+s*(3+i%2*.7),(y+v)/2,(z+u)/2,.85,9,4.2).rotation.x=Math.atan2(u-z,v-y);
  }
  const pump=group(oil,ox-10,-height,0);
  cyl(pump,m.steel,1,0,0,6,17,'x');
  box(pump,m.al,-27,0,0,50,53,75,9);
  cyl(pump,m.steel,-4,0,0,24,8,'x');
  ring(pump,m.light,0,0,0,13,6,5,'x');
  for(const s of [-1,1])for(const d of [-1,1]){
    cyl(pump,m.al,-21,s*20,d*32,7,43,'x',18);
    bolt(pump,2,s*20,d*32,'x',4.5);
    const foot=s<0?-101:-11;
    cyl(pump,m.al,foot,41,52*d,9,10);
    pipe(pump,m.steel,[[foot,40,52*d],[-50,0,35*d],[-6,0,35*d],[foot,40,52*d]],4.7);
    bolt(pump,foot,33,52*d,'y',5.8,-1);
  }
  pipe(pump,m.dark,[[-53,-3,15],[-85,-4,15],[-110,-8,8],[-142,-13,0],[-162,-26,0]],10);
  cyl(pump,m.steel,-162,-28,0,14,12,'y',32,31);
  ring(pump,m.al,-162,-34,0,33,26,4);
  cyl(pump,m.dark,-162,-34,0,26,2);
  for(let i=-6;i<=6;i++)box(pump,m.steel,-162+i*3.6,-35,0,1.4,1.5,2*Math.sqrt(650-i*i*13));
}
