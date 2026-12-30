import * as T from 'three';
import C from './config.js';
import * as W from './room.js';
import {Person} from './people.js';
import {jewelBox,worn,starTex,tick as shine} from './jewel.js';
import * as A from './audio.js';
import {gallery} from './art.js';
import {bake} from './bake.js';
import {gifts,GP} from './games.js';
const $=i=>document.getElementById(i),V=(x,y,z)=>new T.Vector3(x,y,z),on=(i,v=true)=>$(i).classList.toggle('on',v),L=T.MathUtils.lerp;
$('f-p').textContent=C.frost;$('f-b').textContent=C.enter;$('l-to').textContent=C.to+'،';$('l-by').textContent=C.from;$('l-x').textContent=C.close;C.letter.forEach(s=>{const p=document.createElement('p');p.textContent=s;$('l-b').append(p)});
// لحن الأغنية: 12 نغمة باللفّة، وأوتار أحمد
const TUNE=[73,66,69,66,74,69,71,64,66,69,66,73,68,66,73,66,69,66,69,71,71,69,66,73],CH=[[52,64],[54,61],[45,57],[45,57],[52,61],[52,61],[54,62],[47,59],[52,64],[52,62],[52,62],[45,61]],TOTAL=24;

async function main(){
  await Promise.all(['700 40px "Aref Ruqaa"','400 20px Amiri','700 20px Amiri'].map(f=>document.fonts.load(f,'فاطمة')));
  // ثلج الشباك: ينمسح بالإصبع، واسم فاطمة مكتوب بيه
  const fc=$('fc'),fx=fc.getContext('2d');let wiped=0,gone=false;
  const paint=()=>{const d=Math.min(devicePixelRatio,2),w=innerWidth,h=innerHeight;fc.width=w*d;fc.height=h*d;fx.scale(d,d);let g=fx.createLinearGradient(0,0,0,h);g.addColorStop(0,'#c3d9ec');g.addColorStop(.6,'#e2eef8');g.addColorStop(1,'#f8fbfe');fx.globalAlpha=.95;fx.fillStyle=g;fx.fillRect(0,0,w,h);
    let s=9;const r=()=>(s=s*16807%2147483647)/2147483647;fx.lineCap='round';
    const fern=(x,y,a,l,n)=>{if(n<0||l<4)return;const X=x+Math.cos(a)*l,Y=y+Math.sin(a)*l;fx.lineWidth=.5+n*.45;fx.beginPath();fx.moveTo(x,y);fx.lineTo(X,Y);fx.stroke();for(let i=1;i<5;i++)for(const k of[-1,1])fern(L(x,X,i/5),L(y,Y,i/5),a+k*.95,l*.36*(1.15-i/6),n-1);fern(X,Y,a+(r()-.5)*.5,l*.72,n-1)};
    fx.strokeStyle='#fff';fx.globalAlpha=.7;for(let i=0;i<20;i++){const e=i%4,p=r();fern(e<2?(e?w:0):p*w,e<2?p*h:(e>2?h:0),[0,Math.PI,Math.PI/2,-Math.PI/2][e]+(r()-.5)*1.1,(50+r()*50)*Math.min(1.3,w/420),2)}
    fx.fillStyle='#fff';for(let i=0;i<500;i++){fx.globalAlpha=r()*.6;fx.beginPath();fx.arc(r()*w,r()*h,r()*1.8,0,7);fx.fill()}
    // الاسم محفور بالإصبع
    fx.globalAlpha=1;fx.globalCompositeOperation='destination-out';fx.textAlign='center';fx.direction='rtl';const z=Math.min(w*.36,h*.3,210);fx.font=`700 ${z}px "Aref Ruqaa"`;fx.lineJoin='round';fx.lineWidth=z*.035;fx.fillText(C.to,w/2,h*.42);fx.strokeText(C.to,w/2,h*.42);
    fx.lineWidth=2.5;for(let i=0;i<5;i++){const x=w/2+(r()-.5)*z*1.6,y=h*.44+r()*20;fx.globalAlpha=.7;fx.beginPath();fx.moveTo(x,y);fx.lineTo(x+1,y+20+r()*70);fx.stroke()}fx.globalAlpha=1};
  paint();addEventListener('resize',()=>{if(!gone){fx.setTransform(1,0,0,1,0,0);fx.globalCompositeOperation='source-over';paint()}});
  let fp=null;const rub=e=>{const x=e.clientX,y=e.clientY;if(fp){fx.lineCap='round';fx.lineWidth=62;fx.globalAlpha=1;fx.beginPath();fx.moveTo(fp[0],fp[1]);fx.lineTo(x,y);fx.stroke();wiped+=Math.hypot(x-fp[0],y-fp[1])*62/(innerWidth*innerHeight)}fp=[x,y]};
  fc.onpointerdown=e=>{fc.setPointerCapture(e.pointerId);A.start();fp=null;rub(e);rub({clientX:e.clientX+.1,clientY:e.clientY})};fc.onpointermove=e=>{if(fp)rub(e)};fc.onpointerup=fc.onpointercancel=()=>{fp=null;A.start();if(wiped>.3)enter()};

  const R=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});let pr=Math.min(devicePixelRatio,2);R.setPixelRatio(pr);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=1.05;
  const S=new T.Scene();S.background=new T.Color('#0d1d2e');const cam=new T.PerspectiveCamera(50,1,.03,40);let tall=true;const size=()=>{R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;tall=cam.aspect<.9;cam.fov=tall?60:44;cam.updateProjectionMatrix()};addEventListener('resize',size);size();
  const star=starTex(),rm=W.room(S),pn=W.piano(S,rm.glow),LN=120,tr=W.tree(S,rm.glow,star,LN);
  const hemi=new T.HemisphereLight('#fff2e2','#7d5a48',1.25),fill=new T.DirectionalLight('#ffeede',.75),key=new T.SpotLight('#ffe3c2',34,16,1.0,.8,1.6),moon=new T.SpotLight('#9cc2f5',26,12,.6,.8,1.6),fr=new T.PointLight('#ff8a3c',3.5,5.5,1.7),cand=new T.PointLight('#ff9a44',2.6,5,1.8),tl=new T.PointLight('#ffb65c',0,6,1.6),jl=new T.PointLight('#fff4e2',0,2.4,1.6);
  key.position.set(-1.6,3.5,3);key.target.position.set(-.3,.7,-.5);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.0004;key.shadow.normalBias=.02;key.shadow.radius=2.2;key.shadow.camera.near=.5;key.shadow.camera.far=10;moon.position.set(-.1,3.4,-4.6);moon.target.position.set(-.7,.3,.8);cand.position.set(.45,1.5,-.55);tl.position.set(1.1,1.5,-.95);jl.position.set(-.45,1.9,-.85);fill.position.set(-1.5,3,6);fr.position.set(3.6,.6,1.5);S.add(hemi,fill,fr,key,key.target,moon,moon.target,cand,tl,jl);
  const gf=gifts(S,rm.glow),arts=await gallery(S,rm.glow,W.mesh,rm.brass,C);let ai=0,night=0,nightTo=0,artL=0,sayFix=false;const HK=[hemi.intensity,fill.intensity,key.intensity];
  const N=new Person(true),B=new Person(false);S.add(N.root,B.root);const wr=worn(N,star);
  const put=(p,x,z,a)=>{p.root.position.set(x,0,z);p.root.rotation.y=a};put(B,-1.42,-.6,Math.PI/2);B.pose='play';put(N,.35,3.1,Math.PI);
  const bx=jewelBox(star);bx.o.position.set(.02,.975,-.28);bx.o.rotation.y=.12;bx.lid.rotation.x=0;S.add(bx.o);
  // انعكاسات اللك من الغرفة نفسها
  {const pm=new T.PMREMGenerator(R);N.root.visible=B.root.visible=pn.o.visible=bx.o.visible=false;tl.intensity=4;S.environment=pm.fromScene(S,.02,.05,20,{position:V(-.2,1.5,.6)}).texture;S.environmentIntensity=.55;N.root.visible=B.root.visible=pn.o.visible=bx.o.visible=true;tl.intensity=0}
  // ذرات ذهب تطير من البيانو للشجرة
  const PN=260,pp=new Float32Array(PN*3).fill(-9),pv=Array.from({length:PN},()=>({l:0}));let pi=0;const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pp,3));const pts=new T.Points(pg,new T.PointsMaterial({size:.07,map:rm.glow,color:'#ffcb70',transparent:true,depthWrite:false,blending:T.AdditiveBlending}));pts.frustumCulled=false;S.add(pts);
  const fly=(a,b,n)=>{for(let i=0;i<n;i++){const p=pv[pi];pi=(pi+1)%PN;p.l=1;p.s=.75+Math.random()*.5;p.a=a.clone();p.b=b.clone().add(V((Math.random()-.5)*.5,(Math.random()-.5)*.4,(Math.random()-.5)*.4));p.h=.3+Math.random()*.6}};
  const burst=(a,n)=>{for(let i=0;i<n;i++){const p=pv[pi];pi=(pi+1)%PN;p.l=1;p.s=.4+Math.random()*.4;p.a=a.clone();p.b=a.clone().add(V().randomDirection().multiplyScalar(.25+Math.random()*.5));p.h=.15}};

  const pk=gf.key();pk.scale.setScalar(.42);pk.rotation.set(-1.35,0,0);pk.position.set(.05,1.03,.12);pk.visible=false;S.add(pk);
  const arrow=W.mesh(new T.ConeGeometry(.08,.22,4).rotateX(Math.PI/2),new T.MeshStandardMaterial({color:'#ffc53d',emissive:'#d08a10',emissiveIntensity:.9}));arrow.castShadow=false;arrow.visible=false;S.add(arrow);
  // الوقت والحالة
  let t=0,state='frost',shot,cut=true,lit=0,starOn=0,open=0,openTo=0,duet=false,done=0,auto=null,timers=[],free=false,follow=false,yaw=0,pitch=.1,moved=0,label=null,moonTo=26;
  const wait=s=>new Promise(r=>timers.push([t+s,r])),hint=s=>{if(s)$('hint').textContent=s;on('hint',!!s)},fade=async f=>{on('fade');await wait(.65);f();cut=true;on('fade',false)};
  const tap=s=>new Promise(r=>{$('act').textContent=s;on('act');$('act').onclick=()=>{on('act',false);$('act').blur();r()}}),cap=(a,b='')=>{if(a){$('cap-t').textContent=a;$('cap-p').textContent=b}on('cap',!!a)};
  const cp=V(0,0,0),cl=V(0,0,0),see=(a,b)=>shot=()=>[V(...a),V(...b)];
  // لقطات الكاميرا: طولي / عرضي
  const VIEW={
    title:()=>tall?see([-.9,1.75,4.3],[.1,1.45,-1.4]):see([-.6,1.7,4.2],[.15,1.45,-1.4]),
    room:()=>tall?see([.35,1.75,3.1],[-1.0,1.22,-.7]):see([-.5,1.6,3.3],[-.1,1.2,-1]),
    play:()=>{const q=t;shot=()=>{const g=Math.sin((t-q)*.12)*.14;return tall?[V(-2.55+g,1.95,2.25),V(-.05,.98,-.95)]:[V(-2.5+g,1.9,2.05),V(-.1,.95,-.75)]}},
    tree:()=>{moonTo=26;return tall?see([-.7,1.5,2.6],[1.1,1.7,-1.6]):see([-1,1.5,2.8],[.9,1.6,-1.6])},
    box:()=>{moonTo=3;return tall?see([.02,1.75,.75],[.02,1.06,-.28]):see([.05,1.55,.62],[.02,1.08,-.28])},
    set:()=>tall?see([.03,1.88,.13],[.02,1.06,-.24]):see([.16,1.68,.24],[.16,1.04,-.24]),
  };
  VIEW.title();
  // لوحة المفاتيح: ري إلى ري
  const kb=$('kb'),KEY={},WH=[62,64,65,67,69,71,72,74],BL=[[63,1],[66,3],[68,4],[70,5],[73,7]];for(const m of WH)kb.append(KEY[m]=document.createElement('i'));for(const[m,p]of BL){const e=KEY[m]=document.createElement('i');e.className='k';e.style.left=p*12.5+'%';kb.append(e)}
  const key3=m=>pn.keys[Math.round((m-21)*7/12)];const press={};let goal=null;
  const glowKey=m=>{if(goal===m)return;if(goal)KEY[goal].classList.remove('go');goal=m;if(m)KEY[m].classList.add('go')};
  function hit(m){A.start();press[m]=.2;const e=KEY[m];e.classList.add('dn');setTimeout(()=>e.classList.remove('dn'),160);
    if(state!=='play'||m!==goal||!A.step()){A.note(m,.22);return}
    A.note(m,.2);A.note(m+12,.06);N.hit[done%2]=1;if(duet){A.chord(CH[done%12],.09);B.hit=[1,1]}
    const i=done++;const k=key3(m);lit=Math.round(done/TOTAL*LN);const l=tr.lights[Math.max(0,lit-3)].b.getWorldPosition(V(0,0,0));fly(k.getWorldPosition(V(0,0,0)).setY(.8),l,9);glowKey(null);hint();
    if(done===12){duet=true;hint(C.duet);B.look=.5;wait(2).then(()=>{B.look=0;hint()})}if(done===TOTAL)finale();void i}
  for(const m in KEY)KEY[m].addEventListener('pointerdown',e=>{e.preventDefault();hit(+m)});
  // كيبورد الحاسبة: مسطرة تضغط المفتاح المضوي
  addEventListener('keydown',e=>{if(state==='play'&&!e.repeat&&(e.code==='Space'||e.code==='Enter')&&goal){e.preventDefault();hit(goal)}});
  $('mute').onclick=()=>{$('mute').classList.toggle('off',!A.toggle());$('mute').blur()};

  // المشي الحر: نفس تحكم الجزيرة
  const coarse=matchMedia('(pointer:coarse)').matches,setAct=(s,f)=>{if(label===s)return;label=s;on('act',!!s);if(s){$('act').textContent=s;$('act').onclick=()=>{setAct(null);$('act').blur();f()}}};
  const RECT=[[-1.02,-1.08,.32,.5],[.3,-1.08,1.3,-.1],[-1.62,-.92,-1.12,.36],[3.75,.45,4.6,2.55],[-.6,5.8,.6,6]],CIRC=[[1.75,-1.95,1.0],[-3.6,2.1,.55],[-3.85,0,.42]];
  function step(p,dx,dz,sp,dt){const l=Math.hypot(dx,dz);p.v+=((l>.01?sp:0)-p.v)*Math.min(1,dt*9);if(l<.01)return;const q=p.root.position,r=.24;let x=q.x+dx/l*p.v*dt,z=q.z+dz/l*p.v*dt;
    for(let k=0;k<2;k++){for(const[a,b,c,d]of RECT){const u=T.MathUtils.clamp(x,a,c),w=T.MathUtils.clamp(z,b,d),e=Math.hypot(x-u,z-w);if(e===0){const o=[x-a,c-x,z-b,d-z],i=o.indexOf(Math.min(...o));if(i===0)x=a-r;else if(i===1)x=c+r;else if(i===2)z=b-r;else z=d+r}else if(e<r){x=u+(x-u)/e*r;z=w+(z-w)/e*r}}
      for(const[a,b,c]of gf.o.visible?[...CIRC,...GP.map(g=>[g[0],g[2],.27])]:CIRC){const e=Math.hypot(x-a,z-b)||.01;if(e<c+r){x=a+(x-a)/e*(c+r);z=b+(z-b)/e*(c+r)}}}
    q.x=T.MathUtils.clamp(x,-4.1,4.1);q.z=T.MathUtils.clamp(z,-2.55,5.5);turn(p,Math.atan2(dx,dz),dt*9)}
  const aim=(x,z)=>{const n=N.root.position,a=Math.atan2(x-n.x,z-n.z);arrow.visible=true;arrow.position.set(n.x+Math.sin(a)*.42,1.98+Math.sin(t*4)*.03,n.z+Math.cos(a)*.42);arrow.rotation.y=a};
  const keys={},joy={x:0,y:0,id:null,sx:0,sy:0},look={id:null,x:0,y:0},stk=$('stick');
  addEventListener('keydown',e=>{keys[e.code]=1;if(free&&label&&!e.repeat&&(e.code==='KeyE'||e.code==='Enter')&&document.activeElement.tagName!=='BUTTON')$('act').click()});addEventListener('keyup',e=>keys[e.code]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0});
  const halt=()=>{free=follow=false;arrow.visible=false;setAct(null);N.v=B.v=0;joy.id=null;joy.x=joy.y=0;stk.classList.remove('on')};
  function walk(dt){if(!free)return;const n=N.root.position,m=B.root.position;let x=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy.x,y=(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)+joy.y;const l=Math.min(1,Math.hypot(x,y));
    if(l>.12){moved+=dt;const c=Math.cos(yaw),s=Math.sin(yaw);step(N,x*c+y*s,-x*s+y*c,2.1*Math.max(.45,l),dt);if(look.id===null)yaw-=x*dt*.95}else step(N,0,0,0,dt);
    if(state==='walk'){const d=Math.hypot(n.x+1.4,n.z-.75);aim(-1.4,.6);if(moved>2.5)hint();B.look=n.x>-1.4?T.MathUtils.clamp(Math.atan2(n.x-m.x,n.z-m.z)-Math.PI/2,-1.1,1.1):0;if(d<2.6&&!greet){greet=true;speak(C.hello,3)}setAct(d<.85?C.sit:null,()=>{halt();sit()})}
    if(state==='art'){const q=arts[ai],[x,z]=q.at(1.3);aim(x,z);setAct(Math.hypot(x-n.x,z-n.z)<.95?C.look:null,()=>artGo())}
    if(state==='gifts'){let b=null,bd=9;for(const g of gf.B){if(g.to)continue;const d=Math.hypot(g.g.position.x-n.x,g.g.position.z-n.z);if(d<bd){bd=d;b=g}}if(b){aim(b.g.position.x,b.g.position.z);setAct(bd<.95&&t>busy?C.openGift:null,()=>openGift(b))}else{arrow.visible=false;setAct(null)}}
    if(follow){const c=Math.cos(N.root.rotation.y),s=Math.sin(N.root.rotation.y),dx=n.x-c*.95-s*.35-m.x,dz=n.z+s*.95-c*.35-m.z,d=Math.hypot(dx,dz);if(d>(B.v>.4?.25:.8))step(B,dx,dz,Math.min(2.6,.8+d*1.5),dt);else{step(B,0,0,0,dt);if(N.v<.3)turn(B,Math.atan2(n.x-m.x,n.z-m.z),dt*3)}}
    const d=(tall?3.2:2.9)*Math.cos(pitch),A3=V(T.MathUtils.clamp(n.x+Math.sin(yaw)*d,-4.2,3.9),1.75+Math.sin(pitch)*3.4,T.MathUtils.clamp(n.z+Math.cos(yaw)*d,-2.7,5.75)),B3=V(n.x-Math.sin(yaw)*1.2,1.32-Math.sin(pitch)*.8,n.z-Math.cos(yaw)*1.2);if(foc&&t<focT){const g=foc.g.position,a=Math.atan2(n.x-g.x,n.z-g.z)+focS;A3.set(T.MathUtils.clamp(g.x+Math.sin(a)*2.9,-4.1,3.7),1.75,T.MathUtils.clamp(g.z+Math.cos(a)*2.9,-2.6,5.7));B3.set(L(g.x,n.x,.5),1.0,L(g.z,n.z,.5))}shot=()=>[A3,B3]}
  let greet=false,foc=null,focT=0,focS=1;
  async function enter(){if(gone)return;gone=true;A.start();on('frost',false);A.chord([50,57,62,66],.12,.09);state='walk';free=true;moved=0;yaw=.1;hint(coarse?C.walk:C.walkKeys)}
  $('f-b').onclick=enter;
  const turn=(p,to,k)=>{let d=(to-p.root.rotation.y)%6.2832;if(d>Math.PI)d-=6.2832;if(d<-Math.PI)d+=6.2832;p.root.rotation.y+=d*Math.min(1,k)};
  const seats=()=>{auto=null;N.v=0;put(N,-1.4,.02,Math.PI/2);put(B,-1.42,-.6,Math.PI/2);N.pose=B.pose='play';N.look=0;for(const p of[N,B])for(let i=0;i<60;i++)p.update(.05,t)};
  async function sit(){hint();on('say',false);say0=0;A.music(false);await fade(()=>{moonTo=26;seats();B.look=.35;VIEW.play()});await wait(.9);B.look=0;done=0;duet=false;on('keys');state='play';hint(C.play)}
  async function finale(){state='done';glowKey(null);await wait(1.2);wait(1.2).then(()=>{A.reset();A.music(true)});on('keys',false);hint();VIEW.tree();starOn=1;A.shimmer();const p=tr.st.getWorldPosition(V(0,0,0));burst(p,60);N.look=-.4;B.look=-.4;await wait(4.6);N.look=B.look=0;
    if(wr.on){ending();return}
    await artWalk();state='done';await fade(()=>{seats();VIEW.box()});hint(C.gift);await wait(1.8);await tap(C.open);A.note(38,.3);A.note(39,.25);shake=.7;hint(C.locked);await wait(1.6);await tap(C.search);await hunt();
    await fade(()=>{gf.o.visible=false;seats();VIEW.box();state='done'});pk.visible=true;await tap(C.unlock);{const T0=t;auto=()=>{pk.position.z=L(.12,-.055,Math.min(1,(t-T0)/.7));pk.rotation.z=t-T0>.8?Math.min(1.57,(t-T0-.8)*3):0}}await wait(1.6);auto=null;pk.visible=false;A.note(86,.3);
    hint();openTo=1;A.shimmer();burst(V(.02,1.05,-.28),50);await wait(1.5);VIEW.set();state='set';sayFix=true;speak(C.forgot,4.5);await wait(5);sayFix=false;$('cap').classList.add('side');cap(C.set,C.setHint);await wait(3);await tap(C.wear);cap();state='wear';
    await fade(()=>{moonTo=26;wr.on=true;wr.show(true);bx.o.visible=false;auto=null;N.pose='touch';B.pose='stand';put(N,.5,1.2,-.12);put(B,-.12,1.02,.3);B.look=.35;N.look=0;const q=t;shot=()=>{const k=T.MathUtils.smoothstep(t-q,0,7),x=Math.sin((t-q)*.22)*.12;return tall?[V(.42+x-k*.1,1.58,L(2.35,3.5,k)),V(L(.5,.2,k),L(1.5,1.42,k),1.1)]:[V(.45+x,1.55,L(2.4,3.7,k)),V(L(.42,.2,k),L(1.48,1.35,k),1.1)]}});
    A.shimmer();await wait(7);await tap(C.read);on('letter');await new Promise(r=>$('l-x').onclick=r);on('letter',false);ending()}
  // المعرض: تمشي للوحة، أحمد يحچي، وبعدها الكاميرا تدخل عليها
  let artGo=null;const settle=()=>{for(const p of[N,B]){p.v=0;for(let i=0;i<40;i++)p.update(.05,t)}};
  const toArt=()=>{const n=N.root.position,[x,z]=arts[ai].at(1.3);yaw=Math.atan2(n.x-x,n.z-z)};
  async function artWalk(){ai=0;await fade(()=>{for(const q of arts)q.to=.35;state='art';N.pose=B.pose='stand';N.look=B.look=0;moonTo=26;put(N,.2,2,-Math.PI/2);put(B,.9,1.35,-Math.PI/2);settle();pitch=.1;toArt();free=follow=true});hint(C.art);
    for(;ai<arts.length;){await new Promise(r=>artGo=r);const q=arts[ai];halt();hint();state='look';if(q.id!=='ask'){A.music(false);A.clip(q.id)}else{A.clip();A.music(true)}
      await fade(()=>{const f=q.a+Math.PI,b=q.d+.2;put(N,...q.at(b,tall?-.42:-.72),f);put(B,...q.at(b,tall?.42:.72),f-.25);settle();const[x,z]=q.at(b+2),y=q.p[1];shot=()=>[V(x,1.75,z),V(q.p[0],1.55,q.p[2])]});
      q.to=1;B.look=-.5;const c=V(...q.p);await wait(.5);speak(q.id==='kiss'?C.kiss:q.id==='film'?C.film:C.ask.join(' '),3);burst(c.clone().add(V(q.n[0]*.3,0,q.n[1]*.3)),50);await wait(3.2);B.look=0;
      {const T0=t,[x,z]=q.at(tall?q.d:q.d*1.06);shot=()=>{const k=Math.sin((t-T0)*.25)*.06;return[V(x+q.n[1]*k,q.p[1]-.1,z+q.n[0]*k),V(q.p[0],q.p[1]-.1,q.p[2])]}}
      await wait(4.5);await tap(C.next);q.to=.35;ai++;if(ai===arts.length)break;A.clip();A.music(true);
      await fade(()=>{put(N,...q.at(1.9),q.a);put(B,...q.at(1.9,.8),q.a);settle();state='art';pitch=.1;toArt();free=follow=true})}
    A.clip();A.music(true)}
  let shake=0,say0=0;const speak=(s,d=2)=>{$('say').textContent=s;on('say');say0=t+d};
  // الهدايا
  let found=0,huntEnd=null,busy=0;
  async function hunt(){hint();await fade(()=>{gf.reset();gf.o.visible=true;found=0;state='gifts';N.pose=B.pose='stand';N.look=B.look=0;moonTo=26;put(N,-.2,3.6,Math.PI);put(B,-1.1,3.7,Math.PI);for(const p of[N,B])for(let i=0;i<60;i++)p.update(.05,t);yaw=0;pitch=.12;free=follow=true});hint(C.pick);await new Promise(r=>huntEnd=r);await wait(3);halt();hint();on('say',false)}
  const openGift=b=>{if(b.to||t<busy)return;busy=t+2.4;b.to=1;foc=b;focT=busy;{const g=b.g.position,n=N.root.position,a=Math.atan2(n.x-g.x,n.z-g.z),far=q=>{const x=g.x+Math.sin(a+q)*2.9,z=g.z+Math.cos(a+q)*2.9;return Math.max(0,Math.abs(x)-3.7)+Math.max(0,-2-z)+(x>-1.7&&x<1.4&&z<.6?1:0)+Math.max(0,1.3-Math.hypot(x-1.75,z+1.95))};focS=far(1.15)<=far(-1.15)?1.15:-1.15;turn(N,a+Math.PI,1)}const k=found++;b.it=k;on('say',false);A.note([62,66,69,74][k],.4);A.note([66,69,74,78][k],.25,.1);hint(C.finds[k]);const w=b.g.position.clone().setY(.4);burst(w,k===3?60:14);if(k<3)wait(.8).then(()=>found===k+1&&speak(C.excuse[k],2.2));else{A.shimmer();follow=false;B.v=0;B.pose='up';huntEnd()}};
  async function ending(){state='end';A.music(false);A.reset();A.setFree();nightTo=1;await fade(()=>{seats();N.pose='play';VIEW.room();const s=shot;const q=t;shot=()=>{const[a,b]=s();a.x+=Math.sin((t-q)*.15)*.35;return[a,b]}});$('cap').classList.remove('side');B.sleepy=true;wait(1).then(()=>speak(C.sleep,6));
    auto=()=>{if(Math.random()<.04){N.hit[Math.random()*2|0]=1}B.look=.35;N.look=Math.sin(t*.4+.6)>.6?-.5:0};
    await wait(7.6);cap(C.end,C.from+' و'+C.to);await wait(4);await tap(C.again);cap();A.reset();nightTo=0;B.sleepy=false;lit=0;starOn=0;await fade(()=>{seats();B.look=0;VIEW.play()});await wait(.6);done=0;duet=false;on('keys');state='play';hint(C.play)}
  // تحريك الطقم بالإصبع
  let dr=null,rx=0,ry=0;const cv=$('c');cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);if(!free){dr=[e.clientX,e.clientY];return}
    if(e.pointerType!=='mouse'&&joy.id===null&&e.clientX<innerWidth*.62){Object.assign(joy,{id:e.pointerId,sx:e.clientX,sy:e.clientY,x:0,y:0});stk.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;stk.firstChild.style.transform='';stk.classList.add('on')}else if(look.id===null)Object.assign(look,{id:e.pointerId,x:e.clientX,y:e.clientY})};
  cv.onpointermove=e=>{if(e.pointerId===joy.id){let x=(e.clientX-joy.sx)/48,y=(e.clientY-joy.sy)/48;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy.x=x;joy.y=y;stk.firstChild.style.transform=`translate(${x*36}px,${y*36}px)`}else if(e.pointerId===look.id){yaw-=(e.clientX-look.x)*.005;pitch=T.MathUtils.clamp(pitch+(e.clientY-look.y)*.003,-.15,.5);look.x=e.clientX;look.y=e.clientY}
    else if(dr&&state==='set'){ry=T.MathUtils.clamp(ry+(e.clientX-dr[0])*.004,-.5,.5);rx=T.MathUtils.clamp(rx+(e.clientY-dr[1])*.004,-.3,.35);dr=[e.clientX,e.clientY]}};
  cv.onpointerup=cv.onpointercancel=e=>{dr=null;if(e.pointerId===joy.id){joy.id=null;joy.x=joy.y=0;stk.classList.remove('on')}if(e.pointerId===look.id)look.id=null};

  function update(dt){t+=dt;const due=timers.filter(q=>q[0]<=t);if(due.length){timers=timers.filter(q=>q[0]>t);due.forEach(q=>q[1]())}
    if(state==='play'){const w=A.tick();if(done<TOTAL&&A.ready())glowKey(TUNE[done]);if(w&&done&&!$('hint').classList.contains('on'))hint(C.wait)}
    if(auto)auto(dt);walk(dt);N.update(dt,t);B.update(dt,t);rm.snow(dt,t);gf.update(dt,t);for(const q of arts)q.update(dt,t);night+=(nightTo-night)*Math.min(1,dt*.7);artL+=((state==='art'||state==='look'?1:0)-artL)*Math.min(1,dt*2);hemi.intensity=HK[0]*(1-.55*night+.75*artL);fill.intensity=HK[1]*(1-.7*night);key.intensity=HK[2]*(1-.6*night);shake=Math.max(0,shake-dt);moon.intensity+=(moonTo-moon.intensity)*Math.min(1,dt*3);fr.intensity=1.2+3*rm.fire(t);if(say0&&t>say0){say0=0;on('say',false)}shine(t);bx.gl.update(open>.9?t:-1.4);if(wr.on)wr.update(t);
    let sum=0;tr.lights.forEach((l,i)=>{l.v+=((i<lit?1:0)-l.v)*Math.min(1,dt*4);const f=l.v*(.82+.18*Math.sin(t*2.3+i*1.7));sum+=l.v;l.b.material.color.set('#4a3a26').lerp(l.c,l.v);l.s.material.opacity=f*.7;l.s.scale.setScalar(.05+f*.13)});tl.intensity=sum/LN*7;
    const so=tr.ss.material;so.opacity+=(starOn-so.opacity)*Math.min(1,dt*3);tr.ss.scale.setScalar(.5+so.opacity*(.65+.08*Math.sin(t*3)));tr.st.material.emissiveIntensity=so.opacity*1.2;
    let fl=0;pn.flames.forEach(({f,s},i)=>{const v=.85+.1*Math.sin(t*11+i*4)+.05*Math.sin(t*23+i);fl+=v;f.scale.set(1,v,1);s.scale.setScalar(.3*v)});cand.intensity=.62*fl;
    open+=(openTo-open)*Math.min(1,dt*2.2);bx.lid.rotation.x=-open*1.78;bx.pad.rotation.x=-Math.PI/2+open*.16;bx.pad.position.y=.052+open*.036;bx.o.position.y=.975+open*.1;bx.o.rotation.set(open*(.1+rx),.12*(1-open)+ry*open,Math.sin(t*45)*.02*shake);jl.intensity=open*(state==='set'||state==='done'?.8:0);
    for(const m in press){press[m]-=dt;const k=key3(+m);k.position.y=.712-(press[m]>0?.012:0)}
    if(goal){key3(goal).material.emissive.set('#ff9a20');key3(goal).material.emissiveIntensity=.8+.4*Math.sin(t*5)}pn.keys.forEach(k=>{if(!goal||k!==key3(goal))k.material.emissiveIntensity=0});
    for(let i=0;i<PN;i++){const p=pv[i],k=i*3;if(p.l>0){p.l-=dt*p.s;const u=1-Math.max(0,p.l),e=u*u*(3-2*u);pp[k]=L(p.a.x,p.b.x,e);pp[k+1]=L(p.a.y,p.b.y,e)+Math.sin(u*Math.PI)*p.h;pp[k+2]=L(p.a.z,p.b.z,e);if(p.l<=0)pp[k+1]=-9}}pg.attributes.position.needsUpdate=true;
    const[a,b]=shot();if(cut){cp.copy(a);cl.copy(b);cut=false}else{const k=1-Math.exp(-dt*(free?6:1.9));cp.lerp(a,k);cl.lerp(b,k)}cam.position.copy(cp);cam.lookAt(cl);
    if(say0&&sayFix){$('say').style.transform=`translate(-50%,0) translate(${innerWidth/2}px,${Math.max(84,innerHeight*.12)}px)`}else if(say0){cam.updateMatrixWorld();const q=B.root.position.clone();q.y+=B.b.position.y+1.18;q.project(cam);const e=$('say'),w=e.offsetWidth/2+10;e.style.transform=`translate(-50%,-100%) translate(${Math.max(w,Math.min(innerWidth-w,(q.x+1)/2*innerWidth))}px,${Math.max(130,(1-q.y)/2*innerHeight)}px)`}
  }
  // دمج الثابت، والظل يتحدث فريم إي وفريم لا
  bake(S,[rm.disc,N.root,B.root,pn.o,tr.o,bx.o,gf.o,pk,arrow,...arts.map(q=>q.g)],false);for(const p of[N,B])bake(p.root,Object.values(p).flat().filter(o=>o?.isObject3D));
  bake(pn.o,[...pn.keys,...pn.flames.flatMap(f=>[f.f,f.s])]);bake(tr.o,[tr.st,tr.ss,...tr.lights.flatMap(l=>[l.b,l.s])]);bake(bx.o,[bx.lid,bx.pad]);for(const g of gf.B)bake(g.g,[g.l]);for(const q of arts)bake(q.g,[q.pic]);
  R.shadowMap.autoUpdate=false;let fr2=0;const draw=()=>{R.shadowMap.needsUpdate=!(fr2++&1);R.render(S,cam)};
  update(.016);wr.show(true);gf.o.visible=true;R.compile(S,cam);wr.show(false);gf.o.visible=false;draw();
  // هدفنا 60 فريم: إذا الجهاز ما يلحق ننزل الدقة شوية شوية، وإذا النزول ما فاد (وضع توفير الطاقة) نرجعها
  let last=performance.now(),manual=false,n60=0,s60=0,tried=false;const full=pr;(function loop(now){requestAnimationFrame(loop);if(manual)return;const r=Math.max(0,(now-last)/1000||0);last=now;update(Math.min(.05,r));draw();
    if(r>0&&r<.2){s60+=r;if(++n60===45){const v=s60/45;n60=s60=0;if(v>.0185&&!tried){if(pr>1){pr=Math.max(1,pr-.25);R.setPixelRatio(pr);size()}else{tried=true;if(v>.0315&&v<.035){pr=Math.min(full,1.5);R.setPixelRatio(pr);size()}}}}}})(last);
  if(location.hash==='#test')window.game={hunt,artWalk,ending,arts,joy,GP,get label(){return label},probe:()=>A.probe(),A,openGift,gf,N,B,cam,S,R,T,async run(s){manual=true;for(let i=0;i<s*20;i++){update(.05);await 0;await 0}if(!cut){R.shadowMap.needsUpdate=true;R.render(S,cam)}},get state(){return state},get goal(){return goal},get done(){return done},hit,face(p,d=1.1,a=.4){const h=p.root.position,r=p.root.rotation.y,y=p.b.position.y+.78;cam.position.set(h.x+Math.sin(r+a)*d,y+.05,h.z+Math.cos(r+a)*d);cam.lookAt(h.x,y-.05,h.z);R.render(S,cam)}};
}
main().catch(e=>{console.error(e);on('frost',false);$('hint').textContent='المتصفح ما يدعم العرض الثلاثي الأبعاد. افتحي الرابط بـ Chrome أو Safari.';on('hint')});
