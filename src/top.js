// Nominal dimensions for an illustrative B48 cylinder head assembly, millimetres.
export function top({T,part,m,box,cyl,ring,pipe,bolt,extrude}){
  const cams=part('cams'), valves=part('valves'), cover=part('cover'), ignition=part('ignition');
  const pi=Math.PI, tau=2*pi;
  const X=[-136.5,-45.5,45.5,136.5];
  function local(parent,x,y,z){
    const g=new T.Group();
    g.position.set(x,y,z);parent.add(g);return g;
  }
  function disk(g,mat,y,r,h,segments=24,base=r){
    return cyl(g,mat,0,y,0,r,h,'y',segments,base);
  }
  function band(g,mat,y,r,ri,h,segments=24){
    return ring(g,mat,0,y,0,r,ri,h,'y',segments);
  }


  // Geometry inferred from BMW 61EE sheets 530312, 530094 and 547213.
  // Non-catalogue dimensions and the internal passages are illustrative.
  const head=part('head'), eccentric=part('valvetronic'), shroud=part('shroud');
  const sides=[-1,1], webs=[-182,-91,0,91,182];
  function poly(points,r=0,hole=false){
    const p=points.map(a=>new T.Vector2(...a)), n=p.length;
    const q=hole?new T.Path():new T.Shape();
    const f=(v,d)=>v.clone().lerp(d,Math.min(.48,r/v.distanceTo(d)));
    p.forEach((v,i)=>{
      const a=f(v,p[(i+n-1)%n]),b=f(v,p[(i+1)%n]);
      q[i?'lineTo':'moveTo'](a.x,a.y);
      if(r)q.quadraticCurveTo(v.x,v.y,b.x,b.y);
    });
    q.closePath();return q;
  }
  function hole(q,x,y,a,b=a,n=20){
    q.holes.push(poly(Array.from({length:n},(_,i)=>[x+a*Math.cos(i*tau/n),y+b*Math.sin(i*tau/n)]),0,true));
  }
  function shelf(g,mat,q,y,h,r=0){
    const mesh=extrude(g,mat,q,h,r);
    mesh.rotation.x=pi/2;mesh.position.y=y+h;return mesh;
  }
  function face(g,mat,q,z,h,r=0){
    const mesh=extrude(g,mat,q,h,r);mesh.position.z=z;return mesh;
  }
  function across(g,mat,q,x,h,r=0){
    const mesh=extrude(g,mat,q,h,r);
    mesh.rotation.y=-pi/2;mesh.position.x=x+h/2;return mesh;
  }
  const mirrored=arr=>[...arr,...arr.slice().reverse().map(([x,z])=>[x,-z])];
  const base=mirrored([[-196,63],[-185,74],[-154,74],[-145,69],[-118,69],[-109,74],[-73,74],[-65,69],[-25,69],[-17,74],[16,74],[24,69],[62,69],[72,74],[106,74],[114,69],[149,69],[158,74],[185,74],[197,62]]);
  for(let layer=0;layer<3;layer++){
    // Clearance above the intake-side divider for the steep DI nozzles.
    const upperEdge=[[-196,63],[-185,74],...X.flatMap(x=>[[x-22,74],[x-11,53],[x+11,53],[x+22,74]]),[185,74],[197,62]];
    const q=poly(layer===2?[...upperEdge,...base.slice(base.length/2)]:base,4);
    for(const x of X){
      if(!layer)hole(q,x,0,40,40,40);
      else hole(q,x,0,layer===1?6.7:11.2);
      if(layer===1)hole(q,x,19.5,3.55,7.3);
      for(const s of sides)for(const d of sides){
        if(layer===1)hole(q,x+d*18,s*18.6,s>0?13.25:11.85);
        if(layer===2)hole(q,x+d*18,s*30.7,6,7.8,14);
        if(!layer)q.holes.push(poly([[7,51],[30,42],[33,46],[27,52],[8,58]].map(([u,w])=>[x+d*u,s*w]),2.4,true));
      }
    }
    for(const x of webs)for(const s of sides){
      hole(q,x,s*56,6.2,6.2,12);
      hole(q,x,s*33,3.8,3.8,10);
    }
    for(const s of sides)hole(q,s*187,0,4.4);
    shelf(head,layer?m.al:m.light,q,[227,236,284][layer],[9,5,7][layer]);
  }
  // Loft the two valve throats into each oval inlet. The two exhaust collectors
  // group cylinders 1+4 and 2+3 and terminate at stacked flange openings.
  function duct(stations){
    const vertices=[],faces=[], N=24;
    // Sample the short bend under each guide more closely so the stem
    // and its sleeve can pass through the upper wall of the gas port.
    const [axisX,,z0]=stations[0], axisSide=Math.sign(z0);
    const bend=[];
    for(let i=1;i<10;i++)bend.push(stations[1].map((v,d)=>v+(stations[2][d]-v)*i/10));
    stations.splice(2,0,...bend);
    function nearGuide(i){
      const x=vertices[3*i]-axisX, y=vertices[3*i+1]-231;
      const z=vertices[3*i+2]*axisSide-16.9;
      return y>20&&Math.hypot(x,z*Math.cos(.242)-y*Math.sin(.242))<4.6;
    }
    stations.forEach(([x,y,z,a,b,angle],j)=>{
      for(let i=0;i<N;i++){
        const u=tau*i/N,v=b*Math.sin(u);
        vertices.push(x+a*Math.cos(u),y+v*Math.sin(angle),z+v*Math.cos(angle));
      }
      if(j)for(let i=0;i<N;i++){
        const k=j*N+i,h=j*N+(i+1)%N;
        if(![k-N,h-N,h,k].some(nearGuide))faces.push(k-N,h-N,h,k-N,h,k);
      }
    });
    const geom=new T.BufferGeometry();
    geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geom.setIndex(faces);geom.computeVertexNormals();
    head.add(new T.Mesh(geom,m.iron));
    const rev=geom.clone();rev.setIndex(faces.reverse());rev.computeVertexNormals();
    head.add(new T.Mesh(rev,m.steel));
  }
  for(const [i,x] of X.entries()){
    ring(head,m.al,x,247,0,10.8,6.6,13,'y',18);
    ring(head,m.al,x,268.5,0,13.4,10.2,31,'y',24);
    ring(head,m.al,x,310.5,0,15.2,11.1,40,'y',24);
    ring(head,m.light,x,330,0,16.3,11.15,3.2,'y',24);
    for(const d of sides){
      const u=x+d*18,t=i===0||i===3?284:256;
      duct([[u,241,18.6,13.25,13.25,0],[u,252,24,12.4,12.4,-.54],
        [x+d*16,263,38,11.9,13,-1.15],[x+d*15,265,58,8,11,-pi/2],
        [x+d*14,266,65.4,7,10,-pi/2]]);
      duct([[u,241,-18.6,11.85,11.85,0],[u,252,-25,11,11,.62],
        [x+d*11,258,-40,10.8,11,1.3],[x+d*11,261,-44,10.5,10,pi/2],
        ...((i===0||i===3)?[[.51*x+d*6,274,-39,8,7.6,pi/2]]:[]),
        [.26*x+d*7,t,-61,8,8,pi/2],[11*Math.sign(x)+d*5.5,t,-69.1,5.5,7.7,pi/2]]);
    }
  }
  // Port faces, counterbores and cast buttresses.
  const inlet=(h,notch=false)=>{
    const shoulders=notch?X.slice().reverse().flatMap(x=>[[x+17,h],[x+7,270],[x-7,270],[x-17,h]]):[];
    const q=poly([[-194,242],[194,242],[194,h],...shoulders,[-194,h]],4);
    for(const x of X){
      if(notch)q.holes.push(poly([[-21,259],[-12,253],[12,253],[21,259],[21,274],[16,282],[9,266],[-9,266],[-16,282],[-21,274]].map(([u,y])=>[x+u,y]),4,true));
      else hole(q,x,269,21.76,17,32);
      for(const s of sides)hole(q,x+35*s,269+12*s,4,4,12);
    }
    return q;
  };
  face(head,m.al,inlet(290,true),65,18);
  face(head,m.al,inlet(288),83,3);
  face(head,m.light,inlet(294),86,6);
  const outlet=poly([[-43,252],[-34,236],[34,236],[43,252],[43,288],[34,304],[-34,304],[-43,288]],6);
  const rear=poly([[-194,236],[194,236],[194,298],[-194,298]],6);
  for(const q of [outlet,rear])for(const s of sides){
    hole(q,0,270+s*14,23,9.7,32);
    for(const d of sides)hole(q,d*30,270+s*20,3.85,3.85,12);
  }
  face(head,m.light,outlet,-94,8);face(head,m.al,outlet,-86,13);
  face(head,m.al,rear,-73,5);
  for(const s of sides){
    box(head,m.al,192*s,273,0,9,78,139,3);
    for(const z of [-55,-23,18,55]){
      cyl(head,m.al,193.5*s,266,z,10,8,'x',18);
      ring(head,m.steel,198*s,266,z,8,4,1.6,'x',16);
      cyl(head,m.dark,198*s,266,z,4,1,'x',10);
      box(head,m.al,196*s,262,z,5,46,3,1);
    }
    if(s<0)box(head,m.al,0,303,76*s,383,27,9,2);
    else for(const x of webs){
      const end=Math.abs(x)>170;
      box(head,m.al,end?x*.95:x,301,76,end?34:68,24,9,1.5);
    }
    if(s<0)box(head,m.light,0,314,79*s,391,4,13,1);
    else for(const x of webs){
      const end=Math.abs(x)>170;
      box(head,m.light,end?x*.95:x,314,79,end?38:64,4,13,1);
    }
    box(head,m.al,0,241,69*s,385,6,12,1.6);
    for(const x of webs){
      ring(head,m.al,x,263,s*56,10.5,6.2,45,'y',16);
      // Open bolt seats between the risers. Ten M11 x 188 head bolts, 11_9081.
      ring(head,m.al,x,298,s*56,12,6.2,16,'y',24);
      const fix=part('headbolts'),z=s*56;
      ring(fix,m.steel,x,307.2,z,10.7,5.75,2.4,'y',24);
      cyl(fix,m.steel,x,214.4,z,4.87,188,'y',18);
      for(let j=0;j<20;j++)cyl(fix,m.iron,x,121.2+j*1.55,z,5.5,.85,'y',14,5.04);
      cyl(fix,m.al,x,309.6,z,9.3,2.4,'y',24);
      cyl(fix,m.steel,x,314.5,z,7.3,7.5,'y',18);
      for(let j=0;j<6;j++){
       const a=j*tau/6;
       cyl(fix,m.al,x+7*Math.cos(a),314.5,z+7*Math.sin(a),1.8,7.4,'y',8);
      }
      cyl(fix,m.dark,x,318.3,z,3.8,.4,'y',12);
      box(head,m.al,x,312,s*31.7,17,42,24,2);
      cyl(head,m.al,x,310,s*22,9,40,'y',16);
      cyl(head,m.al,x,310,s*70.5,4,40,'y',16);
      box(head,m.al,x,301,s*78,9,27,18,2);
      cyl(head,m.al,x,311,s*81,8,10,'y',14);
    }
    for(const x of X){
      for(const d of sides){
        if(s<0&&Math.abs(x+d*31)>45){
          const rib=box(head,m.al,x+d*31,267,-76,4,50,12,1);
          rib.rotation.z=d*.22;
        }
        box(head,m.al,x+d*32,300,75*s,4,24,19,1);
      }
      if(s<0&&Math.abs(x)>100){
        cyl(head,m.al,x,265,76*s,16,11,'z',24);
      }
    }
  }
  for(const x of [-136.5,136.5]){
    ring(head,m.al,x,265,-81,14.4,11.5,6,'z',24);
    cyl(head,m.steel,x,265,-82,11.65,2,'z',24);
    bolt(head,x,265,-84,'z',6,-1);
  }

  // Closed and ground spring ends, a little tighter at each end.
  const path=[];
  for(let i=0;i<=96;i++){
    const t=i/96, a=tau*(5.6*t+.086*Math.sin(t*tau));
    path.push(new T.Vector3(10*Math.cos(a),65.2+30.2*t,10*Math.sin(a)));
  }
  const winding=new T.TubeGeometry(new T.CatmullRomCurve3(path),72,7/4,6,false);

  // The cam nose is displaced from its base circle; there are two lobes
  // per cylinder on each shaft. Cam phase follows the inline-four pairs.
  function lobe(x,z,phase){
    const outline=new T.Shape();
    let contact=z>0?-Infinity:Infinity;
    for(let i=0;i<48;i++){
      const a=i/48*tau;
      const r=11.6+5*Math.pow((1+Math.cos(a-phase))/2,6);
      const u=r*Math.sin(a),v=r*Math.cos(a);
      if(!i) outline.moveTo(u,v);else outline.lineTo(u,v);
      // The inlet cam runs against the intermediate lever, the exhaust
      // cam directly on the finger roller. Find the tangency for each nose.
      const py=350+(r+.45)*Math.cos(a),pz=z-(r+.45)*Math.sin(a);
      if(z>0&&Math.abs(py-348)<5.5)contact=Math.max(contact,pz+Math.sqrt(30.25-(py-348)**2));
      if(z<0&&Math.abs(pz+48)<6)contact=Math.min(contact,py-Math.sqrt(36-(pz+48)**2));
    }
    outline.closePath();
    const l=extrude(cams,m.steel,outline,10.4,.45);
    l.rotation.y=pi/2;
    l.position.set(x-5.2,350,z);
    return contact;
  }
  const inletContact=new Map();
  for(const s of [-1,1]){
    const z=44*s;
    cyl(cams,m.chrome,0,350,z,8.7,390,'x',32);
    for(const x of [-182,-91,0,91,182]){
      // Journal with a split aluminium bearing bridge and two fasteners.
      cyl(cams,m.light,x,350,z,12.2,23,'x',32);
      ring(cams,m.brass,x,350,z,13.2,12.1,17.4,'x',32);
      ring(cams,m.al,x,350,z,17.6,13.18,15,'x',32);
      for(const d of [-1,1]){
        box(cams,m.al,x,345,z+d*18,15,12,16,1.8);
        cyl(cams,m.al,x,337.8,z+d*22,6,17,'y',14);
        bolt(cams,x,354.6,z+d*22,'y',4.35,1);
      }
    }
    for(const x of [-1,1]){
      cyl(cams,m.dark,x*193.6,350,z,12.8,5,'x',26);
      cyl(cams,m.steel,x*196,350,z,8.25,2,'x',22);
      cyl(cams,m.void,x*197.15,350,z,4.2,1,'x',12);
    }
    X.forEach((xc,i)=>{
      const phase=[0,3,1,2][i]*pi/2 + (s===1 ? .7 : -1.08);
      for(const d of [-1,1]){
        const x=xc+d*18;
        const contact=lobe(x,z,phase);
        if(s>0)inletContact.set(x,contact);
        // Valve seats, radiused heads, stems, bronze guides and retainers.
        const v=local(s>0?part('inlet'):part('exhaust'),x,231,16.9*s);
        v.rotation.x=.242*s;
        const r=s>0?15.05:13.45,stem=s>0?2.485:2.99;
        v.scale.y=s>0?.921:.954;
        disk(v,m.steel,1.25,r,2.5);
        disk(v,m.light,3,r-1,1,22,r);
        disk(v,m.steel,5.75,4.75,4.5,20,r-1);
        disk(v,m.chrome,10,stem,4,16,4.75);
        disk(v,m.chrome,54.8,stem,88,14);
        const upper=local(valves,x,231,16.9*s);
        upper.rotation.x=v.rotation.x;upper.scale.y=v.scale.y;
        disk(upper,m.brass,52,5.35,20,14);
        disk(upper,m.rubber,64,5.95,6,14);
        disk(upper,m.steel,62.9,12.35,2.0,20);
        upper.add(new T.Mesh(winding,m.chrome));
        disk(upper,m.steel,96.4,11.5,2.3,20,8.3);
        disk(upper,m.light,98,10.5,1.3,20);
        disk(upper,m.dark,99,5.35,1.4,14);
        disk(v,m.chrome,101,stem,3,14);
        // Roller finger, follower axle, lash adjuster and rounded shoes.
        const f=local(valves,x,0,0);
        f.rotation.y=(s<0?pi:0);
        const rollerY=s>0?325.6:contact,rollerZ=s>0?53:48,tipY=s>0?324.3:327.5;
        for(const a of sides){
          across(f,m.steel,poly([[34,tipY-1],[41,tipY-1],[rollerZ,rollerY-3.5],[68,319],[72,324],[67,328],[rollerZ,rollerY+3.5],[35,tipY+4]],2),a*6.1,2.4);
        }
        cyl(f,m.chrome,0,rollerY,rollerZ,s>0?5.4:6,10,'x',20);
        cyl(f,m.dark,0,rollerY,rollerZ,2.85,15.2,'x',12);
        box(f,m.light,0,tipY,38,11,3.4,8);
        diskAt(f,m.steel,310,66,7,23);
        diskAt(f,m.chrome,321.3,66,5.4,6);
        diskAt(f,m.dark,314.5,66,7.2,1.8);
        diskAt(f,m.steel,324.5,66,6.2,4);
      }
    });
  }


  function diskAt(f,c,y,z,r,h){cyl(f,c,0,y,z,r,h,'y',16)}
  // Two eccentric bearing faces per cylinder. The dogleg bridges the
  // position of the eccentric to the roller on the inlet follower.
  cyl(eccentric,m.chrome,0,370,66,6.4,372,'x',24);
  for(const x of webs){
    ring(eccentric,m.al,x,370,66,11.6,6.5,16,'x',22);
    box(eccentric,m.al,x,358,72,12,25,8,2);
    bolt(eccentric,x,378,72,'y',4,1);
  }
  for(const x of X)for(const d of sides){
    const u=x+d*18;
    cyl(eccentric,m.steel,u,371.8,65,8.5,16,'x',20);
    const lever=poly([[50,332],[55,330],[60,337],[69,345],[71,353],[66,363],[61,364],[56,359],[58,347],[54,340],[50,335]],2.4);
    for(const s of sides)across(eccentric,m.steel,lever,u+s*6.3,2.3);
    for(const [y,z,r] of [[348,inletContact.get(u),5.5],[359,60,5.1]]){
      cyl(eccentric,m.chrome,u,y,z,r,10.6,'x',16);
      cyl(eccentric,m.brass,u,y,z,2.7,16.3,'x',12);
    }
    box(eccentric,m.iron,u,332.6,53,13,3.2,6,1);
    // U-shaped retaining spring around the eccentric.
    const wire=[];
    for(let i=0;i<=36;i++){
      const a=i/36*tau*2.35;
      wire.push(new T.Vector3(u+8.8*d+i*.135*d,370+9.1*Math.cos(a),66+9.1*Math.sin(a)));
    }
    wire.push(new T.Vector3(u+12*d,353,72),new T.Vector3(u+7*d,345,68));
    eccentric.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(wire),40,.88,5,false),m.brass));
  }
  // Motor, worm drive and sector on the eccentric shaft.
  const motor=local(eccentric,-15,370,66);
  cyl(motor,m.steel,0,0,0,12.7,8,'x',24);
  const sector=new T.Shape();
  sector.absarc(0,0,18,pi*.96,pi*1.92,false);
  sector.lineTo(0,0);sector.closePath();
  across(motor,m.steel,sector,0,8);
  for(let i=0;i<15;i++){
    const a=pi*(.96+i*.068);
    const tooth=box(motor,m.brass,0,18.3*Math.sin(a),18.3*Math.cos(a),8,2.4,2.1);
    tooth.rotation.x=-a;
  }
  cyl(motor,m.chrome,0,-22.2,0,3.4,35,'z',16);
  for(let i=0;i<7;i++)cyl(motor,m.brass,0,-22.2,9-3*i,4.8,1.3,'z',16).rotation.x+=.22;
  cyl(motor,m.dark,0,-22.2,27,14,28,'z',22);
  cyl(motor,m.black,0,-22.2,45,13,14,'z',22);
  cyl(motor,m.steel,0,-22.2,19,14.4,2,'z',22);
  box(motor,m.black,0,-21,55,18,13,12,2);
  box(motor,m.void,0,-21,61,13,8,1);
  for(const x of [-4,0,4])box(motor,m.brass,x,-21,62,1.4,3,2.5);

  // Multi-piece molded cover and perimeter seal, open around both cam ends.
  for(const s of sides){
    const wall=poly([[-192,316],[192,316],[192,365],[174,389],[-176,389],[-192,365]],6);
    if(s>0){
      hole(wall,-15,347.8,15.2);
      hole(wall,-140,358,13.2,24.5);
    }
    face(cover,m.black,wall,s>0?78:-84,6);
    box(cover,m.rubber,0,317,79*s,386,2.4,9);
    box(cover,m.dark,0,321,79*s,388,6,11,1);
    const end=poly([[-83,318],[-83,363],[-71,380],[-48,391],[49,391],[76,378],[83,364],[83,318]],9);
    for(const z of [-44,44])hole(end,z,350,18,18,32);
    across(cover,m.black,end,s*193,6);
    for(const z of [-44,44]){
      ring(cover,m.dark,196*s,350,z,23,17,5,'x',28);
      if(s<0)cyl(cover,m.black,-199,350,z,18,2.5,'x',28);
      for(let i=0;i<8;i++){
        const a=i/8*tau;
        box(cover,m.black,197*s,350+26.5*Math.sin(a),z+26.5*Math.cos(a),3,3,13,1).rotation.x=-a;
      }
    }
    for(const x of webs){
      const u=x===0&&s>0?13:x;
      box(cover,m.black,u,353,83*s,5,55,8,1);
      cyl(cover,m.black,u,340,85*s,7.5,35,'y',16);
      bolt(cover,u,360,85*s,'y',4.5);
    }
    for(const x of X){
      if(s>0&&x<-100)continue;
      const w=box(cover,m.black,x,354,s*81,s>0&&x<0?30:46,54,10,3);
      w.rotation.x=-s*.12;
    }
  }
  const capX=-85, capZ=39;
  for(let i=0;i<2;i++){
    const q=poly(mirrored([[-193,54],[-176,81],[-71,81],[-60,78],[118,78],[132,83],[166,83],[192,61]]),10);
    for(const x of X)hole(q,x,0,17);
    hole(q,capX,capZ,20);
    shelf(cover,i?m.black:m.dark,q,i?390:385,i?4:5,1);
  }
  for(const x of [-176,-91,0,91,176]){
    box(cover,m.black,x,396,-34,5,6,82,1);
    cyl(cover,m.black,x,396,0,9,10,'y',18);
    bolt(cover,x,403,0,'y',4.5);
  }
  for(const s of sides){
    const sensor=local(cover,-161,393,s*41);
    if(s>0)sensor.rotation.y=pi;
    disk(sensor,m.black,4,10,11,16);
    disk(sensor,m.dark,10.5,11,3,20);
    box(sensor,m.rubber,0,15,-9,16,10,24,1.3);
    box(sensor,m.void,0,15,-21,12,6,1);
    for(const d of [-4,0,4])box(sensor,m.brass,d,15,-22,1.3,1.5,3);
    box(sensor,m.black,12,4,0,20,7,13,2);
    bolt(sensor,17,10,0,'y',4);
  }
  // Oil fill neck projects through the removable acoustic shroud.
  const cap=local(cover,capX,427,capZ);
  band(cap,m.black,-18,24,20,36,32);
  band(cap,m.dark,-30,29,20,6,32);
  disk(cap,m.dark,1,28,5,36);
  disk(cap,m.black,5.5,24.5,6,36);
  disk(cap,m.rubber,8,25.9,2,36);
  disk(cap,m.black,13,24.75,8,36);
  for(let i=0;i<16;i++){
    const a=tau*i/16;
    const grip=box(cap,m.black,24.65*Math.sin(a),12.8,24.65*Math.cos(a),4.3,8.5,4.1,.7);
    grip.rotation.y=a;
  }
  disk(cap,m.dark,17,20,1.8,36);
  disk(cap,m.black,18.1,18.6,1.2,36);
  box(cap,m.black,0,19.5,0,43,5.6,14,2);
  const icon=new T.Shape();
  icon.moveTo(-8,-4);for(const q of [[4,-4],[8,0],[12,3],[13,1],[14,2],[13,5],
    [4,2],[-1,2],[-1,5],[2,5],[2,6.8],[-6,6.8],[-6,5],[-3,5],[-3,2],[-7,2],
    [-11,5],[-14,3],[-13,0],[-8,-2]])icon.lineTo(...q);
  icon.closePath();
  const badge=extrude(cap,m.brass,icon,.45,0);
  badge.rotation.x=-pi/2;badge.position.y=22.3;

  // Crankcase ventilation dome, molded elbow and fittings.
  const vent=local(cover,139,393,-49);
  disk(vent,m.black,1.9,30,6,36);
  disk(vent,m.dark,5.2,30.5,1.5,36);
  disk(vent,m.black,7.5,29.8,3.3,36);
  disk(vent,m.black,11,22.5,5,36,29);
  disk(vent,m.rubber,14,16,1.6,30);
  cyl(vent,m.black,-26,5,0,8,31,'x',20);
  ring(vent,m.dark,-42,5,0,9.5,5.9,4,'x',20);
  for(let i=0;i<14;i++){
    const a=tau*i/14;
    box(vent,m.black,31*Math.sin(a),3,31*Math.cos(a),3.4,8,11,1).rotation.y=a;
  }
  for(const x of [-30,35,90]){
    box(cover,m.black,x,396,52,49,9,48,3);
    for(let i=-2;i<=2;i++)box(cover,m.black,x+i*9,401,52,3,4,41,1);
  }
  // Coil-on-plug assemblies. Keep the wells on the cover when exploded.
  for(const x of X){
    const well=local(cover,x,393,0);
    band(well,m.black,-30,16.2,13.9,62,28);
    band(well,m.dark,1.4,21.5,16.1,5.4,32);
    band(well,m.rubber,4.8,18,14.4,2.8,28);
    const plug=local(ignition,x,0,0);
    disk(plug,m.chrome,230.5,1.65,5,10);
    box(plug,m.steel,-4,231,0,1.45,7,2.4);
    box(plug,m.steel,-2.1,227.8,0,5.1,1.5,2.4);
    disk(plug,m.light,233,4,5,16,2);
    disk(plug,m.steel,243.5,5.6,20,18);
    for(let i=0;i<10;i++)disk(plug,m.chrome,235+i*1.72,6.35,.8,16);
    disk(plug,m.copper,253,9,1.7);
    disk(plug,m.chrome,256.2,8.65,4.8);
    disk(plug,m.steel,262,9.15,8,6);
    disk(plug,m.light,275.8,5.65,20,16);
    for(let i=0;i<5;i++)disk(plug,m.light,272+2.6*i,6.75,1.5,16);
    disk(plug,m.dark,289,9.2,9,18);
    disk(plug,m.rubber,314,8.6,42,18);
    disk(plug,m.black,357.5,11.45,45.5,24);
    disk(plug,m.steel,379,11.95,2,20);
    disk(plug,m.black,390.5,13,20,24);
    disk(plug,m.rubber,399.8,18.7,2.5,26);
    box(plug,m.black,0,408.5,0,36,16,34,4);
    box(plug,m.dark,0,416.1,0,32.5,3.7,30.5,1.7);
    const lead=local(plug,0,0,0);
    if(x>95)lead.rotation.y=pi;
    box(lead,m.black,0,410,-27,24,12,25,1.7);
    box(lead,m.dark,0,411,-38,26,13,10,1.3);
    box(lead,m.void,0,411,-43,20,8,.75);
    for(const k of [-6,0,6])box(lead,m.brass,k,411,-43.1,1.6,2,3.6);
    box(lead,m.rubber,0,417,-25,11,4,18,1.2);
    box(plug,m.black,19,405,1,22,6,15,1.75);
    disk(plug,m.black,418,10,1.2,24);
    bolt(plug,25.5,410.2,1,'y',4.5,1);
  }


  // Removable acoustic trim with a real filler aperture and recessed reveal.
  const contour=[[-214,-72],[-185,-123],[162,-123],[211,-94],[217,46],[185,110],[147,127],[-160,127],[-206,91]];
  for(let i=0;i<2;i++){
    const q=poly(contour.map(([x,z])=>[x*(1-i*.034),z*(1-i*.045)]),30);
    hole(q,capX,capZ,i?35:32,i?35:32,40);
    shelf(shroud,i?m.black:m.rubber,q,i?428:422,i?7:4,i?3.5:2);
  }
  ring(shroud,m.dark,capX,431,capZ,32,31.2,12,'y',40);
  const crown=poly([[-195,-78],[-168,-111],[162,-111],[194,-83],[193,35],[176,59],[159,58],[-144,-66]],14);
  shelf(shroud,m.black,crown,438.4,1.1,1);
  const plinth=poly([[-179,74],[179,74],[173,106],[-170,106]],4);
  shelf(shroud,m.rubber,plinth,438.45,.75,.3);
  for(let k=0;k<4;k++){
    const edge=176-1.6*k;
    for(const [a,b] of [[-edge,-94],[-22,edge]])box(shroud,m.light,(a+b)/2,439.8,80.8+6.05*k,b-a,1,4.35,.35);
  }
  // Letterforms drawn as closed contours, independent of external fonts.
  function letter(x,points,holes=[]){
    const shift=p=>p.map(([u,v])=>[x+u,100.8-v]);
    const q=poly(shift(points));
    for(const p of holes)q.holes.push(poly(shift(p),0,true));
    shelf(shroud,m.light,q,439.5,.9);
  }
  letter(-91,[[0,0],[0,22],[10,22],[13,21.5],[15,20],[16,17],[15.6,14],[13,11.8],[16,9.6],[16.8,6.6],[16,3],[14,1],[10,0]],
    [[[4.6,4],[10,4],[12,5],[12,8],[10,9.5],[4.6,9.5]],[[4.6,13],[9,13],[11,14],[11,17],[9,18],[4.6,18]]]);
  letter(-72,[[0,0],[0,22],[6,22],[10.5,9],[15,22],[21,22],[21,0],[16.7,0],[16.7,14],[12,1],[9,1],[4.3,14],[4.3,0]]);
  letter(-49,[[0,22],[4.5,22],[7,7],[10,22],[14,22],[17,7],[19.5,22],[24,22],[19.6,0],[14.5,0],[12,13],[9.5,0],[4.5,0]]);
}
