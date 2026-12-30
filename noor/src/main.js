import * as T from 'three';
import C from './config.js';
import * as W from './world.js';
import {Person,goldBar,weddingRing} from './people.js';
import * as A from './audio.js';
const $=i=>document.getElementById(i),HEART='<svg class="h" viewBox="0 0 22 24"><path d="M11 22C-4 11-1 1 6 1c4 0 5 4 5 4s1-4 5-4c7 0 10 10-5 21z"/></svg>';
$('t-to').textContent='إلى '+C.to;$('t-from').textContent='من '+C.from;$('l-to').textContent='إلى '+C.to+'،';$('l-msg').textContent=C.letter;$('l-by').textContent=C.from;
$('a-to').textContent=C.to+'،';$('a-q').textContent=C.question;$('y-p').textContent=C.from+' و'+C.to;$('name').textContent=C.from;$('name').insertAdjacentHTML('beforeend',HEART);$('say').textContent=C.bubble;$('say').insertAdjacentHTML('beforeend',HEART);
const V=(x,y,z)=>new T.Vector3(x,y,z),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
async function main(){
  await Promise.all([document.fonts.load('700 40px "Aref Ruqaa"','نور'),document.fonts.load('700 20px Tajawal','نور')]);
  const R=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});
  R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;let pr=Math.min(devicePixelRatio,2);R.setPixelRatio(pr);
  const S=new T.Scene();S.fog=new T.Fog('#e79a86',45,300);const cam=new T.PerspectiveCamera(58,1,.1,900);
  const size=()=>{R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?66:52;cam.updateProjectionMatrix()};addEventListener('resize',size);size();
  const hemi=new T.HemisphereLight('#d6a6c6','#f0b084',1.75),sun=new T.DirectionalLight('#ffc890',2.9),fill=new T.DirectionalLight('#ffb5a0',.75);S.add(hemi,sun,sun.target,fill);fill.position.set(6,8,14);
  sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:1,far:70});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;
  const tex=W.glowTex(),sk=W.sky(S);W.sea(S);W.island(S);W.decor(S,tex);W.lounge(S);W.rocks(S);
  const palms=[[-6.2,-1.5,6.6,2.6],[6,1.2,6.2,.4],[-10,-9.5,7.4,3.6],[12.5,-8,7,.9],[-13,5,6.4,2.9],[11,9,7.2,.3],[-7,13,6.2,3.4],[-14.5,-3,5.6,3],[15.5,1,5.8,0],[4.6,17,6.4,5.4]];palms.forEach(p=>W.palm(S,...p));
  const pl=W.plane(`${C.to}، ${C.question} ~ ${C.from}`),fly=W.birds(S);S.add(pl.o);pl.o.visible=false;
  const N=new Person({girl:true,hijab:C.hijab}),B=new Person({});S.add(N.root,B.root);
  const put=(p,x,z,a)=>{p.root.position.set(x,W.floor(x,z),z);if(a!==undefined)p.root.rotation.y=a};put(N,0,12.5,Math.PI);put(B,-.85,-.9,0);
  // جزيئات الاحتفال
  const PN=1400,pp=new Float32Array(PN*3),pc=new Float32Array(PN*3),pv=Array.from({length:PN},()=>({l:0,v:V(0,0,0),c:new T.Color()}));let pi=0;
  const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pp,3));pg.setAttribute('color',new T.BufferAttribute(pc,3));const pts=new T.Points(pg,new T.PointsMaterial({size:.95,map:tex,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));pts.frustumCulled=false;S.add(pts);
  const cols=['#ffd27a','#ff8f8f','#ffc0d0','#fff0d0','#ff6f7f'];
  function burst(x,y,z,heart){const c=cols[Math.random()*5|0];for(let i=0;i<120;i++){const p=pv[pi],k=pi*3;pi=(pi+1)%PN;pp[k]=x;pp[k+1]=y;pp[k+2]=z;const a=i/120*6.283;
    if(heart)p.v.set(16*Math.sin(a)**3,13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a),0).multiplyScalar(.62);else p.v.randomDirection().multiplyScalar(6+Math.random()*3);p.l=1.9+Math.random()*.6;p.c.set(c)}}
  const FN=110,fm=new T.InstancedMesh(new T.CircleGeometry(.055,6).scale(1,.7,1),new T.MeshStandardMaterial({side:T.DoubleSide,color:'#ff9ea6',emissive:'#8a3038'}),FN),fd=Array.from({length:FN},()=>({p:V(Math.random()*14-7,Math.random()*6,Math.random()*14-7),k:Math.random()*6})),D=new T.Object3D();fm.frustumCulled=false;S.add(fm);let petals=.25;
  // التحكم
  const keys={},joy={x:0,y:0,id:null,sx:0,sy:0},look={id:null,x:0,y:0};let yaw=0,pitch=.12,moved=0;
  const cv=$('c'),st=$('stick');
  addEventListener('keydown',e=>{keys[e.code]=1;if((e.code==='KeyE'||e.code==='Enter')&&document.activeElement.tagName!=='BUTTON'&&$('act').classList.contains('on'))$('act').click()});addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
  cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);if(e.pointerType!=='mouse'&&joy.id===null&&(e.clientX<innerWidth*.62)){Object.assign(joy,{id:e.pointerId,sx:e.clientX,sy:e.clientY,x:0,y:0});st.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;st.firstChild.style.transform='';if(free)st.classList.add('on')}else if(look.id===null)Object.assign(look,{id:e.pointerId,x:e.clientX,y:e.clientY})});
  cv.addEventListener('pointermove',e=>{if(e.pointerId===joy.id){let x=(e.clientX-joy.sx)/48,y=(e.clientY-joy.sy)/48;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy.x=x;joy.y=y;st.firstChild.style.transform=`translate(${x*36}px,${y*36}px)`}else if(e.pointerId===look.id){yaw-=(e.clientX-look.x)*.005;pitch=T.MathUtils.clamp(pitch+(e.clientY-look.y)*.003,-.32,.6);look.x=e.clientX;look.y=e.clientY}});
  const up=e=>{if(e.pointerId===joy.id){joy.id=null;joy.x=joy.y=0;st.classList.remove('on')}if(e.pointerId===look.id)look.id=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  // الحالة
  let t=0,free=false,state='title',shot=null,follow=false,nearSeat=false,duskTo=0,planeMode=null,pT=0,bT=0,timers=[];const wait=s=>new Promise(r=>timers.push([t+s,r]));
  const on=(i,v=true)=>$(i).classList.toggle('on',v),hint=s=>{if(s)$('hint').textContent=s;on('hint',!!s)},fade=async f=>{$('fade').classList.remove('off');await wait(.75);f();$('fade').classList.add('off')};
  let auto=null,act=null;const setAct=(s,f)=>{if(act===s)return;act=s;on('act',!!s);if(s){$('act').textContent=s;$('act').onclick=()=>{setAct(null);f()}}};
  const cp=V(0,4,20),cl=V(0,2,0),a=V(0,0,0),b=V(0,0,0);
  const obst=[...palms.map(p=>[p[0],p[1],.55]),[1.05,-.5,.7],[-1.75,-1.9,.35],[1.75,-1.9,.35],[W.BENCH.x,W.BENCH.z,.95]];
  function step(p,dx,dz,speed,dt){const l=Math.hypot(dx,dz);p.v+=((l>.01?speed:0)-p.v)*Math.min(1,dt*10);if(l<.01)return;const q=p.root.position;let x=q.x+dx/l*p.v*dt,z=q.z+dz/l*p.v*dt;
    for(const[ox,oz,r]of obst){const d=Math.hypot(x-ox,z-oz)||.01;if(d<r+.2){x=ox+(x-ox)/d*(r+.2);z=oz+(z-oz)/d*(r+.2)}}
    if(W.shore(x,z)<.3){const k=(Math.hypot(x,z)+W.shore(x,z)-.3)/Math.hypot(x,z);x*=k;z*=k}q.x=x;q.z=z;turn(p,Math.atan2(dx,dz),dt*9)}
  const turn=(p,to,k)=>{let d=(to-p.root.rotation.y)%6.28319;if(d>Math.PI)d-=6.28319;if(d<-Math.PI)d+=6.28319;p.root.rotation.y+=d*Math.min(1,k)};
  $('start').onclick=()=>{A.start();$('start').blur();on('title',false);fade(()=>{state='walk';free=true;shot=null;cp.set(0,3.4,18);yaw=0;on('name');hint(matchMedia('(pointer:coarse)').matches?`اسحبي بإصبعج وروحي ل${C.from}`:`روحي ل${C.from} بالأسهم أو WASD`)})};
  $('mute').onclick=()=>{$('mute').classList.toggle('off',!A.toggle());$('mute').blur()};
  const read=()=>{state='letter';free=false;hint();on('letter');on('name',false);N.pose='shy'};
  // فعالية كيلو الذهب
  const bars=[[-2.4,-8],[-5.6,-11.2],[-9,-14.2],[-4.2,-16.4],[-.2,-12.6],[3.4,-9],[7.8,-5.4],[11.2,-3.6],[11,-12.2],[3.8,-17]].map(([x,z],i)=>{const o=new T.Group(),g=goldBar(.8);o.position.set(x,W.ground(x,z),z);o.add(g);
    const l=new T.Mesh(new T.CylinderGeometry(.16,.3,5,16,1,true).translate(0,2.5,0),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:'varying float h;void main(){h=position.y/5.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float h;void main(){gl_FragColor=vec4(1.,.72,.2,.42*pow(1.-h,1.6));}'}));o.add(l);
    const s=new T.Sprite(new T.SpriteMaterial({map:tex,color:'#ffb830',blending:T.AdditiveBlending,depthWrite:false,opacity:.6}));s.position.y=.5;s.scale.setScalar(1.7);o.add(s);o.visible=false;S.add(o);return{o,g,l,s,got:0,i}});
  const arrow=new T.Mesh(new T.ConeGeometry(.13,.36,4).rotateX(Math.PI/2),new T.MeshStandardMaterial({color:'#ffc53d',emissive:'#c07800',emissiveIntensity:.7}));arrow.visible=false;S.add(arrow);
  let got=0,sayOff=0;const say=(s,d)=>{$('say').firstChild.data=s;on('say');sayOff=t+d};
  const weigh=()=>{$('kg').querySelector('i').style.width=got*10+'%';$('kg').querySelector('span').textContent=got*100+' غم من 1000'};
  function hunt(dt){if(state!=='gold')return;let near=null,nd=1e9;for(const b of bars){const h=b.g;if(b.got){b.got+=dt;h.position.y+=dt*3.2;h.rotation.y+=dt*14;const k=Math.max(0,1-b.got*1.4);h.scale.setScalar(k||.001);b.l.scale.set(k||.001,1,k||.001);b.s.material.opacity=k;continue}
      h.position.y=.45+Math.sin(t*2+b.i)*.1;h.rotation.y=t*1.3+b.i;const d=Math.hypot(b.o.position.x-n0.x,b.o.position.z-n0.z);if(d<1.05&&free){b.got=.001;got++;A.ding(got-1);weigh();hint();if(C.gold[got])say(C.gold[got],3);if(got===10)kilo()}else if(d<nd){nd=d;near=b}}
    arrow.visible=!!near&&free;if(near){const a=Math.atan2(near.o.position.x-n0.x,near.o.position.z-n0.z);arrow.position.set(n0.x+Math.sin(a)*.55,n0.y+2.05+Math.sin(t*4)*.05,n0.z+Math.cos(a)*.55);arrow.rotation.y=a}}
  const n0=N.root.position;
  $('sky').onclick=async()=>{if(state!=='letter')return;state='gold';on('letter',false);$('sky').blur();N.pose='stand';
    await fade(()=>{put(N,0,-5,Math.PI);put(B,1.3,-5.3,Math.PI);yaw=0;pitch=.08;cp.set(0,3.6,.4);bars.forEach(b=>b.o.visible=true);free=follow=true;on('name');weigh();on('kg');hint('اجمعي السبايك ورا السهم')})};
  const kilo=async()=>{await wait(1.1);free=follow=false;on('kg',false);on('say',false);sayOff=0;on('name',false);
    await fade(()=>{state='kilo';arrow.visible=false;bars.forEach(b=>b.o.visible=false);put(B,.5,-14,.0);put(N,-.55,-13.8,.35);N.v=B.v=0;B.pose='lift';B.gold.visible=true;N.pose='shy';const f=cam.aspect<1;shot=()=>[V(-.1,2.5,f?-8.9:-9.3),V(0,f?2.75:2.35,-14)];snap()});
    A.chime();on('kilo');await wait(5.5);on('kilo',false);skyward()};
  // ينتظر المقطع يخلص (ويا حد أقصى حتى ما توكف القصة إذا انقطع الصوت)
  const clipEnd=async(rest=0,max=45)=>{const t0=t;while(A.left()>rest&&t-t0<max)await wait(.1)};
  const skyward=async()=>{state='sky'; // الشعر كامل ويا الطيارة، بدون تخطي
    await fade(()=>{B.gold.visible=false;B.pose=N.pose='stand';$('say').firstChild.data=C.bubble;put(N,-.6,-8.5,Math.PI);put(B,.6,-8.5,Math.PI);on('bars');pl.o.visible=true;planeMode='pass';pT=0;hint();
      auto=dt=>{for(const p of[N,B])step(p,0,p.root.position.z>-17.6?-1:0,.75,dt)};
      shot=()=>{const z=N.root.position.z,f=cam.aspect<1;return[V(0,2.7,z+(f?6.2:5.4)),V(0,f?4.1:3.5,z-6)]};snap();A.play('poem')});
    await clipEnd(0,30);await wait(.3);ask()};
  // الأغنية: يتقدملها بين شموع على شكل قلب
  const CZ=-17.9,candles=[];{const st=new T.CylinderGeometry(.05,.055,.2,10),wm=new T.MeshStandardMaterial({color:'#fff0d8',emissive:'#ffa050',emissiveIntensity:0}),NC=30;
    for(let i=0;i<NC;i++){const a=i/NC*6.28318,x=16*Math.sin(a)**3*.107,z=CZ+.25-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))*.098;const m=W.mesh(st,wm.clone(),x,W.ground(x,z)+.09,z,S);const s=new T.Sprite(new T.SpriteMaterial({map:tex,color:'#ff9a40',opacity:.38,blending:T.AdditiveBlending,depthWrite:false}));s.position.y=.17;m.add(s);m.visible=false;candles.push({m,s,on:1e9})}}
  const ringFly=weddingRing(.07),spark=new T.Sprite(new T.SpriteMaterial({map:tex,color:'#ffe0a0',blending:T.AdditiveBlending,depthWrite:false}));ringFly.add(spark);ringFly.visible=false;S.add(ringFly);
  const LN=46,lan=new T.InstancedMesh(new T.CylinderGeometry(.62,.42,1.25,10),new T.MeshBasicMaterial({color:'#ffb866',fog:false}),LN),lseed=Array.from({length:LN},()=>[Math.random()*90-45,-34-Math.random()*50,Math.random()*30,.7+Math.random()*.6]);lan.visible=false;lan.frustumCulled=false;S.add(lan);let lanT=0;
  const ask=async()=>{state='come';await fade(()=>{on('bars',false);auto=null;put(N,-.62,CZ-.3,Math.PI/2);put(B,4.4,CZ-.3,-Math.PI/2);N.v=B.v=0;N.pose='stand';planeMode='hover';pT=0;petals=.6;
      candles.forEach((c,i)=>{c.m.visible=true;c.on=t+.5+i*.14});
      auto=dt=>{step(B,B.root.position.x>.66?-1:0,0,1.05,dt)};
      const s0=t;shot=()=>{const f=cam.aspect<1,k=T.MathUtils.smoothstep(t-s0,0,5.5);return[V((1-k)*1.6,2.5+(1-k)*.9,(f?-12.2:-11.4)+(1-k)*2.2),V((1-k)*.8,(f?3.45:2.45)-(1-k)*.5,-22)]};snap();A.play('song',true)});
    await wait(3.6);N.pose='shy';await wait(.5);B.v=0;auto=null;B.root.position.x=.62;B.ring.visible=true;B.pose='kneel';await wait(1.5);state='ask';on('ask')};
  const flee=e=>{e.preventDefault();const n=$('no'),r=n.getBoundingClientRect(),y=$('yes').getBoundingClientRect();if(!n.classList.contains('run')){n.style.left=r.left+'px';n.style.top=r.top+'px';n.classList.add('run');n.offsetWidth}
    let x,z,i=0;do{x=14+Math.random()*(innerWidth-r.width-28);z=innerHeight*.35+Math.random()*(innerHeight*.58-r.height)}while(i++<40&&((x<y.right+12&&x+r.width>y.left-12&&z<y.bottom+12&&z+r.height>y.top-12)||Math.hypot(x-r.left,z-r.top)<120));n.style.left=x+'px';n.style.top=z+'px'};
  $('no').addEventListener('pointerenter',flee);$('no').addEventListener('pointerdown',flee);$('no').addEventListener('click',flee);
  let party=0;
  const handPos=v=>N.lE.localToWorld(v.set(0,-.3,0));
  $('yes').onclick=async()=>{if(state!=='ask')return;state='yes';on('ask',false);$('yes').blur();if(A.left()<21)A.play('song');else A.unloop();on('yay');petals=1;duskTo=.55;N.pose='give';burst(0,13,-44,true);
    await wait(2.8);on('yay',false);
    // تلبيس الخاتم
    const f=cam.aspect<1;shot=()=>[V(-.1,2.25,CZ+(f?3.3:2.7)),V(0,f?2.15:2.05,CZ-.3)];let go;const tap=new Promise(r=>go=r);setAct('البسي الخاتم',go);await Promise.race([tap,wait(4.5)]);setAct(null);
    const p0=B.ring.getWorldPosition(V(0,0,0)),p1=V(0,0,0),T0=t;ringFly.visible=true;B.ring.children[2].visible=B.ring.children[3].visible=false;
    auto=()=>{const k=Math.min(1,(t-T0)/2),e=k*k*(3-2*k);handPos(p1);ringFly.position.lerpVectors(p0,p1,e);ringFly.position.y+=Math.sin(e*Math.PI)*.42;ringFly.rotation.y=k*14;ringFly.scale.setScalar(1.25-.75*e);spark.scale.setScalar(.35+.5*Math.sin(k*Math.PI));};
    await wait(2.05);auto=null;ringFly.visible=false;N.worn.visible=true;const h=handPos(V(0,0,0));pop=1;popS.position.copy(h);await wait(.9);
    // الرقصة لحد ما تخلص الأغنية
    state='dance';B.ring.visible=false;B.pose='hold';N.pose='hug';lan.visible=true;lanT=0;party=60;bT=1.5;hint('المسي السما وطلعي ألعاب نارية');const D0=t;
    auto=()=>{const q=t-D0,a=.45*q*Math.min(1,q/3),r=.62-.2*T.MathUtils.smoothstep(q,0,1.6),z=CZ-.1;for(const[p,s]of[[N,-1],[B,1]]){const x=Math.cos(a)*r*s,y=Math.sin(a)*r*s;p.root.position.x=x;p.root.position.z=z-y;p.root.rotation.y=Math.atan2(-x,y);p.root.rotation.z=Math.sin(t*2)*.035*s}};
    shot=()=>{const q=t-D0,g=Math.sin(q*.16)*.42,d=(f?6.6:5.8)+Math.min(1.2,q*.1);return[V(Math.sin(g)*d,2.5,CZ+Math.cos(g)*d),V(-Math.sin(g)*4,f?3.7:2.9,CZ-Math.cos(g)*4)]};
    wait(6).then(()=>state==='dance'&&hint());
    await clipEnd(.7);hint();state='yes';party=9;await fade(()=>{auto=null;N.root.rotation.z=B.root.rotation.z=0;put(N,-.55,CZ,Math.PI/2);put(B,.55,CZ,-Math.PI/2);N.pose=B.pose='stand';A.calmMusic();TOUR()});
    await wait(9.5);await fade(()=>{on('bars',false);candles.forEach(c=>c.m.visible=false);sit();state='free';planeMode='far';pT=0;snap()});hint('الجزيرة إلكم');await wait(5);hint()};
  let pop=0;const popS=new T.Sprite(new T.SpriteMaterial({map:tex,color:'#fff0c0',blending:T.AdditiveBlending,depthWrite:false,opacity:0}));S.add(popS);
  const ray=new T.Raycaster();cv.addEventListener('pointerdown',e=>{if(state!=='dance')return;ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);const p=ray.ray.at(44,V(0,0,0));burst(p.x,Math.max(9,p.y),p.z,Math.random()<.45)});
  const TOUR=()=>{on('bars');planeMode='tour';pT=0;shot=()=>{const p=pl.o.position,f=cam.aspect<1,k=Math.min(1,pT/11);return f?[V(p.x+15-k*6,p.y+4-k*2,p.z-29),V(p.x+11.5,p.y-3.2,p.z)]:[V(p.x+13-k*9,p.y+3.5,p.z-21-k*3),V(p.x+7.5,p.y-2.2,p.z)]};move(0);snap()};
  const kb=goldBar(.75,true);kb.position.set(W.BENCH.x-1.45,W.ground(W.BENCH.x-1.45,W.BENCH.z+.5),W.BENCH.z+.5);kb.rotation.y=.3;kb.visible=false;S.add(kb);
  function sit(){const{x,z}=W.BENCH;put(N,x-.4,z+.02,Math.PI);put(B,x+.4,z+.02,Math.PI);kb.visible=true;N.v=B.v=0;N.pose=B.pose='sit';free=follow=false;on('name',false);shot=()=>[V(x-.2,2.75,z+(cam.aspect<1?6.6:5.2)),V(x-.1,2.35,z-6)];setAct('قومي',()=>{shot=null;put(N,x-.5,z+1.3,Math.PI);put(B,x+.7,z+1.3,Math.PI);N.pose=B.pose='stand';free=follow=true;yaw=0;pitch=.05;on('name')})}
  const snap=()=>{const[x,y]=shot();cp.copy(x);cl.copy(y)};
  function move(dt){pT+=dt;const o=pl.o;let x,y,z,r=0;if(!planeMode)return;
    if(planeMode==='pass'){x=(cam.aspect<1?-13:-24)+pT*(cam.aspect<1?1.35:1.9);y=13.5;z=-62}
    else if(planeMode==='hover'){x=8.6+Math.sin(pT*.35)*1.2;y=cam.aspect<1?12.3:10.4;z=-52}
    else if(planeMode==='tour'){x=14-pT*2.9;y=12.5;z=-46;r=Math.PI}
    else{const a=pT*.11;x=Math.sin(a)*48;z=-70+Math.cos(a)*18;y=15;r=a}
    o.position.set(x,y+Math.sin(t*.9)*.35,z);o.rotation.set(Math.sin(t*.7)*.05,r,Math.sin(t*.8)*.03)}
  function update(dt){t+=dt;W.U.t.value=t;const due=timers.filter(q=>q[0]<=t);if(due.length){timers=timers.filter(q=>q[0]>t);due.forEach(q=>q[1]())}
    const du=W.U.dusk;du.value+=(duskTo-du.value)*Math.min(1,dt*.22);hemi.intensity=1.75-du.value*1.1;sun.intensity=2.9-du.value*2.3;fill.intensity=.75-du.value*.5;S.fog.color.set('#e79a86').lerp(new T.Color('#5a3a5c'),du.value);
    const n=N.root.position,m=B.root.position;
    if(free){let x=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x,y=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+joy.y;const l=Math.min(1,Math.hypot(x,y));if(l>.12){moved+=dt;const c=Math.cos(yaw),s=Math.sin(yaw);step(N,x*c+y*s,-x*s+y*c,3.3*Math.max(.45,l),dt);if(look.id===null)yaw-=x*dt*.85;if(state==='walk'&&moved>3)hint()}else step(N,0,0,0,dt)}else if(!auto)N.v*=.8;
    if(follow){const c=Math.cos(N.root.rotation.y),s=Math.sin(N.root.rotation.y),tx=n.x-c*1.15,tz=n.z+s*1.15,dx=tx-m.x,dz=tz-m.z,d=Math.hypot(dx,dz);if(d>(B.v>.4?.25:1))step(B,dx,dz,Math.min(4.2,1+d*2),dt);else{step(B,0,0,0,dt);if(N.v<.3)turn(B,Math.atan2(n.x-m.x,n.z-m.z),dt*3)}}else if(!auto)B.v*=.8;
    for(const p of[N,B]){const q=p.root.position,f=W.floor(q.x,q.z);q.y+=(f-q.y)*Math.min(1,dt*14)}
    if(state==='walk'){const d=n.distanceTo(m);turn(B,Math.atan2(n.x-m.x,n.z-m.z),dt*3);if(d<9&&!main.w){main.w=1;B.wave=2.4}setAct(d<2.4?'افتحي الرسالة':null,read)}
    if(state==='free'&&free){const d=Math.hypot(n.x-W.BENCH.x,n.z-W.BENCH.z);setAct(d<2.2?'اكعدي':null,()=>{sit()})}
    N.update(dt,t);B.update(dt,t);hunt(dt);if(auto)auto(dt);
    candles.forEach((c,i)=>{const k=T.MathUtils.clamp((t-c.on)*2.5,0,1);c.s.scale.setScalar(.001+k*(.62+.07*Math.sin(t*8+i*2)));c.m.material.emissiveIntensity=k*.7});
    if(pop>0){pop=Math.max(0,pop-dt*.9);popS.material.opacity=pop;popS.scale.setScalar(.3+(1-pop)*1.6)}
    if(lan.visible){lanT+=dt;lseed.forEach((l,i)=>{const y=-2-l[2]+lanT*1.35*l[3];D.position.set(l[0]+Math.sin(t*.3+i)*1.5,y,l[1]);D.rotation.set(0,i,Math.sin(t*.8+i)*.08);D.scale.setScalar(y>0?.62:0);D.updateMatrix();lan.setMatrixAt(i,D.matrix)});lan.instanceMatrix.needsUpdate=true}
    if(sayOff&&t>sayOff){sayOff=0;on('say',false)}move(dt);if(planeMode)pl.update(t);fly(t);
    W.crowns.forEach((c,i)=>{c.rotation.z=Math.sin(t*.9+i)*.035;c.rotation.x=Math.cos(t*.7+i*2)*.03});W.glows.forEach((g,i)=>{g.material.opacity=(.5+du.value*.5)*(.88+.12*Math.sin(t*7+i*3));g.scale.setScalar(1.1+du.value*1.5)});sk.clouds.forEach((c,i)=>c.position.x+=Math.sin(i)*dt*.12);
    if(party>0){party-=dt;bT-=dt;if(bT<=0){bT=calm||state==='dance'?1.8:.65;burst((Math.random()-.5)*(cam.aspect<1?20:44),15+Math.random()*13,planeMode==='tour'?14+Math.random()*20:-52-Math.random()*8,Math.random()<.3)}}
    for(let i=0;i<PN;i++){const p=pv[i],k=i*3;if(p.l>0){p.l-=dt;const f=Math.exp(-dt*1.1);p.v.multiplyScalar(f);p.v.y-=dt*1.3;pp[k]+=p.v.x*dt;pp[k+1]+=p.v.y*dt;pp[k+2]+=p.v.z*dt;const q=Math.max(0,Math.min(1,p.l));pc[k]=p.c.r*q;pc[k+1]=p.c.g*q;pc[k+2]=p.c.b*q}else pc[k]=pc[k+1]=pc[k+2]=0}pg.attributes.position.needsUpdate=pg.attributes.color.needsUpdate=true;
    fd.forEach((f,i)=>{f.p.y-=dt*.6;f.p.x+=Math.sin(t+f.k)*dt*.4;if(f.p.y<0)f.p.y+=6;D.position.set(n.x+((f.p.x-n.x)%14+21)%14-7,n.y+f.p.y,n.z+((f.p.z-n.z)%14+21)%14-7);D.rotation.set(t*1.3+f.k,t+f.k,0);D.scale.setScalar(i/FN<petals?1:0);D.updateMatrix();fm.setMatrixAt(i,D.matrix)});fm.instanceMatrix.needsUpdate=true;
    // الكاميرا
    if(state==='title'){const g=Math.sin(t*.12)*.35,q=cam.aspect<1?14:11;a.set(Math.sin(g)*q,3.5,Math.cos(g)*q);b.set(0,cam.aspect<1?3.6:3,-1);cp.copy(a);cl.copy(b)}
    else if(shot){const[x,y]=shot();const k=1-Math.exp(-dt*4);cp.lerp(x,k);cl.lerp(y,k)}
    else{const d=(cam.aspect<1?5.6:4.9)*Math.cos(pitch);a.set(n.x+Math.sin(yaw)*d,n.y+1.75+Math.sin(pitch)*5,n.z+Math.cos(yaw)*d);a.y=Math.max(a.y,W.floor(a.x,a.z)+.4,.7);b.set(n.x-Math.sin(yaw)*2,n.y+1.6-Math.sin(pitch)*1.2,n.z-Math.cos(yaw)*2);const k=1-Math.exp(-dt*7);cp.lerp(a,k);cl.lerp(b,k)}
    cam.position.copy(cp);cam.lookAt(cl);const f=state==='title'?V(0,0,0):n;sun.target.position.set(f.x,1,f.z-2);sun.position.set(f.x-9,18,f.z-24);
    if(state!=='title'&&!shot){tag('name',B,2.02);tag('say',B,2.3)}
  }
  const q=V(0,0,0);function tag(i,p,h){const e=$(i),w=e.offsetWidth/2+8;q.copy(p.root.position);q.y+=h;q.project(cam);e.style.visibility=q.z<1?'':'hidden';e.style.transform=`translate(-50%,-100%) translate(${Math.max(w,Math.min(innerWidth-w,(q.x+1)/2*innerWidth)).toFixed(1)}px,${((1-q.y)/2*innerHeight).toFixed(1)}px)`}
  on('title');update(.016);R.render(S,cam);$('fade').classList.add('off');
  let last=performance.now(),slow=0,manual=false;
  (function loop(now){requestAnimationFrame(loop);if(manual)return;const r=(now-last)/1000||0;last=now;update(Math.min(.05,r));R.render(S,cam);
    if(r>.03&&r<.2)slow++;else slow=Math.max(0,slow-1);if(slow>50&&pr>1){pr=Math.max(1,pr-.35);R.setPixelRatio(pr);size();slow=0}})(last);
  if(location.hash==='#test')A.setClock(()=>t),window.game={A,async run(s){manual=true;for(let i=0;i<s*30;i++){update(1/30);await 0}R.render(S,cam)},get state(){return state},N,B,keys,bars,info:R.info,face(p,d=1.3){const h=p.root.position,r=p.root.rotation.y;cam.position.set(h.x+Math.sin(r+.5)*d,h.y+1.75,h.z+Math.cos(r+.5)*d);cam.lookAt(h.x,h.y+1.55,h.z);R.render(S,cam)}};
}
main().catch(e=>{console.error(e);$('fade').classList.add('off');$('hint').textContent='المتصفح ما يدعم العرض الثلاثي الأبعاد. افتحي الرابط بـ Chrome أو Safari.';$('hint').classList.add('on')});
