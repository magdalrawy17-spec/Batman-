import * as T from 'three';
import {mesh,mat as M} from './world.js';
const lathe=(p,n=20)=>new T.LatheGeometry(p.map(a=>new T.Vector2(...a)),n);
const J=(p,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
const P={ // زوايا المفاصل لكل وضعية
  stand:{},
  sit:{y:-.4,lL:-1.5,rL:-1.5,lK:1.45,rK:1.45,lA:-.55,rA:-.55,lE:-.75,rE:-.75},
  kneel:{y:-.45,lL:-1.52,rL:.05,lK:1.52,rK:1.52,lA:-.95,rA:-.95,lE:-.75,rE:-.75,h:-.22,az:-.16},
  shy:{lA:-.75,rA:-.75,lE:-1.75,rE:-1.75,az:-.28,h:.1},
};
export class Person{
  constructor({girl,hijab}){
    this.root=new T.Group();this.v=0;this.ph=0;this.pose='stand';this.c={y:0,lL:0,rL:0,lK:0,rK:0,lA:0,rA:0,lE:0,rE:0,h:0,az:0,t:0,hy:0};this.wave=0;
    const skin=M('#eab892',{roughness:.7}),hair=M(girl?'#4a2a22':'#231a1c',{roughness:.6}),top=M(girl?'#fff3e6':'#f6ead8'),leg=M(girl?'#efdcc8':'#4a3a44'),shoe=M(girl?'#d98c7e':'#6d432f'),dark=M('#2b1a1c',{roughness:.3});
    const b=this.b=J(this.root,0,.92,0),up=this.up=J(b,0,0,0);
    // الجذع
    mesh(lathe(girl?[[.001,-.1],[.17,-.1],[.155,.08],[.125,.2],[.15,.36],[.155,.45],[.1,.53],[.05,.56],[.001,.56]]:[[.001,-.1],[.17,-.1],[.17,.1],[.185,.34],[.185,.45],[.11,.54],[.055,.57],[.001,.57]]),top,0,0,0,up).scale.z=.72;
    if(girl){this.sk=mesh(lathe([[.126,.2],[.17,.06],[.215,-.12],[.25,-.3],[.24,-.3],[.16,.05]],24),top,0,0,0,b);this.sk.scale.z=.85;mesh(new T.TorusGeometry(.128,.018,8,24).rotateX(Math.PI/2),M('#e58f86'),0,.2,0,up).scale.z=.74}
    else{const v=M('#7a4b3a');mesh(lathe([[.176,-.08],[.178,.1],[.193,.34],[.192,.44],[.13,.53]],20),v,0,0,0,up).scale.z=.73;mesh(new T.BoxGeometry(.085,.42,.02),top,0,.27,.137,up);mesh(new T.CylinderGeometry(.174,.174,.05,20),dark,0,-.07,0,up).scale.z=.74}
    mesh(new T.CylinderGeometry(.052,.06,.13,12),skin,0,.6,0,up);
    // الراس
    const h=this.h=J(up,0,.66,0);mesh(new T.SphereGeometry(.185,28,22),skin,0,.15,0,h).scale.set(.95,1.06,.95);
    if(!(girl&&hijab))for(const s of[-1,1])mesh(new T.SphereGeometry(.04,10,8),skin,s*.176,.13,0,h).scale.set(.5,1,.8);
    const eye=new T.SphereGeometry(.026,12,10);this.eyes=[-1,1].map(s=>{const g=J(h,s*.066,.15,.163);mesh(eye,dark,0,0,0,g).scale.set(.85,1.25,.55);mesh(new T.SphereGeometry(.007,6,5),new T.MeshBasicMaterial({color:'#fff'}),.007,.013,.014,g);
      const br=mesh(new T.CapsuleGeometry(.007,.045,3,6).rotateZ(Math.PI/2),hair,s*.068,.213,.16,h);br.rotation.z=-s*.14;
      if(girl){const la=mesh(new T.CapsuleGeometry(.005,.045,3,6).rotateZ(Math.PI/2),dark,s*.004,.03,.004,g);la.rotation.z=-s*.16}
      const c=mesh(new T.CircleGeometry(.03,14),new T.MeshBasicMaterial({color:'#f08a7a',transparent:true,opacity:.42,depthWrite:false}),s*.1,.096,.158,h);c.rotation.y=s*.6;c.castShadow=false;return g});
    mesh(new T.SphereGeometry(.017,10,8),skin,0,.112,.182,h);
    const sm=mesh(new T.TorusGeometry(.032,.0055,6,14,Math.PI),M('#b5493f'),0,.083,.164,h);sm.rotation.set(-.2,0,Math.PI);
    if(girl&&hijab){const s=M('#e7a79c',{side:T.DoubleSide,roughness:.95});const g=new T.SphereGeometry(.215,28,20,0,Math.PI*2,0,Math.PI);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=Math.hypot(x/.137,(y+.005)/.165);if(z>0&&r<1.02)p.setZ(i,-.05)}g.computeVertexNormals();mesh(g,s,0,.15,-.012,h);mesh(lathe([[.13,.04],[.17,-.02],[.21,-.13],[.2,-.2],[.12,-.19]]),s,0,0,0,h).scale.z=.85}
    else if(girl){mesh(new T.SphereGeometry(.205,26,18,0,6.2832,0,1.75).rotateX(-.55),hair,0,.165,-.012,h);const L=this.hair=J(h,0,.14,-.08);
      const g=new T.SphereGeometry(1,22,18);g.scale(.195,.38,.115);g.translate(0,-.24,-.03);mesh(g,hair,0,0,0,L);for(const s of[-1,1]){const k=mesh(new T.CapsuleGeometry(.042,.3,4,10),hair,s*.165,-.12,.075,L);k.rotation.z=-s*.08}
      const fl=M('#ffd9d2');for(let i=0;i<5;i++)mesh(new T.SphereGeometry(.022,8,6),fl,.165+Math.cos(i*1.257)*.012,.25+Math.sin(i*1.257)*.03,.07+Math.cos(i*1.257)*.03,h)}
    else{mesh(new T.SphereGeometry(.2,24,18,0,6.2832,0,1.6).rotateX(-.48),hair,0,.165,-.01,h);for(let i=0;i<20;i++){const a=i*2.4,r=.17*Math.sqrt(i/20),c=mesh(new T.SphereGeometry(.062,9,7),hair,Math.cos(a)*r,.325-r*r*3.2,Math.sin(a)*r-.005,h);c.scale.y=.75}}
    // الأطراف
    const limb=(p,x,y,r1,r2,L,m1,m2,end)=>{const a=J(p,x,y,0);mesh(new T.CapsuleGeometry(r1,L-r1,5,12),m1,0,-L/2,0,a);const e=J(a,0,-L,0);mesh(new T.CapsuleGeometry(r2,L-r2,5,12),m2,0,-L/2,0,e);end(e,L);return[a,e]};
    const foot=(e,L)=>{const f=mesh(new T.SphereGeometry(.075,14,10),shoe,0,-L-.03,.045,e);f.scale.set(.8,.6,1.5)};
    [this.lL,this.lK]=limb(b,.09,-.06,girl?.075:.08,girl?.075:.068,.4,leg,leg,foot);[this.rL,this.rK]=limb(b,-.09,-.06,girl?.075:.08,girl?.075:.068,.4,leg,leg,foot);
    const hand=(e,L)=>mesh(new T.SphereGeometry(.045,12,10),skin,0,-L-.01,0,e);const W=girl?.165:.205;
    [this.lA,this.lE]=limb(up,W,.46,.05,.042,.25,top,girl?top:skin,hand);[this.rA,this.rE]=limb(up,-W,.46,.05,.042,.25,top,girl?top:skin,hand);
    if(!girl){const r=this.ring=J(up,0,.13,.42);const bx=M('#8f2434',{roughness:.6});mesh(new T.BoxGeometry(.12,.05,.1),bx,0,0,0,r);const lid=mesh(new T.BoxGeometry(.12,.03,.1),bx,0,.065,-.06,r);lid.rotation.x=-1.2;mesh(new T.TorusGeometry(.026,.006,8,20),M('#ffd36b',{metalness:.7,roughness:.25,emissive:'#7a4a10'}),0,.045,0,r);mesh(new T.OctahedronGeometry(.017),M('#fff',{emissive:'#cfe8ff',emissiveIntensity:.9}),0,.08,0,r);r.visible=false}
  }
  update(dt,t){
    const m=Math.min(1,this.v/2.4),run=this.v;this.ph+=run*dt*2.75;const g={y:0,lL:0,rL:0,lK:0,rK:0,lA:0,rA:0,lE:-.15,rE:-.15,h:0,az:.09,t:0,...P[this.pose]};
    if(m>.02){const s=Math.sin(this.ph),c=Math.cos(this.ph);Object.assign(g,{lL:-s*.62*m,rL:s*.62*m,lK:Math.max(0,c)*1*m+.06,rK:Math.max(0,-c)*1*m+.06,lA:s*.6*m,rA:-s*.6*m,lE:-.4,rE:-.4,y:-.03*m+Math.abs(c)*.045*m,t:.07*m})}
    if(this.wave>0){this.wave-=dt;g.rA=-2.7;g.rE=-.45+Math.sin(t*9)*.35}
    const k=1-Math.exp(-dt*(m>.02?20:7)),c=this.c;for(const n in g)c[n]+=(g[n]-c[n])*k;
    const br=Math.sin(t*1.9+(this.ring?1:0))*.008;this.b.position.y=.92+c.y;this.up.position.y=br;this.up.rotation.x=c.t;this.h.rotation.x=c.h;this.h.rotation.y=c.hy;
    for(const n of['lL','rL','lK','rK','lA','rA','lE','rE'])this[n].rotation.x=c[n];this.lA.rotation.z=c.az;this.rA.rotation.z=-c.az;
    if(this.sk){this.sk.rotation.x=0;const s=this.pose==='sit'?1:0;this.sk.scale.y+=((s?.45:1)-this.sk.scale.y)*k;this.sk.position.y=(1-this.sk.scale.y)*.2}
    if(this.hair)this.hair.rotation.x=.12*m+Math.sin(t*1.7)*.025;
    const bl=(t+(this.ring?1.3:0))%3.7<.12?.1:1;this.eyes.forEach(e=>e.scale.y=bl);
  }
}
