import * as T from 'three';
import {makeView} from './renderer.js';
import {data,icons,families,callouts} from './info.js';
const $=s=>document.getElementById(s),buttons=document.querySelectorAll('button[data-i]');
const html='<!doctype html>\n<html lang="de"><head>'+Array.from(document.head.childNodes).filter(e=>e.nodeType===8||['META','STYLE','TITLE'].includes(e.nodeName)).map(e=>e.nodeType===8?'<!--'+e.textContent+'-->':e.outerHTML).join('')+'</head><body>'+$('app').outerHTML+$('geometry').outerHTML+$('viewer').outerHTML+'</body></html>';
const icon=(i,d=21)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" width="'+d+'" height="'+d+'" aria-hidden="true">'+icons[i]+'</svg>';
for(let b of buttons)b.insertAdjacentHTML('afterbegin',icon(b.dataset.i));
const setButton=(id,ic,title)=>{let b=$(id);b.title=title;b.setAttribute('aria-label',title);b.innerHTML=icon(ic)};
let timer;
function message(t){clearTimeout(timer);$('note').textContent=t;$('note').hidden=false;timer=setTimeout(()=>$('note').hidden=true,2600)}
$('save').onclick=()=>{
 const link=document.createElement('a');link.download='BMW-B48-Explosionsansicht.html';
 link.href=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
};
if(!document.fullscreenEnabled)$('fullscreen').hidden=true;
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch(e){message('Vollbild ist in diesem Browser gesperrt.')}};
document.addEventListener('fullscreenchange',()=>document.fullscreenElement?setButton('fullscreen','exit','Vollbild beenden'):setButton('fullscreen','full','Vollbild'));
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
import {initYaw,initPitch,positions,position,compactView} from './motion.js';
const ids=Object.keys(data),V=T.Vector3;
const anchors={},tags={},ns='http://www.w3.org/2000/svg',view=$('view');
for(let id of ids){
 const line=document.createElementNS(ns,'path'),dot=document.createElementNS(ns,'circle'),b=document.createElement('button');
 dot.setAttribute('r',4.4);$('leaders').append(line,dot);$('labels').append(b);
 b.className='callout';b.textContent=data[id][0];tags[id]={line,dot,b};b.hidden=true;
 anchors[id]=new V(...data[id][2])
}
async function begin(){
 const {parts,camera,pick,render}=await makeView(view);
 const offsets=positions(parts);let family='';
 const dock=$('dock'),slider=$('slider'),panel=$('panel'),app=$('app');
 let progress=1,yaw=initYaw,pitch=initPitch,zoom=1,panX=0,panY=0,selected='',alone='',mode='',hot='',animation=null,direction=-1,labels=true,previousFocus=null;
 let W,H,small,landscape,changed=true,moving=false,raf=0,slow=null;
 let coords={},pointers=new Map(),gesture=null,hoverPos=null;
 function schedule(fast=false){
    changed=true;
    if(fast){moving=true;clearTimeout(slow);slow=setTimeout(()=>{moving=false;schedule()},170)}
    if(!raf)raf=requestAnimationFrame(frame)
 }
 function frame(now){
  raf=0;
  if(animation){
    const t=clamp((now-animation.begin)/animation.ms,0,1);
    progress=animation.from+(animation.to-animation.from)*(t*t*(3-2*t));
    if(t>=1) stop(); else schedule(true)
  }
  if(hoverPos){
    const [x,y]=hoverPos;hoverPos=null;
    const h=pick(x/W,y/H)||'';
    if(h!==hot){hot=h;changed=true}
    view.classList.toggle('hit',!!hot)
  }
  if(changed){changed=false;draw()}
 }
 function draw(){
  W=app.clientWidth;H=app.clientHeight;if(!W||!H)return;
  small=W<=720||H<=520;landscape=small&&H<=520&&W>H;
  let compact=small&&!landscape;
  const cos=Math.cos,sin=Math.sin,dir=new V(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch));
  const right=new V(cos(yaw),0,-sin(yaw)),up=dir.clone().cross(right);
  let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
  for(let id of ids){
    let o=parts[id];o.visible=alone?id===alone:!family||families[family].includes(id);if(!o.visible)continue;
    position(o.position,id,progress,offsets[id]);
    // Rotate the free fasteners a little so the rear row is visible from the home camera.
    if(id==='headbolts'){const k=clamp((progress-.94)/.06,0,1);o.rotation.y=.24*k*k*(3-2*k)}
    if(family&&!alone)compactView(id,o.position,progress);
    const b=o.geometry.boundingBox;
    for(let i=0;i<8;i++){
      let v=new V(i&1?b.min.x:b.max.x,i&2?b.min.y:b.max.y,i&4?b.min.z:b.max.z).applyQuaternion(o.quaternion).add(o.position);
      let x=v.dot(right),y=v.dot(up);
      minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);
    }
    o.material.uniforms.emph.value=alone?0:selected?(selected===id?.66:-.45):hot===id?.51:0
  }
  const pad=compact?10:landscape?12:Math.max(14,.03*W);
  const drawer=mode==='detail'&&!compact;
  let left=pad,rightEdge=drawer?W-panel.offsetWidth-(landscape?22:47):W-pad;
  let top=compact?80:landscape?14:Math.max(23,.035*H),bottom=H-(compact?156:landscape?85:dock.hidden?87:dock.offsetHeight+parseFloat(getComputedStyle(dock).bottom)+22);
  if(drawer&&!small)top=Math.max(96,top);
  if(compact&&mode==='detail')bottom=H-panel.offsetHeight-25;
  if(small&&alone&&!mode&&!landscape)bottom=H-154;
  if(family&&!alone)top=Math.max(landscape?71:compact?114:112,top);
  if(!small&&!drawer&&W/H<1.38){top=Math.max(78,top);rightEdge-=45;left+=30}
  if(!small&&!drawer&&W<1190&&W/H<1.45){left=110;rightEdge=W-120}
  if(!small&&W/H<1.1&&!drawer)top=112;
  if(W<901&&!small&&!drawer&&H>650){left=35;rightEdge=W-82;top=Math.max(top,119);bottom-=37}
  let usableH=Math.max(100,bottom-top),usableW=Math.max(150,rightEdge-left);
  let factor=alone?.84:compact&&family&&labels?.78:1;
  if(!small&&labels&&!drawer&&!alone&&W>980)usableW=Math.min(usableW,W-Math.min(414,W*.335));
  let scale=zoom*factor*Math.min(usableW/(maxX-minX),usableH/(maxY-minY));
  let midX=(rightEdge+left)*.5+panX,midY=(top+bottom)*.5+panY;
  let cx=(maxX+minX)*.5-(midX-W*.5)/scale,cy=(maxY+minY)*.5+(midY-H*.5)/scale;
  const target=right.clone().multiplyScalar(cx).addScaledVector(up,cy);
  camera.position.copy(target).addScaledVector(dir,4800);camera.up.set(0,1,0);camera.lookAt(target);
  camera.left=-W*.5/scale;camera.right=-camera.left;camera.top=H*.5/scale;camera.bottom=-camera.top;
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  for(let id of ids){
     const point=anchors[id].clone().applyQuaternion(parts[id].quaternion).add(parts[id].position).project(camera);
     coords[id]=[(point.x+1)*W/2,(1-point.y)*H/2];
  }
  Object.assign($('shade').style,{left:midX+'px',top:midY+(maxY-minY)*scale*.49+'px',width:Math.min(W,(maxX-minX)*scale*(alone?.9:.7))+'px',height:(alone?49:60)+'px'});
  const percent=Math.round(progress*100);
  slider.value=percent;$('pct').value=percent+' %';slider.style.setProperty('--pct',percent+'%');
  $('zoomin').disabled=zoom>=5;$('zoomout').disabled=zoom<=.5;
  arrange(midX,midY,(maxX-minX)*scale,(maxY-minY)*scale,top,bottom,compact);
  render(W,H,moving||!!animation||pointers.size>0);
  $('loading').hidden=true;
 }
 function arrange(midX,midY,bw,bh,top,bottom,compact){
  let show=labels&&!alone&&!mode&&zoom<=1.65&&!animation;
  $('labels').hidden=!show;$('leaders').style.display=show?'block':'none';
  if(!show)return;
  const mobile=compact||landscape;
  const exploded=progress>.61;
  let list=exploded?['shroud','airbox','turbo','pistons','belt','intake','chain','flywheel','balance','intercooler']:['shroud','airbox','intake','intercooler','flywheel','timingcase'];
  if(W<1190)list=list.filter(t=>!['airbox','balance'].includes(t));
  if(family){
    list=families[family].slice();
    if(list.length>8)list=list.filter(t=>!['exhaust','valves','cover','headbolts'].includes(t));
  }
  if(mobile||W<900){
    if(family)list=list.filter((_,i)=>!(i%Math.ceil(list.length/4))).slice(0,4);
    else list=exploded?['ignition','shroud','belt','oilpump']:['airbox','shroud','intercooler','flywheel'];
  }
  if(landscape||H<500)list=list.slice(0,3);
  if(compact&&family&&H>555){
   list=list.filter(id=>parts[id].visible).sort((a,b)=>coords[a][1]-coords[b][1]);
   let topPair=list.slice(0,2).sort((a,b)=>coords[a][0]-coords[b][0]);
   let bottomPair=list.slice(2,4).sort((a,b)=>coords[a][0]-coords[b][0]);
   for(const id of ids){
    let {b,line,dot}=tags[id],[x,y]=coords[id];
    let yes=list.includes(id)&&x>0&&x<W&&y>top-15&&y<bottom+20;
    b.hidden=!yes;dot.style.display=line.style.display=yes?'block':'none';
    if(!yes)continue;
    let above=topPair.includes(id),pair=above?topPair:bottomPair;
    let cx=W*(pair.length<2?.5:pair.indexOf(id)?.747:.253);
    b.style.maxWidth=Math.floor(.47*W)+'px';b.style.whiteSpace='normal';
    const w=b.offsetWidth,h=b.offsetHeight;
    let cy=above?top+h/2:bottom-h/2,ly=above?cy+h/2:cy-h/2;
    b.style.top=cy-h/2+'px';b.style.left=cx-w/2+'px';
    dot.setAttribute('cx',x);dot.setAttribute('cy',y);
    line.setAttribute('d','M'+x+' '+y+' L'+cx+' '+(ly+(y-ly)*.18)+' V'+ly);
   }
   return
  }
  const L=[],R=[];
  for(let id of ids){
    let {b,line,dot}=tags[id],[x,y]=coords[id];
    let yes=show&&parts[id].visible&&list.includes(id)&&x>1&&x<W-1&&y>top-10&&y<bottom+20;
    b.hidden=!yes;dot.style.display=line.style.display=yes?'block':'none';if(!yes)continue;
    b.style.maxWidth='';b.style.whiteSpace='';
    let s=data[id][3];
    if(Math.abs(x-midX)>bw*.16)s=x>midX?1:-1;
    let kg={b,line,dot,id,x,y};
    (s===1?R:L).push(kg)
  }
  for(const [ary,s] of [[L,-1],[R,1]]){
    ary.sort((a,b)=>a.y-b.y);
    let ymin=Math.max(landscape?68:compact?85:105,family?compact?123:164:0,midY-bh*.49),ymax=Math.min(bottom+3,midY+bh*.49);
    if(ymax<=ymin)ymax=ymin+30;
    const step=Math.min((ymax-ymin)/Math.max(1,ary.length-1),mobile?43:Math.max(48,bh*.135));
    let last=ymin-step;
    const standard=!family&&Math.abs(Math.sin((yaw-initYaw)/2))<.035&&Math.abs(pitch-initPitch)<.09&&progress>=.94&&zoom<1.09&&Math.abs(panX)<25&&Math.abs(panY)<25;
    const mobilePositions={ignition:[.22,-.5],shroud:[.72,-.5],belt:[.20,.5],oilpump:[.78,.5]};
    ary.forEach((v,i)=>{
      const {x,y,id,b,dot,line}=v;
      b.classList.toggle('hot',hot===id);
      let ty=clamp(y+(y-midY)*(mobile?.33:.38),last+step,ymax-step*(ary.length-i-1));
      if(!family&&(compact||W<900)&&standard&&mobilePositions[id]&&H>555){
        const [fx,fy]=mobilePositions[id];
        const tw=b.offsetWidth,th=b.offsetHeight;
        let yText=midY+fy*bh+(Math.abs(fy)>.4?Math.sign(fy)*Math.min(49,Math.max(14,(bottom-top-bh)*.3)):0);
        const cx=clamp(W*fx,tw/2+5,W-tw/2-5);
        yText=clamp(yText,top+8,bottom-10);


        let ey=yText+Math.sign(y-yText)*th*.5;
        let iy=ey+(y-ey)*.26;
        b.style.left=Math.round(cx-tw/2)+'px';b.style.top=Math.round(yText-th/2)+'px';
        dot.setAttribute('cx',x);dot.setAttribute('cy',y);
        line.setAttribute('d','M'+x+' '+y+' L'+cx+' '+iy+' V'+ey);return
      }
      last=ty;
      let gutter=mobile?6:W<1060?26:Math.max(63,W*.053);
      const width=b.offsetWidth,ht=b.offsetHeight;
      let maxDist=s===1?W-midX-width-gutter:midX-width-gutter;
      let dist=Math.min(bw*.5+(mobile?16:Math.min(104,W*.064)),maxDist);
      if(!mobile){dist=Math.min(dist,bw*.30+Math.abs(x-midX)*.53+78);
       if(standard)dist=Math.min(maxDist,bw*.5+Math.min(82,.05*W));
      }
      let end=midX+s*dist;
      if(s===1&&!mobile&&Math.abs(ty-H*.5)<127)end=Math.min(end,W-width-100);
      let lx=end+(s===1?0:-width);
      let targetX=end;
      if((end-x)*s<14){ty+=y<midY?-17:17;targetX=end+s*9}
      b.style.left=Math.round(lx)+'px';b.style.top=Math.round(ty-ht/2)+'px';
      dot.setAttribute('cx',x);dot.setAttribute('cy',y);
      let knee=x+s*Math.max(0,Math.min(Math.abs(ty-y)*1.12,(targetX-x)*s-14));
      line.setAttribute('d','M'+x+' '+y+' L'+knee+' '+ty+' H'+targetX);
    })
  }
 }
 function stop(){
   animation=null;if(progress<=.00001)direction=1;if(progress>=.99999)direction=-1;
   setButton('play','play','Animation abspielen');schedule()
 }
 function animate(){
   if(animation){stop();return}
   if(progress<=0)direction=1;if(progress>=1)direction=-1;
   if(mode)close();
   const to=direction>0?1:0;animation={begin:performance.now(),from:progress,to,ms:Math.max(700,Math.abs(to-progress)*6900)};
   setButton('play','pause','Animation anhalten');schedule()
 }
 function fit(){zoom=1;panX=panY=0;schedule()}
 function reset(){
   stop();close();alone='';family='';yaw=initYaw;pitch=initPitch;labels=true;progress=1;direction=-1;hot='';update();fit()
 }
 function update(){
   $('family').hidden=!family||!!alone||!!mode;$('familyName').textContent=family;
   dock.hidden=!!alone;$('return').hidden=!alone;
   $('tag').hidden=!!alone;$('tag').setAttribute('aria-pressed',String(labels));
   panel.hidden=!mode;panel.classList.toggle('detail',mode==='detail');app.classList.toggle('withPanel',!!mode);$('tools').hidden=!!mode&&!small;
   schedule()
 }
 function close(){
   mode='';selected='';hot='';update();if(previousFocus&&document.contains(previousFocus)&&!previousFocus.hidden)previousFocus.focus({preventScroll:true});previousFocus=null
 }
 function open(kind,title,content){
   stop();if(!mode)previousFocus=document.activeElement;mode=kind;hot='';$('heading').textContent=title;$('body').innerHTML=content;
   update();panel.scrollTop=0;$('close').focus({preventScroll:true})
 }
 function detail(id){
   if(!id){close();return}
   let d=data[id];if(family&&!families[family].includes(id))family='';
   selected=id;if(alone&&alone!==id)alone='';
   let refs=d.slice(6).map((code,index)=>'<a target="_blank" rel="noopener noreferrer" href="https://www.realoem.com/bmw/enUS/showparts?diagId='+code+'&amp;id=61EE-EUR---U11-BMW-X1+23iX">'+code+(index?'':' · Pos. '+callouts[id])+' ↗</a>').join(' ');
   open('detail',d[0],'<p>'+d[4]+'</p><div class="fact">'+icon('cube',17)+d[5]+'</div><div class="refs">BMW-Teilekatalog bei RealOEM<div>'+refs+'</div></div><div class="actions"><button id="solo" class="main">'+(alone?'Zur Übersicht':'Einzeln ansehen')+'</button><button id="all">Baugruppen</button></div>');
   $('solo').onclick=()=>{alone=alone?'':id;close();fit()};
   $('all').onclick=menu
 }
 function menu(){
   selected='';
   const entries=Object.entries(families).map(([name,group],i)=>'<section><div class="section"><h3>'+name+'</h3><button data-show="'+i+'" title="Nur '+name+' anzeigen">Ansehen</button></div><div class="parts">'+group.map(id=>'<button data-part="'+id+'">'+data[id][0]+'</button>').join('')+'</div></section>').join('');
   open('list','Baugruppen','<button id="showall">Gesamter Motor · '+ids.length+' Gruppen</button>'+entries);
   $('showall').onclick=()=>choose('');
   for(let b of panel.querySelectorAll('[data-show]'))b.onclick=()=>choose(Object.keys(families)[+b.dataset.show]);
   for(let b of panel.querySelectorAll('[data-part]'))b.onclick=()=>{fit();detail(b.dataset.part)}
 }
 function choose(which){
   family=which;alone='';yaw=initYaw;pitch=initPitch;close();fit()
 }
 $('family').onclick=()=>choose('');
 function about(){
   selected='';open('about','BMW B48A20P','<p>Vierzylinder-Turbobenziner im BMW X1 xDrive23i (U11).</p><dl><dt>Hubraum</dt><dd>1.998 cm³</dd><dt>Bohrung × Hub</dt><dd>82 × 94,6 mm</dd><dt>Verbrennungsmotor</dt><dd>204 PS</dd><dt>Mit 48-V-System</dt><dd>218 PS</dd></dl><p>Zum Drehen ziehen, zum Zoomen Mausrad oder zwei Finger verwenden. Über „Baugruppen“ lässt sich ein ganzes System oder ein einzelnes Teil auswählen.</p><div class="refs"><a href="https://www.press.bmwgroup.com/deutschland/article/attachment/T0393974DE/567408#page=3" target="_blank" rel="noopener noreferrer">BMW-Pressemappe zum X1 ↗</a><a href="https://www.realoem.com/bmw/enUS/partgrp?id=61EE-EUR---U11-BMW-X1+23iX" target="_blank" rel="noopener noreferrer">Teilekatalog U11 · 61EE ↗</a></div><p class="small">Eigenständiges 3D-Lernmodell nach BMW-Daten und Teilezeichnungen. Die Katalogvariante 61EE dient als Referenz. Baujahr und Ausstattung können Details verändern. Konturen, Innenkanäle, Schlauchwege und Abstände sind angenähert. Kabel und Kleinteile sind auszugsweise dargestellt. Das Getriebe mit dem 48-V-Elektromotor ist ausgelassen. Die Bewegung erklärt die Anordnung. Sie ist keine Montageanleitung.</p>')
 }
 function enlarge(f,px=W/2,py=H/2){
   let old=zoom;zoom=clamp(zoom*f,.5,5);
   panX=clamp((panX-px+W/2)*zoom/old+px-W/2,-W*.75,W*.75);
   panY=clamp((panY-py+H/2)*zoom/old+py-H/2,-H*.75,H*.75);schedule(true)
 }
 $('close').onclick=close;$('list').onclick=menu;$('about').onclick=about;$('reset').onclick=reset;$('play').onclick=animate;
 $('return').onclick=()=>choose('');
 $('fit').onclick=fit;$('zoomin').onclick=()=>enlarge(1.22);$('zoomout').onclick=()=>enlarge(1/1.22);
 $('tag').onclick=()=>{labels=!labels;update()};
 slider.oninput=()=>{let prev=progress;progress=+slider.value/100;direction=progress>prev?1:-1;stop();schedule(true)};
 for(let [id,{b}] of Object.entries(tags)){
   b.onclick=()=>detail(id);b.onpointerenter=()=>{hot=id;schedule()};b.onpointerleave=()=>{hot='';schedule()}
 }
 function startGesture(){
   let a=[...pointers.values()];if(!a.length){gesture=null;return}
   gesture={x:a[0].x,y:a[0].y,yaw,pitch,panX,panY,drag:a.length>1,pan:a[0].pan};
   if(a.length>=2){gesture.cx=(a[0].x+a[1].x)/2;gesture.cy=(a[0].y+a[1].y)/2;gesture.len=Math.hypot(a[1].x-a[0].x,a[1].y-a[0].y);gesture.zoom=zoom}
 }
 view.oncontextmenu=e=>e.preventDefault();
 view.onpointerdown=e=>{
   view.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,pan:e.button===2||e.shiftKey});
   hot='';hoverPos=null;startGesture();view.classList.remove('hit');view.classList.add('drag');schedule()
 };
 view.onpointermove=e=>{
   if(!pointers.has(e.pointerId)){
     if(e.pointerType==='mouse'&&!mode&&!alone&&!animation){hoverPos=[e.clientX,e.clientY];if(!raf)raf=requestAnimationFrame(frame)}return
   }
   Object.assign(pointers.get(e.pointerId),{x:e.clientX,y:e.clientY});
   let [u,v]=[...pointers.values()],g=gesture;
   if(v){
     let f=Math.hypot(v.x-u.x,v.y-u.y)/Math.max(1,g.len);
     zoom=clamp(g.zoom*f,.5,5);panX=clamp((g.panX+W/2-g.cx)*zoom/g.zoom+(u.x+v.x)/2-W/2,-W*.75,W*.75);panY=clamp((g.panY+H/2-g.cy)*zoom/g.zoom+(u.y+v.y)/2-H/2,-H*.75,H*.75)
   }else{
    let dx=u.x-g.x,dy=u.y-g.y;
    if(Math.hypot(dx,dy)>4)g.drag=true;if(!g.drag)return;
    if(g.pan){panX=clamp(g.panX+dx,-W*.75,W*.75);panY=clamp(g.panY+dy,-H*.75,H*.75)}
    else{yaw=g.yaw-dx*.008;pitch=clamp(g.pitch+dy*.007,-1.54,1.54)}
   }
   schedule(true)
 };
 function released(e){
   if(!pointers.has(e.pointerId))return;
   let click=!gesture.drag&&!gesture.pan&&e.type==='pointerup';
   pointers.delete(e.pointerId);startGesture();if(gesture)gesture.drag=true;else view.classList.remove('drag');
   if(click){
     if(mode&&mode!=='detail')close();else{let id=pick(e.clientX/W,e.clientY/H);if(!id||selected===id)close();else detail(id)}
   }
   schedule()
 }
 view.onpointerup=view.onpointercancel=view.onlostpointercapture=released;
 view.onpointerleave=()=>{hot='';hoverPos=null;schedule()};
 view.onwheel=e=>{e.preventDefault();enlarge(Math.exp(-clamp(e.deltaY,-180,180)*.00165),e.clientX,e.clientY)};
 window.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey)return;
   if(e.key==='Escape'){if(mode)close();else if(alone)$('return').click();else stop();return}
   if(e.target.type==='range'&&e.key.startsWith('Arrow'))return;
   switch(e.key){
     case 'ArrowRight':yaw+=.12;break;case 'ArrowLeft':yaw-=.12;break;
     case 'ArrowDown':pitch=Math.max(pitch-.1,-1.54);break;case 'ArrowUp':pitch=Math.min(pitch+.1,1.54);break;
     case '+':case '=':enlarge(1.18);break;case '-':enlarge(1/1.18);break;
     case 'r':case 'R':reset();break;
     case ' ':if(e.target.tagName==='BUTTON'||alone)return;animate();break;
     default:return
   }e.preventDefault();schedule(true)
 });
 new ResizeObserver(()=>schedule()).observe(app);document.fonts.ready.then(()=>schedule());draw()
}
begin().catch(e=>{console.error(e);$('loading').textContent='Das Modell konnte nicht geladen werden. Bitte öffne es in einem aktuellen Browser.'})
