import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const U={t:{value:0},dusk:{value:0}};
let s=7;export const rnd=(a=0,b=1)=>{s=(s*16807)%2147483647;return a+(b-a)*s/2147483647};
const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.85,...o});
export const mat=M;
export function mesh(g,m,x=0,y=0,z=0,p){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p&&p.add(o);return o}

// ---- شكل الجزيرة (نفس المعادلة بالشيدر) ----
export const shore=(x,z)=>{const a=Math.atan2(z,x);return 24+1.5*Math.sin(2*a+.7)+Math.sin(3*a+2)-Math.hypot(x,z)};
export const ground=(x,z)=>{const d=shore(x,z);
  if(d<0)return Math.max(-4,d*.2);
  const k=Math.min(1,d/9);
  return 1.1*(1-Math.exp(-d*.2))+k*(.09*Math.sin(x*.7+z*.35)+.06*Math.sin(z*1.1-x*.4))*Math.min(1,Math.max(0,(Math.hypot(x,z)-3)/3))};
export const DECK={x:2.6,z:2.5,y:1.36};
export const floor=(x,z)=>Math.abs(x)<DECK.x&&Math.abs(z)<DECK.z?DECK.y:Math.abs(x)<1.1&&z>=DECK.z&&z<8.6?ground(x,z)+.05:ground(x,z);

const NOISE=`
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*ns(p);p=p*2.03+17.;a*=.5;}return v;}
`;
const SKY=NOISE+`
uniform float t,dusk;
const vec3 SUN=vec3(-.1386,.0792,-.9872);
vec3 sky(vec3 d){
  float y=max(d.y,0.),s=max(dot(d,SUN),0.);
  vec3 lo=mix(vec3(.95,.55,.50),vec3(1.,.72,.42),pow(s,2.));
  vec3 mi=mix(vec3(.74,.45,.58),vec3(.95,.56,.50),pow(s,2.));
  vec3 hi=vec3(.42,.34,.60);
  vec3 c=mix(lo,mi,smoothstep(0.,.26,y));c=mix(c,hi,smoothstep(.18,.75,y));
  vec3 n=mix(vec3(.55,.30,.45),vec3(.10,.09,.25),smoothstep(0.,.5,y));
  c=mix(c,n,dusk*.72);
  float g=clamp(pow(s,10.)*.45+pow(s,110.)*.5,0.,1.)*(1.-dusk*.35);c=mix(c,vec3(1.,.83,.52),g);
  return c;}
`;
export function sky(scene){
  const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:U,vertexShader:`varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:SKY+`varying vec3 d;void main(){vec3 n=normalize(d);vec3 c=sky(n);
   float y=max(n.y,.02);vec2 p=vec2(atan(n.x,-n.z)*2.4,n.y*9.);
   float w=smoothstep(.52,.8,fbm(p+vec2(t*.006,0.)))*smoothstep(.03,.12,n.y)*smoothstep(.75,.3,n.y)*smoothstep(.97,.7,n.z);
   c=mix(c,mix(vec3(1.,.72,.60),vec3(.85,.52,.62),n.y*2.),w*.45*(1.-dusk*.5));
   float s=dot(n,SUN);c=mix(c,vec3(1.,.97,.84),smoothstep(.99900,.99925,s));
   vec2 g=vec2(atan(n.x,n.z)*60.,n.y*75.);float r=h2(floor(g));vec2 f=fract(g)-.5;
   c+=step(.965,r)*smoothstep(.16,.0,length(f))*dusk*smoothstep(.12,.45,n.y)*(.6+.4*sin(t*2.+r*900.));
   gl_FragColor=vec4(c,1.);}`});
  const o=new T.Mesh(new T.SphereGeometry(400,48,32),m);o.renderOrder=-2;o.frustumCulled=false;scene.add(o);
  // غيوم منفوخة
  const cm=new T.ShaderMaterial({uniforms:U,vertexShader:`varying vec3 n;varying vec3 v;varying vec3 w;void main(){n=normalize(normalMatrix*normal);vec4 q=modelMatrix*vec4(position,1.);w=normalize(mat3(modelMatrix)*normal);vec4 e=viewMatrix*q;v=normalize(-e.xyz);gl_Position=projectionMatrix*e;}`,
   fragmentShader:`uniform float dusk;varying vec3 n,v,w;void main(){float l=clamp(dot(w,normalize(vec3(-.3,-.25,-.55)))*.5+.5,0.,1.);
    vec3 c=mix(vec3(.80,.50,.60),vec3(1.,.76,.64),smoothstep(.15,.85,l+w.y*.28));float r=1.-max(dot(n,v),0.);c=mix(c,vec3(1.,.78,.68),pow(r,2.5)*.6);c=mix(c,vec3(.28,.20,.38)+c*.18,dusk*.75);gl_FragColor=vec4(c,1.);}`});
  const clouds=[];
  for(let i=0;i<20;i++){const gs=[],n=7+(rnd(0,5)|0),W=rnd(15,28);
    for(let j=0;j<n;j++){const u=j/(n-1)*2-1,r=(1-u*u*.65)*rnd(6,9.5);const g=new T.IcosahedronGeometry(r,3);g.scale(1.15,.8,.9);g.translate(u*W,rnd(-.5,2.2)+(1-u*u)*3,rnd(-3,3));gs.push(g)}
    const a=(i/20)*Math.PI*2+rnd(-.12,.12),R=rnd(210,260),c=new T.Mesh(mergeGeometries(gs),cm);
    c.position.set(Math.sin(a)*R,rnd(62,125),-Math.cos(a)*R);c.lookAt(0,c.position.y,0);scene.add(c);clouds.push(c)}
  return{dome:o,clouds};
}
export function sea(scene){
  const m=new T.ShaderMaterial({transparent:true,uniforms:U,vertexShader:`varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`,
  fragmentShader:SKY+`varying vec3 w;
  float wave(vec2 p){return fbm(p*.32+vec2(t*.12,t*.18))*1.1+fbm(p*1.1-vec2(t*.22,-t*.16))*.38;}
  void main(){vec2 p=w.xz;vec3 V=cameraPosition-w;float D=length(V);V/=D;
   float e=.08+D*.006,a=wave(p),k=1./(1.+D*.012);
   vec3 N=normalize(vec3((a-wave(p+vec2(e,0.)))/e*.42*k,1.,(a-wave(p+vec2(0.,e)))/e*.42*k));
   float F=.06+.94*pow(1.-max(dot(N,V),0.),4.);
   vec3 R=reflect(-V,N);R.y=abs(R.y)+.02;
   float an=atan(p.y,p.x),d=-(24.+1.5*sin(2.*an+.7)+sin(3.*an+2.)-length(p));
   vec3 deep=mix(vec3(.13,.27,.45),vec3(.07,.08,.22),dusk),sh=mix(vec3(.24,.66,.66),vec3(.14,.28,.42),dusk);
   vec3 b=mix(sh,deep,smoothstep(0.,17.,d+a*3.));
   vec3 c=mix(b,sky(normalize(R)),F*.82);
   float g=pow(max(dot(normalize(R),SUN),0.),160.);c+=vec3(1.,.75,.42)*g*1.5*(1.-dusk*.35);
   float n=ns(p*2.2+t*.15)*.9+ns(p*.6)*1.3,q=d+n;
   float ph=fract(t*.09),r1=q-mix(6.,.4,ph);
   float fo=smoothstep(.34,.0,abs(r1))*sin(ph*3.14)+smoothstep(.9,.1,abs(q-.7+sin(t*.8)*.25))*.9;
   float ph2=fract(t*.09+.5);fo+=smoothstep(.28,.0,abs(q-mix(6.,.4,ph2)))*sin(ph2*3.14)*.8;
   fo*=.45+.55*ns(p*5.+t*.3);c=mix(c,mix(vec3(1.,.93,.86),vec3(.6,.55,.72),dusk),clamp(fo,0.,1.)*.85);
   c=mix(c,sky(normalize(vec3(-V.x,.004,-V.z))),smoothstep(120.,390.,D)*.85);
   gl_FragColor=vec4(c,smoothstep(-.9,2.2,d)*.35+.62);}`});
  const o=new T.Mesh(new T.CircleGeometry(398,64),m);o.rotation.x=-Math.PI/2;o.position.y=.02;scene.add(o);return o;
}
function speckle(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#f4f0ea';x.fillRect(0,0,256,256);
  for(let i=0;i<9000;i++){const v=rnd(195,255)|0;x.fillStyle=`rgba(${v},${v-8},${v-20},.6)`;x.fillRect(rnd(0,256),rnd(0,256),1.6,1.6)}
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(26,26);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
export function island(scene){
  const g=new T.PlaneGeometry(76,76,190,190);g.rotateX(-Math.PI/2);const p=g.attributes.position,col=[],a=new T.Color('#f3cf9b'),w=new T.Color('#bd8f68'),c=new T.Color();
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),d=shore(x,z);p.setY(i,ground(x,z));c.copy(w).lerp(a,T.MathUtils.smoothstep(d,-.5,3.2));col.push(c.r,c.g,c.b)}
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();
  const o=mesh(g,M('#fff',{vertexColors:true,map:speckle(),roughness:1}),0,0,0,scene);o.castShadow=false;
}
const leafMat=M('#6fae4a',{side:T.DoubleSide,roughness:.6}),leaf2=M('#4f9443',{side:T.DoubleSide,roughness:.6});
function frond(L,seed){ // سعفة بأوراق مقصوصة
  const v=[],ix=[],n=16;const at=u=>[0,Math.sin(u*2)*L*.2-u*u*L*.42,u*L*.9];
  const rib=u=>.05*(1-u)+.012;
  for(let i=0;i<n;i++){const u=i/n,u2=(i+.78)/n,a=at(u),b=at(u2),w=Math.sin(Math.min(1,u*1.05+.1)*Math.PI)**.6*L*.27,t=at(Math.min(1.08,u+.17));
    for(const s of[-1,1]){const k=v.length/3;v.push(...a,...b,s*w,t[1]-w*.35,t[2]);ix.push(k,k+1,k+2)}
    const k=v.length/3;v.push(-rib(u),a[1]+.01,a[2],rib(u),a[1]+.01,a[2],0,b[1]+.01,b[2]+.1);ix.push(k,k+1,k+2)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix);g.computeVertexNormals();return g}
export const crowns=[];
export function palm(scene,x,z,H,lean){
  const o=new T.Group();o.position.set(x,ground(x,z)-.15,z);o.rotation.y=lean;const gs=[],N=13;let tx=0;
  for(let i=0;i<N;i++){const u=i/N;tx=u*u*H*.24;const r=.27-.12*u;const g=new T.CylinderGeometry(r*1.12,r*.86,H/N*1.08,10);g.rotateZ(-u*.42);g.translate(tx,(u+.5/N)*H,0);gs.push(g)}
  mesh(mergeGeometries(gs),M('#b08a63'),0,0,0,o);
  const cr=new T.Group();cr.position.set(H*.225,H*.985,0);const A=[],B=[];
  for(let i=0;i<13;i++){const g=frond(rnd(2.7,3.5)*H/6.5);g.rotateX(i<8?rnd(-.05,.15):-rnd(.45,.75));g.rotateY(i<8?i/8*6.283+rnd(-.2,.2):i*1.26);(i%2?A:B).push(g)}
  mesh(mergeGeometries(A),leafMat,0,0,0,cr);mesh(mergeGeometries(B),leaf2,0,0,0,cr);
  const co=M('#6d452c');for(let i=0;i<4;i++)mesh(new T.SphereGeometry(.16,10,8),co,Math.cos(i*1.6)*.2,-.2,Math.sin(i*1.6)*.2,cr);
  o.add(cr);crowns.push(cr);scene.add(o);
}
export function glowTex(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.3,'#ffffff88');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)}
export const glows=[];
function lantern(p,x,z,tex,y=ground(x,z)){
  const o=new T.Group();o.position.set(x,y,z);const m=M('#33251f',{metalness:.4,roughness:.5});
  mesh(new T.BoxGeometry(.34,.06,.34),m,0,.03,0,o);mesh(new T.BoxGeometry(.34,.05,.34),m,0,.56,0,o);mesh(new T.ConeGeometry(.25,.2,4).rotateY(Math.PI/4),m,0,.68,0,o);
  for(const a of[-1,1])for(const b of[-1,1])mesh(new T.BoxGeometry(.03,.5,.03),m,a*.145,.3,b*.145,o);
  mesh(new T.TorusGeometry(.09,.013,6,16),m,0,.83,0,o);mesh(new T.CylinderGeometry(.075,.075,.24,12),M('#fff0d0',{emissive:'#ffb060',emissiveIntensity:.6}),0,.18,0,o);
  const s=new T.Sprite(new T.SpriteMaterial({map:tex,color:'#ffa040',blending:T.AdditiveBlending,depthWrite:false,opacity:.7}));s.position.y=.36;s.scale.setScalar(1.2);o.add(s);glows.push(s);p.add(o)}
export function rose(r=.12){const gs=[];for(let i=0;i<9;i++){const g=new T.SphereGeometry(r*(i<4?.62:.7),7,5);g.scale(1,.75,.55);g.translate(0,0,r*(i<4?.3:.55));g.rotateY(i*2.4);g.translate(0,i<4?r*.25:0,0);gs.push(g)}return mergeGeometries(gs)}
export function decor(scene,tex){
  const wood=[M('#b9764a'),M('#a9683f'),M('#c58555')];
  const n=11,w=5.2/n;for(let i=0;i<n;i++)mesh(new T.BoxGeometry(w-.03,.09,5),wood[i%3],-2.6+w*(i+.5),DECK.y-.045,0,scene);
  mesh(new T.BoxGeometry(5.1,.2,4.9),M('#7d4b30'),0,DECK.y-.2,0,scene);
  // ممشى قماش
  const g=new T.PlaneGeometry(1.9,8.4,8,50).rotateX(-Math.PI/2);g.translate(0,0,4.4);const p=g.attributes.position;
  for(let i=0;i<p.count;i++)p.setY(i,floor(p.getX(i)*.5,p.getZ(i)-.05)+.035);g.computeVertexNormals();mesh(g,M('#fbe9d6',{side:T.DoubleSide}),0,0,0,scene).castShadow=false;
  // القوس والورد
  const pole=M('#e9d3b4'),z=-1.9,R=1.75,Y=2.15;for(const q of[-R,R])mesh(new T.CylinderGeometry(.07,.08,Y,10),pole,q,DECK.y+Y/2,z,scene);
  mesh(new T.TorusGeometry(R,.07,8,40,Math.PI),pole,0,DECK.y+Y,z,scene);
  const pt=u=>{const L=Y*2+Math.PI*R;let k=u*L;if(k<Y)return[-R,DECK.y+k];if(k>L-Y)return[R,DECK.y+L-k];const a=Math.PI-(k-Y)/R;return[Math.cos(a)*R,DECK.y+Y+Math.sin(a)*R]};
  const N=330,ro=new T.InstancedMesh(rose(.13),M('#fff',{roughness:.7}),N),lf=new T.InstancedMesh(new T.SphereGeometry(.12,6,4).scale(1,.25,.5),M('#fff'),N),d=new T.Object3D(),c=new T.Color(),pal=['#fff4ec','#ffd9d2','#f59aa0','#e8606f','#fbe3c4','#ffc4b8'];
  for(let i=0;i<N;i++)for(const [im,sp,r]of[[ro,.17,1],[lf,.24,0]]){const[x,y]=pt(rnd());d.position.set(x+rnd(-sp,sp),y+rnd(-sp,sp),z+rnd(-sp,sp));d.rotation.set(rnd(0,6),rnd(0,6),rnd(0,6));d.scale.setScalar(rnd(.6,1.25));d.updateMatrix();im.setMatrixAt(i,d.matrix);im.setColorAt(i,c.set(r?pal[rnd(0,6)|0]:rnd()<.5?'#7fa35c':'#5c8a4e'))}
  ro.castShadow=lf.castShadow=true;ro.frustumCulled=lf.frustumCulled=false;scene.add(ro,lf);
  // بتلات على الأرض
  const pe=new T.InstancedMesh(new T.CircleGeometry(.06,6).scale(1,.7,1).rotateX(-Math.PI/2),M('#fff',{side:T.DoubleSide}),420);
  for(let i=0;i<420;i++){const z=rnd(-2.2,9),x=rnd(-1,1)*rnd(.6,2);d.position.set(x,floor(x,z)+.055,z);d.rotation.set(rnd(-.2,.2),rnd(0,6),rnd(-.2,.2));d.scale.setScalar(rnd(.7,1.4));d.updateMatrix();pe.setMatrixAt(i,d.matrix);pe.setColorAt(i,c.set(pal[rnd(1,6)|0]))}pe.receiveShadow=true;pe.frustumCulled=false;scene.add(pe);
  for(const z of[3.4,5.6,7.9])for(const x of[-1.45,1.45])lantern(scene,x,z,tex);lantern(scene,-2.25,2.1,tex,DECK.y);lantern(scene,2.25,2.1,tex,DECK.y);
  // الطاولة والرسالة
  const t=new T.Group();t.position.set(1.05,DECK.y,-.5);mesh(new T.CylinderGeometry(.42,.42,.05,24),wood[0],0,.86,0,t);mesh(new T.CylinderGeometry(.06,.08,.86,10),wood[1],0,.43,0,t);mesh(new T.CylinderGeometry(.24,.28,.06,18),wood[1],0,.03,0,t);
  const env=mesh(new T.BoxGeometry(.34,.02,.24),M('#fff6e6'),.02,.9,.08,t);env.rotation.y=.25;mesh(new T.CylinderGeometry(.03,.03,.012,14),M('#b93a43'),.02,.916,.08,t);
  mesh(new T.CylinderGeometry(.06,.045,.17,12),M('#f3e2d0'),-.2,.96,-.14,t);for(let i=0;i<6;i++)mesh(rose(.06),M(pal[i%4]),-.2+Math.cos(i)*.07,1.08+(i%3)*.03,-.14+Math.sin(i)*.07,t);scene.add(t);
}
export const BENCH={x:7.2,z:-14.6};
export function lounge(scene){
  const o=new T.Group(),y=ground(BENCH.x,BENCH.z);o.position.set(BENCH.x,y,BENCH.z);const w=M('#a86239'),w2=M('#bd7549');
  for(const k of[-.15,.15])mesh(new T.BoxGeometry(1.9,.07,.27),w2,0,.46,k,o);for(const k of[-.72,.72]){mesh(new T.BoxGeometry(.09,.46,.4),w,k,.2,0,o)}mesh(new T.BoxGeometry(1.4,.07,.07),w,0,.2,0,o);
  mesh(new T.CylinderGeometry(.045,.05,3,10),M('#f1ddc0'),0,1.5,.42,o);
  const N=8,A=[],B=[],V=[];for(let i=0;i<N;i++){const a=i/N*6.2832,g=new T.SphereGeometry(1.75,6,8,a,6.2832/N,0,1.12);g.scale(1,.62,1);(i%2?A:B).push(g);const v=new T.CylinderGeometry(1.6,1.63,.17,6,1,true,a+Math.PI/2,6.2832/N);void v}
  const top=new T.Group();top.position.set(0,2.02,.42);mesh(mergeGeometries(A),M('#ee7a58',{side:T.DoubleSide}),0,0,0,top);mesh(mergeGeometries(B),M('#fff1df',{side:T.DoubleSide}),0,0,0,top);mesh(new T.SphereGeometry(.07,10,8),M('#f1ddc0'),0,1.12,0,top);top.rotation.z=.06;o.add(top);scene.add(o);
}
export function rocks(scene){const m=M('#a08078',{flatShading:true});for(let i=0;i<16;i++){const a=rnd(0,6.28),r=rnd(20.5,25);const x=Math.cos(a)*r,z=Math.sin(a)*r;if(z<-12&&Math.abs(x)<9)continue;const k=mesh(new T.IcosahedronGeometry(rnd(.2,.75),1),m,x,ground(x,z),z,scene);k.scale.y=.6;k.rotation.set(rnd(0,3),rnd(0,3),0)}
  const gm=M('#8fae5a',{side:T.DoubleSide});for(let i=0;i<34;i++){const a=rnd(0,6.28),r=rnd(9,18),x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.abs(x)<3)continue;const gs=[];for(let j=0;j<9;j++){const h=rnd(.25,.6),g=new T.ConeGeometry(.022,h,3);g.translate(0,h/2,0);g.rotateX(rnd(.1,.6));g.rotateY(j*.7);gs.push(g)}mesh(mergeGeometries(gs),gm,x,ground(x,z)-.02,z,scene)}}

export function plane(text){
  const o=new T.Group(),w=M('#fff3e2',{roughness:.5}),r=M('#e2614e',{roughness:.5}),k=M('#3d2b33');
  const b=mesh(new T.CapsuleGeometry(.62,3,6,18).rotateZ(Math.PI/2),w,0,0,0,o);b.scale.set(1,1.05,.95);
  const tail=mesh(new T.ConeGeometry(.55,2.6,16).rotateZ(Math.PI/2),w,-2.9,.12,0,o);void tail;
  mesh(new T.CylinderGeometry(.63,.55,.6,18).rotateZ(-Math.PI/2),r,1.95,0,0,o);mesh(new T.BoxGeometry(1.5,.62,.98),M('#7fa6b8',{roughness:.2,metalness:.3}),.35,.62,0,o);
  mesh(new T.BoxGeometry(1.35,.12,9),w,.4,1.02,0,o);for(const s of[-1,1]){mesh(new T.BoxGeometry(1.37,.14,1.4),r,.4,1.02,s*3.85,o);const q=mesh(new T.CylinderGeometry(.04,.04,2.2,6),k,.4,.45,s*1.35,o);q.rotation.x=s*.95;mesh(new T.CylinderGeometry(.24,.24,.14,16).rotateX(Math.PI/2),k,.8,-1,s*.65,o);mesh(new T.CylinderGeometry(.04,.04,.6,6),k,.8,-.7,s*.6,o)}
  mesh(new T.BoxGeometry(.8,.08,2.8),r,-3.7,.2,0,o);const f=mesh(new T.BoxGeometry(.85,1.2,.09),r,-3.75,.75,0,o);f.rotation.z=.25;
  mesh(new T.SphereGeometry(.2,12,10),k,2.35,0,0,o);const prop=mesh(new T.BoxGeometry(.05,2.1,.15),k,2.45,0,0,o);
  const c=document.createElement('canvas');c.width=2048;c.height=400;const x=c.getContext('2d');x.fillStyle='#fff4df';x.fillRect(0,0,2048,400);x.strokeStyle='#c9474d';x.lineWidth=8;x.strokeRect(26,26,1996,348);
  x.direction='rtl';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#5a2534';let fs=210;do{x.font=`700 ${fs}px "Aref Ruqaa"`;fs-=6}while(x.measureText(text).width>1720);x.fillText(text,1024,190);
  x.fillStyle='#d9444f';for(const h of[90,1870]){x.save();x.translate(h,130);x.scale(4,4);x.fill(new Path2D('M11 32C-4 20-1 8 6 8c4 0 5 4 5 4s1-4 5-4c7 0 10 12-5 24z'));x.restore()}
  const W=13.5,H=2.64,g=new T.PlaneGeometry(W,H,48,2);const ban=[];
  for(const back of[0,1]){const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(back){t.wrapS=T.RepeatWrapping;t.repeat.x=-1;t.offset.x=1}
    const q=new T.Mesh(g,new T.MeshStandardMaterial({map:t,side:back?T.BackSide:T.FrontSide,emissive:'#fff',emissiveMap:t,emissiveIntensity:.38,roughness:1}));q.position.set(-6.2-W/2,-.1,0);o.add(q);ban.push(q)}
  for(const s of[-1,1]){const l=new T.Mesh(new T.CylinderGeometry(.018,.018,2.6,4),k);l.position.set(-5.1,.1+s*.6,0);l.rotation.z=Math.PI/2+s*.5;o.add(l)}
  const base=g.attributes.position.array.slice();
  return{o,update(t){prop.rotation.x=t*38;const p=g.attributes.position;for(let i=0;i<p.count;i++){const X=base[i*3],k=(W/2-X)/W;p.setZ(i,Math.sin(X*.95+t*4)*.34*k);p.setY(i,base[i*3+1]+Math.sin(X*.6+t*3)*.12*k)}p.needsUpdate=true;g.computeVertexNormals()}};
}
export function birds(scene){const m=new T.MeshBasicMaterial({color:'#5a3c58',side:T.DoubleSide}),a=[];for(let i=0;i<9;i++){const o=new T.Group(),w=[-1,1].map(s=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,-.22,0,0,.22,s*1.2,.1,.05],3));const q=new T.Mesh(g,m);o.add(q);return q});scene.add(o);a.push({o,w,k:rnd(0,6),x:rnd(-9,9),z:rnd(-6,6)})}
  return t=>a.forEach((b,i)=>{const u=t*.07;b.o.position.set(Math.sin(u)*70+b.x,24+Math.sin(t*.4+b.k)*1.5+i*.5,-70+Math.cos(u)*22+b.z);b.o.rotation.y=u+Math.PI/2;const f=Math.sin(t*6+b.k)*.5;b.w[0].rotation.z=-f;b.w[1].rotation.z=f})}
