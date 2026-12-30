import * as T from 'three';
import {mesh,mat as M} from './world.js';
const lathe=(p,n=20)=>new T.LatheGeometry(p.map(a=>new T.Vector2(...a)),n);
const J=(p,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
function stripes(rep){const c=document.createElement('canvas');c.width=512;c.height=8;const x=c.getContext('2d');x.fillStyle='#74aef0';x.fillRect(0,0,512,8);x.fillStyle='#ffffff';for(let i=0;i<32;i++)x.fillRect(i*16,0,4.5,8);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;t.repeat.x=rep;t.anisotropy=8;return M('#fff',{map:t,side:T.DoubleSide,roughness:.95})}
export function goldBar(k,txt){const s=new T.Shape(),w=.3*k;s.moveTo(-w*.5,0);s.lineTo(w*.5,0);s.lineTo(w*.36,.2*k);s.lineTo(-w*.36,.2*k);const L=.72*k,g=new T.ExtrudeGeometry(s,{depth:L,bevelSize:.012,bevelThickness:.012,bevelSegments:2}).translate(0,0,-L/2).rotateY(Math.PI/2);
  const o=new T.Group();mesh(g,M('#ffc53d',{metalness:.45,roughness:.28,emissive:'#b06a00',emissiveIntensity:.42}),0,0,0,o);
  if(txt){const c=document.createElement('canvas');c.width=512;c.height=140;const x=c.getContext('2d');x.font='700 104px "Aref Ruqaa"';x.textAlign='center';x.textBaseline='middle';x.direction='rtl';x.fillStyle='#7a4300';x.fillText('١ كيلو',256,62);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const p=new T.Mesh(new T.PlaneGeometry(.62*k,.17*k),new T.MeshBasicMaterial({map:t,transparent:true}));p.position.set(0,.1*k,.145*k);p.rotation.x=-.21;o.add(p)}
  return o}
export function weddingRing(r){const o=new T.Group();mesh(new T.TorusGeometry(r,r*.17,10,30).rotateX(Math.PI/2),M('#ffd36b',{metalness:.6,roughness:.25,emissive:'#a86a10',emissiveIntensity:.6}),0,0,0,o);mesh(new T.OctahedronGeometry(r*.42),M('#fff',{emissive:'#dff0ff',emissiveIntensity:1}),0,0,r*1.25,o);return o}
const P={ // زوايا المفاصل لكل وضعية
  stand:{},
  sit:{y:-.4,lL:-1.5,rL:-1.5,lK:1.45,rK:1.45,lA:-.55,rA:-.55,lE:-.75,rE:-.75},
  kneel:{y:-.45,lL:-1.52,rL:.05,lK:1.52,rK:1.52,lA:-.95,rA:-.95,lE:-.75,rE:-.75,h:-.22,az:-.2,azr:-.2},
  shy:{lA:-.75,lE:-2,az:-.3,h:.1},
  give:{lA:-1.12,lE:-.2,az:-.2,h:.16},
  hold:{lA:-1.05,rA:-1.05,lE:-.35,rE:-.35,az:.06,azr:.06,h:.06},
  hug:{lA:-1.42,rA:-1.42,lE:-.25,rE:-.25,az:-.04,azr:-.04,h:-.06},
  lift:{lA:-2.98,rA:-2.98,lE:-.06,rE:-.06,az:0,azr:0,h:-.12},
};
export class Person{
  constructor({girl,hijab}){
    this.root=new T.Group();this.v=0;this.ph=0;this.pose='stand';this.c={y:0,lL:0,rL:0,lK:0,rK:0,lA:0,rA:0,lE:0,rE:0,h:0,az:0,azr:0,t:0,hy:0};this.wave=0;
    const skin=M('#eab892',{roughness:.7}),hair=M(girl?'#4a2a22':'#231a1c',{roughness:.6}),black=M('#1f1d24',{roughness:.9}),top=girl?stripes(1):black,leg=girl?M('#7fb0c4',{roughness:.95}):M('#26242c',{roughness:.95}),shoe=M('#f3ece4'),dark=M('#2b1a1c',{roughness:.3}),white=M('#f4f1ec');
    const b=this.b=J(this.root,0,.92,0),up=this.up=J(b,0,0,0);
    // الجذع
    if(girl){ // قميص واسع مقلّم
      mesh(lathe([[.001,-.1],[.19,-.1],[.186,.1],[.178,.3],[.172,.42],[.115,.52],[.06,.56],[.001,.56]],28),top,0,0,0,up).scale.z=.76;
      this.sk=mesh(lathe([[.186,.1],[.196,-.05],[.212,-.24],[.205,-.24],[.17,.02]],28),top,0,0,0,b);this.sk.scale.z=.8;
      mesh(new T.BoxGeometry(.035,.36,.008),M('#93c0f2'),0,.2,.141,up).rotation.x=-.02;for(let i=0;i<4;i++)mesh(new T.SphereGeometry(.009,8,6),white,0,.06+i*.1,.147,up);
      for(const k of[-1,1]){const c=mesh(new T.BoxGeometry(.1,.045,.012),M('#93c0f2'),k*.055,.505,.092,up);c.rotation.set(-.75,k*.35,k*.45)}
    }else{ // تيشيرت أسود على جسم رياضي
      mesh(lathe([[.001,-.1],[.168,-.1],[.168,.06],[.19,.2],[.232,.36],[.225,.44],[.14,.53],[.075,.565],[.001,.57]],28),top,0,0,0,up).scale.z=.7;
      for(const k of[-1,1]){mesh(new T.SphereGeometry(.1,18,14),top,k*.093,.365,.098,up).scale.set(1,.78,.62);mesh(new T.SphereGeometry(.085,14,10),top,k*.1,.505,-.02,up).scale.set(1.25,.5,.8)}
      mesh(new T.TorusGeometry(.076,.012,8,24).rotateX(Math.PI/2),top,0,.565,0,up);
    }
    mesh(new T.CylinderGeometry(girl?.052:.066,girl?.06:.078,.13,14),skin,0,.6,0,up);
    // الراس
    const h=this.h=J(up,0,.66,0);mesh(new T.SphereGeometry(.185,28,22),skin,0,.15,0,h).scale.set(.95,1.06,.95);
    if(!(girl&&hijab))for(const s of[-1,1])mesh(new T.SphereGeometry(.04,10,8),skin,s*.176,.13,0,h).scale.set(.5,1,.8);
    const eye=new T.SphereGeometry(.026,12,10);this.eyes=[-1,1].map(s=>{const g=J(h,s*.066,.15,.163);mesh(eye,dark,0,0,0,g).scale.set(.85,1.25,.55);mesh(new T.SphereGeometry(.007,6,5),new T.MeshBasicMaterial({color:'#fff'}),.007,.013,.014,g);
      const br=mesh(new T.CapsuleGeometry(.007,.045,3,6).rotateZ(Math.PI/2),hair,s*.068,.213,.16,h);br.rotation.z=-s*(girl?.03:.1);
      if(girl){const la=mesh(new T.CapsuleGeometry(.005,.045,3,6).rotateZ(Math.PI/2),dark,s*.004,.03,.004,g);la.rotation.z=s*.05}
      const c=mesh(new T.CircleGeometry(.03,14),new T.MeshBasicMaterial({color:'#f08a7a',transparent:true,opacity:.42,depthWrite:false}),s*.1,.096,.158,h);c.rotation.y=s*.6;c.castShadow=false;return g});
    mesh(new T.SphereGeometry(.017,10,8),skin,0,.112,.182,h);
    const sm=mesh(new T.TorusGeometry(.032,.0055,6,14,Math.PI),M('#b5493f'),0,.083,.164,h);sm.rotation.set(-.2,0,Math.PI);
    if(girl&&hijab){const s=black;const g=new T.SphereGeometry(.203,40,28,0,Math.PI*2,.8,Math.PI-.8).rotateX(Math.PI/2);g.scale(.98,1.08,1);mesh(g,s,0,.15,-.012,h);
      mesh(new T.TorusGeometry(.1456,.013,10,44).scale(.98,1.08,1),s,0,.15,.129,h);mesh(lathe([[.13,.05],[.128,0],[.098,-.06],[.1,-.13],[.05,-.15]],28),s,0,0,0,h);
      const f=mesh(new T.TorusGeometry(.108,.014,8,30).rotateX(Math.PI/2),s,0,-.045,0,h);f.rotation.set(.16,0,.22);this.h.position.z=.005}
    else if(girl){mesh(new T.SphereGeometry(.205,26,18,0,6.2832,0,1.75).rotateX(-.55),hair,0,.165,-.012,h);const L=this.hair=J(h,0,.14,-.08);
      const g=new T.SphereGeometry(1,22,18);g.scale(.195,.38,.115);g.translate(0,-.24,-.03);mesh(g,hair,0,0,0,L);for(const s of[-1,1]){const k=mesh(new T.CapsuleGeometry(.042,.3,4,10),hair,s*.165,-.12,.075,L);k.rotation.z=-s*.08}
      const fl=M('#ffd9d2');for(let i=0;i<5;i++)mesh(new T.SphereGeometry(.022,8,6),fl,.165+Math.cos(i*1.257)*.012,.25+Math.sin(i*1.257)*.03,.07+Math.cos(i*1.257)*.03,h)}
    else{mesh(new T.SphereGeometry(.2,24,18,0,6.2832,0,1.6).rotateX(-.48),hair,0,.165,-.01,h);for(let i=0;i<20;i++){const a=i*2.4,r=.17*Math.sqrt(i/20),c=mesh(new T.SphereGeometry(.062,9,7),hair,Math.cos(a)*r,.325-r*r*3.2,Math.sin(a)*r-.005,h);c.scale.y=.75}}
    // الأطراف
    const limb=(p,x,y,r1,r2,L,m1,m2,end)=>{const a=J(p,x,y,0);mesh(new T.CapsuleGeometry(r1,L-r1,6,16),m1,0,-L/2,0,a);const e=J(a,0,-L,0);mesh(new T.CapsuleGeometry(r2,L-r2,6,16),m2,0,-L/2,0,e);end(e,L,a);return[a,e]};
    const foot=(e,L)=>{const f=mesh(new T.SphereGeometry(.075,14,10),shoe,0,-L-.03,.045,e);f.scale.set(girl?.8:.92,.62,1.55);
      if(girl)mesh(new T.CylinderGeometry(.094,.112,.34,18,1,true),leg,0,-L+.12,0,e).material.side=T.DoubleSide;else mesh(new T.CylinderGeometry(.062,.058,.05,16),leg,0,-L+.03,0,e)};
    [this.lL,this.lK]=limb(b,.095,-.06,girl?.096:.1,girl?.092:.08,.4,leg,leg,foot);[this.rL,this.rK]=limb(b,-.095,-.06,girl?.096:.1,girl?.092:.08,.4,leg,leg,foot);
    const W=girl?.185:.262,sl=girl?stripes(.45):null;
    const hand=(e,L,a)=>{mesh(new T.SphereGeometry(girl?.043:.054,12,10),skin,0,-L-.02,0,e);
      if(girl){mesh(new T.CylinderGeometry(.062,.06,.075,18),sl,0,-L+.055,0,e);mesh(new T.TorusGeometry(.034,.004,6,18).rotateX(Math.PI/2),M('#e9e9ee',{metalness:.6,roughness:.3}),0,-L-.045,0,e)}
      else{mesh(new T.SphereGeometry(.092,18,14),top,0,-.015,0,a).scale.set(1,1.05,1.02);mesh(new T.CylinderGeometry(.09,.089,.13,18),top,0,-.075,0,a);mesh(new T.SphereGeometry(.071,16,12),skin,0,-.165,.022,a).scale.set(.95,1.25,1);mesh(new T.SphereGeometry(.063,14,10),skin,0,-.07,0,e).scale.set(1,1.4,1)}};
    [this.lA,this.lE]=limb(up,W,.46,girl?.062:.072,girl?.054:.05,.25,girl?sl:skin,girl?sl:skin,hand);[this.rA,this.rE]=limb(up,-W,.46,girl?.062:.072,girl?.054:.05,.25,girl?sl:skin,girl?sl:skin,hand);
    if(girl){ // الجنطة الكريمي
      const g=this.bag=J(this.rE,0,-.28,0),cr=M('#efe6d2',{roughness:.55}),mt=M('#4a4240',{metalness:.6,roughness:.35});const sh=new T.Shape();sh.moveTo(-.13,0);sh.quadraticCurveTo(0,-.07,.13,0);sh.quadraticCurveTo(.16,-.15,.05,-.17);sh.lineTo(-.05,-.17);sh.quadraticCurveTo(-.16,-.15,-.13,0);
      const bd=mesh(new T.ExtrudeGeometry(sh,{depth:.045,bevelSize:.012,bevelThickness:.012,bevelSegments:3,curveSegments:14}),cr,0,-.16,-.022,g);void bd;
      mesh(new T.TorusGeometry(.125,.009,8,28,Math.PI).scale(1,1.3,1),cr,0,-.16,0,g);for(const k of[-1,1]){mesh(new T.BoxGeometry(.05,.08,.008),cr,0,-.215,k*.038,g);const u=mesh(new T.TorusGeometry(.022,.006,6,16,Math.PI),mt,0,-.258,k*.043,g);u.rotation.z=Math.PI}
      g.rotation.order='YXZ'
      const w=this.worn=weddingRing(.036);w.position.set(0,-.27,0);this.lE.add(w);w.visible=false}
    if(!girl){const r=this.ring=J(up,0,.13,.42);const bx=M('#8f2434',{roughness:.6});mesh(new T.BoxGeometry(.12,.05,.1),bx,0,0,0,r);const lid=mesh(new T.BoxGeometry(.12,.03,.1),bx,0,.065,-.06,r);lid.rotation.x=-1.2;mesh(new T.TorusGeometry(.026,.006,8,20),M('#ffd36b',{metalness:.7,roughness:.25,emissive:'#7a4a10'}),0,.045,0,r);mesh(new T.OctahedronGeometry(.017),M('#fff',{emissive:'#cfe8ff',emissiveIntensity:.9}),0,.08,0,r);r.visible=false;
      const G=this.gold=goldBar(1,true);G.position.set(0,1.1,.02);up.add(G);G.visible=false}
  }
  update(dt,t){
    const m=Math.min(1,this.v/2.4),run=this.v;this.ph+=run*dt*2.75;const g={y:0,lL:0,rL:0,lK:0,rK:0,lA:0,rA:0,lE:-.15,rE:-.15,h:0,az:this.ring?.16:.1,azr:this.ring?.16:.1,t:0,...P[this.pose]};
    if(m>.02){const s=Math.sin(this.ph),c=Math.cos(this.ph);Object.assign(g,{lL:-s*.62*m,rL:s*.62*m,lK:Math.max(0,c)*1*m+.06,rK:Math.max(0,-c)*1*m+.06,lA:s*.6*m,rA:-s*.6*m,lE:-.4,rE:-.4,y:-.03*m+Math.abs(c)*.045*m,t:.07*m})}
    if(this.wave>0){this.wave-=dt;g.rA=-2.7;g.rE=-.45+Math.sin(t*9)*.35}
    const k=1-Math.exp(-dt*(m>.02?20:7)),c=this.c;for(const n in g)c[n]+=(g[n]-c[n])*k;
    const br=Math.sin(t*1.9+(this.ring?1:0))*.008;this.b.position.y=.92+c.y;this.up.position.y=br;this.up.rotation.x=c.t;this.h.rotation.x=c.h;this.h.rotation.y=c.hy;
    for(const n of['lL','rL','lK','rK','lA','rA','lE','rE'])this[n].rotation.x=c[n];this.lA.rotation.z=c.az;this.rA.rotation.z=-c.azr;
    if(this.sk){this.sk.rotation.x=0;const s=this.pose==='sit'?1:0;this.sk.scale.y+=((s?.45:1)-this.sk.scale.y)*k;this.sk.position.y=(1-this.sk.scale.y)*.2}
    if(this.hair)this.hair.rotation.x=.12*m+Math.sin(t*1.7)*.025;
    if(this.bag){this.bag.visible=!['sit','hug'].includes(this.pose);this.bag.rotation.set(-(c.rA+c.rE+c.t)+Math.sin(this.ph)*.12*m,Math.PI/2,0)}
    const bl=(t+(this.ring?1.3:0))%3.7<.12?.1:1;this.eyes.forEach(e=>e.scale.y=bl);
  }
}
