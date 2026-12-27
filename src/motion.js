import {Vector3} from 'three';
import {data} from './info.js';
export const initYaw=.625,initPitch=.337;
export function positions(parts){
  const destinations={};
  const ca=Math.cos(initYaw),sa=Math.sin(initYaw),cp=Math.cos(initPitch),sp=Math.sin(initPitch);
  for(let id of Object.keys(data)){
    const [u,v,d]=data[id][1],center=parts[id].geometry.boundingBox.getCenter(new Vector3());
    // Align the centre stack to the cylinder axes rather than the bounding-box centres.
    let target=new Vector3(u*ca+d*sa,(v+sp*d)/cp,-u*sa+d*ca).sub(center);
    if(['shroud','cover','cams','valves','head','gasket','pan','crank','mains'].includes(id))target.x=target.z=0;
    if(id==='block')target.set(0,0,0);
    destinations[id]=target
  }
  return destinations
}
// The trajectories are explanatory. They do not specify workshop removal order.
export function position(out,id,t,end){
 const ease=(a,b)=>{let k=Math.max(0,Math.min(1,(t-a)/(b-a)));return k*k*(3-2*k)};
 const to=(a,b)=>out.copy(end).multiplyScalar(ease(a,b));
 const through=(a,b,c,x,y,z)=>out.set(x,y,z).multiplyScalar(ease(a,b)).lerp(end,ease(b,c));
 switch(id){
  case 'block':return out.set(0,0,0);
  case 'intercooler':return through(0,.27,.612,0,0,494);
  case 'hotpipe':return out.set(-188*ease(.026,.161),-383*ease(.091,.267),0).lerp(end,ease(.28,.65));
  case 'coldpipe':return through(.02,.191,.67,134,-66,66);
  case 'starter':return through(.01,.29,.88,-19,0,-184);
  case 'harness':{
    const k=ease(.03,.22),r=ease(.18,.48);
    return out.set(71*k+795*r,116*k,467*k+119*r).lerp(end,ease(.462,.926))
  }
  case 'airbox':return through(0,.21,.87,-610,0,0);
  case 'turbo':return through(.04,.31,.89,0,0,-410);
  case 'shroud':return to(0,.81);
  case 'belt':return through(.21,.431,.74,-420,0,0);
  case 'ac':return through(.24,.43,.75,0,0,113);
  case 'water':return through(.35,.52,.94,-238,0,0);
  case 'filter':return through(.21,.49,.88,0,0,638);
  case 'cartridge':
    through(.21,.49,.88,0,0,638);
    out.y-=136*ease(.24,.48)*(1-ease(.49,.88));return out;
  case 'thermostat':return through(.22,.46,.81,0,0,466);
  case 'flywheel':return through(0,.26,.61,548,0,0);
  case 'solenoids':return through(0,.25,.68,570,0,0);
  case 'timingcase':return through(.09,.33,.79,399,0,0);
  case 'vanos':return through(.18,.38,.72,249,0,0);
  case 'chain':return through(.17,.41,.86,155,0,0);
  case 'pan':return to(.03,.61);
  case 'oilpump':return through(.31,.52,.76,173,-84,0);
  case 'balance':return through(.46,.79,.99,478,0,0);
  case 'mains':return to(.37,.84);
  case 'crank':return to(.58,.91);
  case 'caps':return through(.41,.57,.99,0,-165,0);
  case 'pistons':{
    // Rise along the bores, translate only after the open big ends clear the deck.
    const slide=ease(.73,.93);
    return out.set(end.x*slide,286*ease(.55,.73)+(end.y-286)*ease(.93,1),end.z*slide)
  }
  case 'low':return through(.05,.29,.80,0,112,199);
  case 'high':return through(.115,.34,.86,0,179,179);
  case 'intake':return through(.19,.42,.71,0,0,351);
  case 'ignition':return through(.105,.32,.705,0,203,0);
  case 'cover':return to(.275,.76);
  case 'valvetronic':return through(.337,.655,.96,0,674,71);
  case 'cams':return to(.372,.812);
  case 'valves':return to(.393,.783);
  case 'inlet':case 'exhaust':{
    const k=ease(.431,.73),r=ease(.57,.74);
    const side=id==='inlet'?1:-1;
    return out.set(0,464*k-145*r,-side*0.9*r).lerp(end,ease(.847,.996))
  }
  case 'headbolts':{
    const rise=464*ease(.431,.73),k=ease(.687,.845);
    const side=ease(.841,.938);
    return out.set(0,rise+239*k,0).lerp(new Vector3(0,703,242),side).lerp(end,ease(.938,1))
  }
  case 'head':return through(.431,.73,1,0,464,0);
  case 'gasket':return out.set(0,300*ease(.46,.694),0).lerp(end,ease(.817,.964));
  default:throw Error('Bewegungsbahn fehlt für '+id)
 }
}
// In a subsystem view, use the spare space to keep small components readable.
const detailLayout={
 headbolts:[-509,659],harness:[530,755], ignition:[-484,1060],valvetronic:[478,1196],
 flywheel:[446,81],balance:[505,-232],starter:[441,391],
 solenoids:[696,905],vanos:[382,905],timingcase:[730,507],
 airbox:[-518,477],high:[0,743],low:[0,508],intake:[0,279],turbo:[507,486],intercooler:[0,-79],hotpipe:[-455,-26],coldpipe:[425,-20],
 cartridge:[-409,-425],filter:[-398,-170],pan:[37,-453],oilpump:[55,-158],
 belt:[-590,-265],water:[-305,-183],thermostat:[-56,-162],ac:[-180,-413]
};
export function compactView(id,p,t){
 const uv=detailLayout[id];if(!uv)return;
 const [u,v]=data[id][1],x=uv[0]-u,y=uv[1]-v;
 const r=Math.max(0,(t-.44)/.56),f=r*r*(3-2*r);
 p.x+=Math.cos(initYaw)*x*f;
 p.z-=Math.sin(initYaw)*x*f;
 p.y+=y*f/Math.cos(initPitch)
}
