import * as T from 'three';
import C from './config.js';
import * as W from './room.js';
import {Person} from './people.js';
import {jewelBox,worn,starTex,tick as shine} from './jewel.js';
import * as A from './audio.js';
import {gifts} from './games.js';
const $=i=>document.getElementById(i),V=(x,y,z)=>new T.Vector3(x,y,z),on=(i,v=true)=>$(i).classList.toggle('on',v),L=T.MathUtils.lerp;
$('f-p').textContent=C.frost;$('f-b').textContent=C.enter;$('l-to').textContent=C.to+'،';$('l-by').textContent=C.from;$('l-x').textContent=C.close;C.letter.forEach(s=>{const p=document.createElement('p');p.textContent=s;$('l-b').append(p)});
// لحن الأغنية: 12 نغمة باللفّة، وأوتار أحمد
const TUNE=[69,67,64,64,66,73,74,62,67,74,64,66],CH=[[43,59],[43,62],[45,61],[45,64],[50,57],[49,57],[43,59],[43,62],[43,59],[43,62],[45,61],[42,57]],TOTAL=24;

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

  const R=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});let pr=Math.min(devicePixelRatio,2);R.setPixelRatio(pr);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.15;
  const S=new T.Scene();S.background=new T.Color('#0d1d2e');const cam=new T.PerspectiveCamera(50,1,.03,40);let tall=true;const size=()=>{R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;tall=cam.aspect<.9;cam.fov=tall?60:44;cam.updateProjectionMatrix()};addEventListener('resize',size);size();
  const star=starTex(),rm=W.room(S),pn=W.piano(S,rm.glow),LN=120,tr=W.tree(S,rm.glow,star,LN);
  const hemi=new T.HemisphereLight('#ffe2b8','#3a2016',.75),key=new T.SpotLight('#ffcf94',42,14,.95,.7,1.7),moon=new T.SpotLight('#8fb8f0',46,12,.6,.8,1.6),cand=new T.PointLight('#ff9a44',2.6,5,1.8),tl=new T.PointLight('#ffb65c',0,6,1.6),jl=new T.PointLight('#fff4e2',0,2.4,1.6);
  key.position.set(-1.6,3.5,3);key.target.position.set(-.3,.7,-.5);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.0004;key.shadow.normalBias=.02;key.shadow.radius=5;key.shadow.camera.near=.5;key.shadow.camera.far=10;moon.position.set(-.1,3.4,-4.6);moon.target.position.set(-.7,.3,.8);cand.position.set(.45,1.5,-.55);tl.position.set(1.1,1.5,-.95);jl.position.set(.1,1.75,.2);S.add(hemi,key,key.target,moon,moon.target,cand,tl,jl);
  const gf=gifts(S);
  const N=new Person(true),B=new Person(false);S.add(N.root,B.root);const wr=worn(N,star);
  const put=(p,x,z,a)=>{p.root.position.set(x,0,z);p.root.rotation.y=a};put(B,-1.42,-.6,Math.PI/2);B.pose='play';put(N,-1.55,2.5,Math.PI);
  const bx=jewelBox(star);bx.o.position.set(.02,.975,-.28);bx.o.rotation.y=.12;bx.lid.rotation.x=0;S.add(bx.o);
  // انعكاسات اللك من الغرفة نفسها
  {const pm=new T.PMREMGenerator(R);N.root.visible=B.root.visible=pn.o.visible=bx.o.visible=false;tl.intensity=4;S.environment=pm.fromScene(S,.02,.05,20,{position:V(-.2,1.5,.6)}).texture;S.environmentIntensity=.55;N.root.visible=B.root.visible=pn.o.visible=bx.o.visible=true;tl.intensity=0}
  // ذرات ذهب تطير من البيانو للشجرة
  const PN=260,pp=new Float32Array(PN*3).fill(-9),pv=Array.from({length:PN},()=>({l:0}));let pi=0;const pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pp,3));const pts=new T.Points(pg,new T.PointsMaterial({size:.07,map:rm.glow,color:'#ffcb70',transparent:true,depthWrite:false,blending:T.AdditiveBlending}));pts.frustumCulled=false;S.add(pts);
  const fly=(a,b,n)=>{for(let i=0;i<n;i++){const p=pv[pi];pi=(pi+1)%PN;p.l=1;p.s=.75+Math.random()*.5;p.a=a.clone();p.b=b.clone().add(V((Math.random()-.5)*.5,(Math.random()-.5)*.4,(Math.random()-.5)*.4));p.h=.3+Math.random()*.6}};
  const burst=(a,n)=>{for(let i=0;i<n;i++){const p=pv[pi];pi=(pi+1)%PN;p.l=1;p.s=.4+Math.random()*.4;p.a=a.clone();p.b=a.clone().add(V().randomDirection().multiplyScalar(.25+Math.random()*.5));p.h=.15}};

  const pk=gf.key();pk.scale.setScalar(.42);pk.rotation.set(-1.35,0,0);pk.position.set(.05,1.03,.12);pk.visible=false;S.add(pk);
  // الوقت والحالة
  let t=0,state='frost',shot,cut=true,lit=0,starOn=0,open=0,openTo=0,duet=false,done=0,auto=null,timers=[],act=null;
  const wait=s=>new Promise(r=>timers.push([t+s,r])),hint=s=>{if(s)$('hint').textContent=s;on('hint',!!s)},fade=async f=>{on('fade');await wait(.65);f();cut=true;on('fade',false)};
  const tap=s=>new Promise(r=>{$('act').textContent=s;on('act');$('act').onclick=()=>{on('act',false);$('act').blur();r()}}),cap=(a,b='')=>{if(a){$('cap-t').textContent=a;$('cap-p').textContent=b}on('cap',!!a)};
  const cp=V(0,0,0),cl=V(0,0,0),see=(a,b)=>shot=()=>[V(...a),V(...b)];
  // لقطات الكاميرا: طولي / عرضي
  const VIEW={
    title:()=>tall?see([-.9,1.75,4.3],[.1,1.45,-1.4]):see([-.6,1.7,4.2],[.15,1.45,-1.4]),
    room:()=>tall?see([.35,1.75,3.1],[-1.0,1.22,-.7]):see([-.5,1.6,3.3],[-.1,1.2,-1]),
    play:()=>{const q=t;shot=()=>{const g=Math.sin((t-q)*.12)*.14;return tall?[V(-2.55+g,1.95,2.25),V(-.05,.98,-.95)]:[V(-2.5+g,1.9,2.05),V(-.1,.95,-.75)]}},
    tree:()=>tall?see([-.7,1.5,2.6],[1.1,1.7,-1.6]):see([-1,1.5,2.8],[.9,1.6,-1.6]),
    box:()=>tall?see([.02,1.75,.75],[.02,1.06,-.28]):see([.05,1.55,.62],[.02,1.08,-.28]),
    set:()=>tall?see([.03,1.88,.13],[.02,1.06,-.24]):see([.16,1.68,.24],[.16,1.04,-.24]),
  };
  VIEW.title();
  // لوحة المفاتيح: ري إلى ري
  const kb=$('kb'),KEY={},WH=[62,64,65,67,69,71,72,74],BL=[[63,1],[66,3],[68,4],[70,5],[73,7]];for(const m of WH)kb.append(KEY[m]=document.createElement('i'));for(const[m,p]of BL){const e=KEY[m]=document.createElement('i');e.className='k';e.style.left=p*12.5+'%';kb.append(e)}
  const key3=m=>pn.keys[Math.round((m-21)*7/12)];const press={};let goal=null;
  const glowKey=m=>{if(goal===m)return;if(goal)KEY[goal].classList.remove('go');goal=m;if(m)KEY[m].classList.add('go')};
  function hit(m){A.start();press[m]=.2;const e=KEY[m];e.classList.add('dn');setTimeout(()=>e.classList.remove('dn'),160);
    if(state!=='play'||m!==goal||!A.step()){A.note(m,.22);return}
    A.note(m,.4);A.note(m+12,.12);N.hit[done%2]=1;if(duet){A.chord(CH[done%12],.2);B.hit=[1,1]}
    const i=done++;const k=key3(m);lit=Math.round(done/TOTAL*LN);const l=tr.lights[Math.max(0,lit-3)].b.getWorldPosition(V(0,0,0));fly(k.getWorldPosition(V(0,0,0)).setY(.8),l,9);glowKey(null);hint();
    if(done===12){duet=true;hint(C.duet);B.look=.5;wait(2).then(()=>{B.look=0;hint()})}if(done===TOTAL)finale();void i}
  for(const m in KEY)KEY[m].addEventListener('pointerdown',e=>{e.preventDefault();hit(+m)});
  // كيبورد الحاسبة: مسطرة تضغط المفتاح المضوي
  addEventListener('keydown',e=>{if(state==='play'&&!e.repeat&&(e.code==='Space'||e.code==='Enter')&&goal){e.preventDefault();hit(goal)}});
  $('mute').onclick=()=>{$('mute').classList.toggle('off',!A.toggle());$('mute').blur()};

  async function enter(){if(gone)return;gone=true;A.start();on('frost',false);state='room';VIEW.room();A.chord([50,57,62,66],.14,.09);
    const wp=[[-1.5,.72]];let i=0;auto=dt=>{const p=N.root.position,[x,z]=wp[i]||[p.x,p.z],dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);if(d<.06){if(++i>=wp.length){N.v=0;auto=null;return}}N.v+=(.95-N.v)*Math.min(1,dt*6);p.x+=dx/(d||1)*N.v*dt;p.z+=dz/(d||1)*N.v*dt;turn(N,Math.atan2(dx,dz),dt*6)};
    await wait(1.4);B.look=.9;await wait(1.9);await tap(C.sit);sit()}
  $('f-b').onclick=enter;
  const turn=(p,to,k)=>{let d=(to-p.root.rotation.y)%6.2832;if(d>Math.PI)d-=6.2832;if(d<-Math.PI)d+=6.2832;p.root.rotation.y+=d*Math.min(1,k)};
  const seats=()=>{auto=null;N.v=0;put(N,-1.4,.02,Math.PI/2);put(B,-1.42,-.6,Math.PI/2);N.pose=B.pose='play';N.look=0;for(const p of[N,B])for(let i=0;i<60;i++)p.update(.05,t)};
  async function sit(){await fade(()=>{seats();B.look=.35;VIEW.play()});await wait(.9);B.look=0;done=0;duet=false;on('keys');state='play';hint(C.play)}
  async function finale(){state='done';glowKey(null);A.setFree();await wait(1.2);on('keys',false);hint();VIEW.tree();starOn=1;A.shimmer();const p=tr.st.getWorldPosition(V(0,0,0));burst(p,60);N.look=-.4;B.look=-.4;await wait(4.6);N.look=B.look=0;
    if(wr.on){ending();return}
    VIEW.box();hint(C.gift);await wait(1.8);await tap(C.open);A.note(38,.3);A.note(39,.25);shake=.7;hint(C.locked);await wait(1.6);await tap(C.search);await hunt();
    await fade(()=>{gf.o.visible=false;seats();VIEW.box();state='done'});pk.visible=true;await tap(C.unlock);{const T0=t;auto=()=>{pk.position.z=L(.12,-.055,Math.min(1,(t-T0)/.7));pk.rotation.z=t-T0>.8?Math.min(1.57,(t-T0-.8)*3):0}}await wait(1.6);auto=null;pk.visible=false;A.note(86,.3);
    hint();openTo=1;A.shimmer();burst(V(.02,1.05,-.28),50);await wait(1.5);VIEW.set();state='set';$('cap').classList.add('side');cap(C.set,C.setHint);await wait(4);await tap(C.wear);cap();state='wear';
    await fade(()=>{wr.on=true;wr.show(true);bx.o.visible=false;auto=null;N.pose='touch';B.pose='stand';put(N,.5,1.2,-.12);put(B,-.12,1.02,.3);B.look=.35;N.look=0;const q=t;shot=()=>{const k=T.MathUtils.smoothstep(t-q,0,7),x=Math.sin((t-q)*.22)*.12;return tall?[V(.42+x-k*.1,1.58,L(2.35,3.5,k)),V(L(.5,.2,k),L(1.5,1.42,k),1.1)]:[V(.45+x,1.55,L(2.4,3.7,k)),V(L(.42,.2,k),L(1.48,1.35,k),1.1)]}});
    A.shimmer();await wait(7);await tap(C.read);on('letter');await new Promise(r=>$('l-x').onclick=r);on('letter',false);ending()}
  let shake=0,say0=0;const speak=(s,d=2)=>{$('say').textContent=s;on('say');say0=t+d};
  // الهدايا
  let found=0,huntEnd=null,busy=0;
  async function hunt(){hint();await fade(()=>{gf.reset();gf.o.visible=true;found=0;state='gifts';N.pose=B.pose='stand';put(N,-.4,.92,.12);put(B,.42,.9,-.12);see(tall?[0,2.0,4.75]:[0,1.7,4.55],[0,tall?.85:1.0,1.1])});hint(C.pick);await new Promise(r=>huntEnd=r);await wait(2.6);hint();on('say',false)}
  const openGift=b=>{if(b.to||t<busy)return;busy=t+1.1;b.to=1;const k=found++;b.it=k;on('say',false);A.note([62,66,69,74][k],.4);A.note([66,69,74,78][k],.25,.1);hint(C.finds[k]);N.look=.4;B.look=-.4;const w=b.g.position.clone().setY(.4);burst(w,k===3?60:14);if(k<3)wait(.8).then(()=>found===k+1&&speak(C.excuse[k],2.2));else{A.shimmer();B.pose='up';huntEnd()}};
  const poke=e=>{if(state==='gifts'){let best=null,bd=Math.max(80,innerHeight*.13);for(const b of gf.B){if(b.to)continue;const q=b.g.position.clone().setY(.18).project(cam),d=Math.hypot((q.x+1)/2*innerWidth-e.clientX,(1-q.y)/2*innerHeight-e.clientY);if(d<bd){bd=d;best=b}}if(best)openGift(best)}};
  addEventListener('keydown',e=>{if(e.repeat||(e.code!=='Space'&&e.code!=='Enter')||document.activeElement.tagName==='BUTTON')return;if(state==='gifts'){const b=gf.B.find(b=>!b.to);b&&openGift(b)}});
  async function ending(){state='end';await fade(()=>{seats();N.pose='play';VIEW.room();const s=shot;const q=t;shot=()=>{const[a,b]=s();a.x+=Math.sin((t-q)*.15)*.35;return[a,b]}});$('cap').classList.remove('side');cap(C.end,C.from+' و'+C.to);
    auto=()=>{if(Math.random()<.04){N.hit[Math.random()*2|0]=1}if(Math.random()<.04)B.hit[Math.random()*2|0]=1;B.look=Math.sin(t*.4)>.5?.5:0;N.look=Math.sin(t*.4+.6)>.6?-.5:0};
    await wait(6);await tap(C.again);cap();A.reset();lit=0;starOn=0;await fade(()=>{seats();B.look=0;VIEW.play()});await wait(.6);done=0;duet=false;on('keys');state='play';hint(C.play)}
  // تحريك الطقم بالإصبع
  let dr=null,rx=0,ry=0;const cv=$('c');cv.onpointerdown=e=>{poke(e);dr=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)};cv.onpointermove=e=>{if(!dr||state!=='set')return;ry=T.MathUtils.clamp(ry+(e.clientX-dr[0])*.004,-.55,.55);rx=T.MathUtils.clamp(rx+(e.clientY-dr[1])*.004,-.25,.45);dr=[e.clientX,e.clientY]};cv.onpointerup=cv.onpointercancel=()=>dr=null;

  function update(dt){t+=dt;const due=timers.filter(q=>q[0]<=t);if(due.length){timers=timers.filter(q=>q[0]>t);due.forEach(q=>q[1]())}
    if(state==='play'){const w=A.tick();if(A.ready())glowKey(TUNE[done%12]);if(w&&done&&!$('hint').classList.contains('on'))hint(C.wait)}
    if(auto)auto(dt);N.update(dt,t);B.update(dt,t);rm.snow(dt,t);gf.update(dt,t);shake=Math.max(0,shake-dt);bx.o.rotation.z=Math.sin(t*45)*.02*shake;if(say0&&t>say0){say0=0;on('say',false)}shine(t);bx.gl.update(open>.9?t:-1.4);if(wr.on)wr.update(t);
    let sum=0;tr.lights.forEach((l,i)=>{l.v+=((i<lit?1:0)-l.v)*Math.min(1,dt*4);const f=l.v*(.82+.18*Math.sin(t*2.3+i*1.7));sum+=l.v;l.b.material.color.set('#4a3a26').lerp(l.c,l.v);l.s.material.opacity=f*.7;l.s.scale.setScalar(.05+f*.13)});tl.intensity=sum/LN*7;
    const so=tr.ss.material;so.opacity+=(starOn-so.opacity)*Math.min(1,dt*3);tr.ss.scale.setScalar(.5+so.opacity*(.65+.08*Math.sin(t*3)));tr.st.material.emissiveIntensity=so.opacity*1.2;
    let fl=0;pn.flames.forEach(({f,s},i)=>{const v=.85+.1*Math.sin(t*11+i*4)+.05*Math.sin(t*23+i);fl+=v;f.scale.set(1,v,1);s.scale.setScalar(.3*v)});cand.intensity=.62*fl;
    open+=(openTo-open)*Math.min(1,dt*2.2);bx.lid.rotation.x=-open*1.78;bx.pad.rotation.x=-Math.PI/2+open*(.32+rx);bx.pad.rotation.y=open*ry;bx.pad.position.y=.052+open*.055;jl.intensity=open*(state==='set'||state==='done'?.8:0);
    for(const m in press){press[m]-=dt;const k=key3(+m);k.position.y=.712-(press[m]>0?.012:0)}
    if(goal){key3(goal).material.emissive.set('#ff9a20');key3(goal).material.emissiveIntensity=.8+.4*Math.sin(t*5)}pn.keys.forEach(k=>{if(!goal||k!==key3(goal))k.material.emissiveIntensity=0});
    for(let i=0;i<PN;i++){const p=pv[i],k=i*3;if(p.l>0){p.l-=dt*p.s;const u=1-Math.max(0,p.l),e=u*u*(3-2*u);pp[k]=L(p.a.x,p.b.x,e);pp[k+1]=L(p.a.y,p.b.y,e)+Math.sin(u*Math.PI)*p.h;pp[k+2]=L(p.a.z,p.b.z,e);if(p.l<=0)pp[k+1]=-9}}pg.attributes.position.needsUpdate=true;
    const[a,b]=shot();if(cut){cp.copy(a);cl.copy(b);cut=false}else{const k=1-Math.exp(-dt*1.9);cp.lerp(a,k);cl.lerp(b,k)}cam.position.copy(cp);cam.lookAt(cl);
    if(say0){cam.updateMatrixWorld();const q=B.root.position.clone();q.y+=B.b.position.y+1.18;q.project(cam);const e=$('say'),w=e.offsetWidth/2+10;e.style.transform=`translate(-50%,-100%) translate(${Math.max(w,Math.min(innerWidth-w,(q.x+1)/2*innerWidth))}px,${Math.max(130,(1-q.y)/2*innerHeight)}px)`}
  }
  update(.016);R.render(S,cam);
  let last=performance.now(),slow=0,manual=false;(function loop(now){requestAnimationFrame(loop);if(manual)return;const r=(now-last)/1000||0;last=now;update(Math.min(.05,r));R.render(S,cam);if(r>.03&&r<.2)slow++;else slow=Math.max(0,slow-1);if(slow>50&&pr>1){pr=Math.max(1,pr-.35);R.setPixelRatio(pr);size();slow=0}})(last);
  if(location.hash==='#test')window.game={hunt,A,openGift,gf,N,B,cam,S,R,T,async run(s){manual=true;for(let i=0;i<s*20;i++){update(.05);await 0;await 0}cut||R.render(S,cam)},get state(){return state},get goal(){return goal},get done(){return done},hit,face(p,d=1.1,a=.4){const h=p.root.position,r=p.root.rotation.y,y=p.b.position.y+.78;cam.position.set(h.x+Math.sin(r+a)*d,y+.05,h.z+Math.cos(r+a)*d);cam.lookAt(h.x,y-.05,h.z);R.render(S,cam)}};
}
main().catch(e=>{console.error(e);on('frost',false);$('hint').textContent='المتصفح ما يدعم العرض الثلاثي الأبعاد. افتحي الرابط بـ Chrome أو Safari.';on('hint')});
