import * as T from 'three';
import {mesh,mat as M} from './room.js';
const lathe=(p,n=32)=>new T.LatheGeometry(p.map(a=>new T.Vector2(...a)),n);
const J=(p,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
let sd=7;const R=()=>(sd=sd*16807%2147483647)/2147483647;
// خصلة شعر: أنبوب يضيق بنهايته
const tube=(pts,r0,r1,n=14)=>{const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),g=new T.TubeGeometry(c,n,1,7,false),a=g.attributes.position,v=new T.Vector3();for(let i=0;i<=n;i++){c.getPointAt(i/n,v);const u=i/n,r=(r0+(r1-r0)*u)*(1-.8*u**6);for(let j=0;j<=7;j++){const k=i*8+j;a.setXYZ(k,v.x+(a.getX(k)-v.x)*r,v.y+(a.getY(k)-v.y)*r,v.z+(a.getZ(k)-v.z)*r)}}g.computeVertexNormals();return g};
const P={stand:{},
  sit:{y:-.4,lL:-1.5,rL:-1.5,lK:1.45,rK:1.45,lA:-.5,rA:-.5,lE:-.6,rE:-.6},
  play:{y:-.4,lL:-1.5,rL:-1.5,lK:1.45,rK:1.45,lA:-.62,rA:-.62,lE:-.85,rE:-.85,az:.05,azr:.05,h:.2,t:.05},
  up:{lA:-2.75,rA:-2.75,lE:-.25,rE:-.25,az:.25,azr:.25},
  touch:{lA:-.95,lE:-1.75,az:-.25,h:.04}};
export class Person{
  constructor(girl){
    this.girl=girl;this.root=new T.Group();this.v=0;this.ph=0;this.pose='stand';this.look=0;this.hit=[0,0];this.c={y:0,lL:0,rL:0,lK:0,rK:0,lA:0,rA:0,lE:0,rE:0,h:0,az:0,azr:0,t:0,hy:0};
    const skin=M(girl?'#f0c4a2':'#d9a27c',{roughness:.62}),hair=new T.MeshPhysicalMaterial({color:'#0d0b0e',roughness:.42,sheen:.5,sheenColor:new T.Color('#4a4660'),sheenRoughness:.4}),wool=M('#5c1424',{roughness:1}),dress=new T.MeshPhysicalMaterial({color:'#f6f3ef',roughness:.55,sheen:.6,sheenColor:new T.Color('#dfe8ff'),side:T.DoubleSide}),fur=M('#ffffff',{roughness:1}),pants=M('#23222a',{roughness:.95}),shoe=M(girl?'#f3efe8':'#1d1310',{roughness:.35}),dark=M('#140d0f',{roughness:.2}),top=girl?dress:wool;
    const b=this.b=J(this.root,0,.92,0),up=this.up=J(b,0,0,0);
    if(girl){
      mesh(lathe([[.001,-.1],[.165,-.1],[.142,.06],[.15,.2],[.172,.33],[.168,.42],[.142,.475]]),top,0,0,0,up).scale.z=.74;
      mesh(lathe([[.142,.462],[.115,.515],[.062,.555],[.055,.58]]),skin,0,0,0,up).scale.z=.76;
      mesh(new T.TorusGeometry(.146,.014,10,40).rotateX(Math.PI/2),fur,0,.472,0,up).scale.z=.76;
      mesh(new T.TorusGeometry(.143,.009,8,40).rotateX(Math.PI/2),M('#d9c08a',{metalness:.7,roughness:.35}),0,.06,0,up).scale.z=.76;
      const folds=(pts,k,amp)=>{const g=lathe([...pts].reverse(),96),a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i),y=a.getY(i),an=Math.atan2(z,x),u=T.MathUtils.clamp((.05-y)/.9,0,1),s=1+Math.sin(an*k)*amp*u;a.setX(i,x*s);a.setZ(i,z*s)}g.computeVertexNormals();return g};
      // تنورة الوقفة، وتنورة الكعدة
      this.sk=J(b,0,0,0);mesh(folds([[.143,.07],[.19,-.08],[.235,-.3],[.285,-.6],[.335,-.86],[.32,-.87]],14,.055),top,0,0,0,this.sk).scale.z=.88;
      mesh(folds([[.335,-.85],[.352,-.865],[.335,-.885]],14,.055),fur,0,0,0,this.sk).scale.z=.88;
      this.ss=J(b,0,0,0);mesh(new T.SphereGeometry(1,28,20).scale(.225,.135,.33),top,0,-.035,.17,this.ss);mesh(folds([[.001,.05],[.12,.045],[.2,-.02],[.225,-.15],[.25,-.42]],12,.05),top,0,-.02,.33,this.ss).scale.z=.62;
      mesh(folds([[.248,-.41],[.262,-.425],[.248,-.44]],12,.05),fur,0,-.02,.33,this.ss).scale.z=.62;this.ss.visible=false;
    }else{
      const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#808080';x.fillRect(0,0,64,64);x.strokeStyle='#d0d0d0';x.lineWidth=3;for(let i=0;i<4;i++)for(let j=0;j<8;j++){x.beginPath();x.moveTo(i*16+2,j*8);x.lineTo(i*16+8,j*8+6);x.lineTo(i*16+14,j*8);x.stroke()}
      const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(9,7);wool.bumpMap=t;wool.bumpScale=2.5;
      mesh(lathe([[.001,-.11],[.172,-.11],[.176,.06],[.195,.2],[.232,.36],[.225,.44],[.14,.53],[.08,.56],[.001,.565]]),wool,0,0,0,up).scale.z=.72;for(const k of[-1,1])mesh(new T.SphereGeometry(.088,14,10),wool,k*.12,.485,-.01,up).scale.set(1.2,.55,.85);
      for(let i=0;i<3;i++)mesh(new T.TorusGeometry(.078-.002*i,.02,10,28).rotateX(Math.PI/2),wool,0,.565+i*.024,0,up);
    }
    mesh(new T.CylinderGeometry(girl?.05:.064,girl?.057:.075,.14,16),skin,0,.6,0,up);
    const h=this.h=J(up,0,.66,0);mesh(new T.SphereGeometry(.185,36,28),skin,0,.15,0,h).scale.set(.95,1.06,.95);
    for(const s of[-1,1])mesh(new T.SphereGeometry(.04,12,10),skin,s*.176,.13,0,h).scale.set(.5,1,.8);
    const wh=M('#fffaf4',{roughness:.3}),iris=M(girl?'#4a2a16':'#38200f',{roughness:.2});
    this.eyes=[-1,1].map(s=>{const g=J(h,s*.066,.148,.158);g.rotation.y=s*.3;mesh(new T.SphereGeometry(.029,16,12),wh,0,0,0,g).scale.set(1,.92,.45);mesh(new T.SphereGeometry(.0205,14,12),iris,-s*.003,0,.008,g).scale.set(1,1.08,.4);mesh(new T.SphereGeometry(.0125,12,10),dark,-s*.003,0,.0125,g).scale.set(1,1.08,.4);mesh(new T.SphereGeometry(.0055,6,5),new T.MeshBasicMaterial({color:'#fff'}),.005,.009,.018,g);
      const lid=mesh(new T.TorusGeometry(.0295,girl?.0048:.0032,6,18,Math.PI),dark,0,.001,.009,g);lid.scale.y=.95;if(girl)mesh(new T.CapsuleGeometry(.0032,.016,3,5),dark,s*.034,.009,.004,g).rotation.z=-s;
      mesh(new T.CapsuleGeometry(girl?.0055:.009,.046,4,8).rotateZ(Math.PI/2),hair,s*.069,girl?.2:.207,girl?.167:.164,h).rotation.set(-.2,s*.35,s*(girl?.1:-.06));
      const c=mesh(new T.CircleGeometry(.028,18),new T.MeshBasicMaterial({color:'#e8745f',transparent:true,opacity:girl?.32:.16,depthWrite:false}),s*.1,.098,.1435,h);c.rotation.y=s*.62;c.castShadow=false;return g});
    mesh(new T.SphereGeometry(girl?.0155:.02,12,10),skin,0,.112,.182,h).scale.set(1,1.1,1);
    const sm=mesh(new T.TorusGeometry(.03,girl?.0058:.0062,8,18,Math.PI),M(girl?'#b8323e':'#a8604f',{roughness:.4}),0,girl?.078:.077,girl?.166:.172,h);sm.rotation.set(-.2,0,Math.PI);sm.scale.y=.7;
    if(girl){ // شعر أسود طويل، فرق بالنص، لحد الخصر
      mesh(new T.SphereGeometry(.2,32,22,0,6.2832,0,1.62).rotateX(-.44),hair,0,.163,-.006,h);const L=this.hair=J(h,0,.16,-.03);
      mesh(new T.SphereGeometry(1,26,20).scale(.185,.36,.085),hair,0,-.22,-.115,L);
      for(let i=0;i<34;i++){const a=(i/33*2-1)*1.75,x=Math.sin(a)*.18,z=-Math.cos(a)*.155,l=.62+R()*.1,w=(R()-.5)*.04;mesh(tube([[x*.62,.15,z*.55],[x*1.03,.03,z],[x*1.12+w,-.2,z-.02],[x-w,-.42,z-.015-R()*.03],[x*.86+w,-l,z*.95-.01]],.026,.02),hair,0,0,0,L)}
      for(const s of[-1,1])for(let i=0;i<5;i++)mesh(tube([[s*.004,.176-i*.016,.075+i*.014],[s*(.085+i*.008),.118-i*.006,.176-i*.026],[s*(.172+i*.005),.015,.102-i*.03],[s*.196,-.16,.055-i*.028],[s*(.168-i*.004),-.36,.075-i*.03],[s*.15,-.5-R()*.08,.06-i*.026]],.019,.02,22),hair,0,0,0,L);
    }else{ // كيرلي + لحية مرتبة
      mesh(new T.SphereGeometry(.196,28,20,0,6.2832,0,1.62).rotateX(-.5),hair,0,.165,-.012,h);
      const curl=(x,y,z,r,k)=>{const n=new T.Vector3(x,y,z).normalize(),pts=[],q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),n),ph=R()*6;for(let j=0;j<9;j++){const a=ph+j*.95*k,v=new T.Vector3(Math.cos(a)*r,j*.0062,Math.sin(a)*r).applyQuaternion(q);pts.push([x+v.x,y+v.y,z+v.z])}mesh(tube(pts,.0135,.0105,20),hair,0,.165,-.008,h)};
      for(let i=0;i<120;i++){const y=1-i/120*1.32,a=i*2.39996,q=Math.sqrt(Math.max(0,1-y*y)),x=Math.cos(a)*q,z=Math.sin(a)*q;if(z>.42&&y<.52||Math.abs(x)>.8&&z>0&&y<.05)continue;curl(x*.19,y*.198,z*.19,.02+R()*.008,i%2?1:-1)}
      for(let i=0;i<7;i++)curl(-.1+i*.034,.135-Math.abs(i-3)*.004-R()*.012,.148-Math.abs(i-3)*.009,.02,i%2?1:-1);
      // لحية خفيفة: قشرة رقيقة بنقاط شعر قصيرة، حوافها تخف
      const bc=document.createElement('canvas');bc.width=1024;bc.height=512;const bx=bc.getContext('2d'),beard=(u,v)=>{const y=v,e=Math.abs(u);const jaw=T.MathUtils.smoothstep(y,.56+.05*Math.max(0,1-e/.35)-Math.max(0,e-.55)*.32,.66-Math.max(0,e-.55)*.3)*(1-T.MathUtils.smoothstep(e,1.42,1.62))*(1-T.MathUtils.smoothstep(y,.86,.95)),lip=e<.2&&y>.575&&y<.665?0:1,mus=Math.max(0,1-Math.abs(y-.578-e*.09)/.018)*(e<.3?1:0);return Math.max(jaw*lip,mus*.95)};
      for(let i=0;i<42000;i++){const u=(R()*2-1)*1.7,v=.4+R()*.56,k=beard(u,v);if(R()>k)continue;const x=(.25+u/6.2832)*1024,y=v*512;bx.strokeStyle=`rgba(18,13,14,${.3+R()*.4})`;bx.lineWidth=.9;bx.beginPath();bx.moveTo(x,y);bx.lineTo(x+(R()-.5)*2,y+2.6+R()*1.6);bx.stroke()}
      const bt=new T.CanvasTexture(bc);bt.colorSpace=T.SRGBColorSpace;bt.anisotropy=8;const g=new T.SphereGeometry(.1865,64,48);const B=mesh(g,M('#fff',{map:bt,transparent:true,depthWrite:false,roughness:1}),0,.15,0,h);B.scale.set(.953,1.063,.953);B.castShadow=false;
    }
    const limb=(p,x,y,r1,r2,L,m1,m2,end)=>{const a=J(p,x,y,0);mesh(new T.CapsuleGeometry(r1,L-r1,6,16),m1,0,-L/2,0,a);const e=J(a,0,-L,0);mesh(new T.CapsuleGeometry(r2,L-r2,6,16),m2,0,-L/2,0,e);end(e,L);return[a,e]};
    const foot=(e,L)=>{mesh(new T.SphereGeometry(.072,16,12),shoe,0,-L-.03,.045,e).scale.set(girl?.72:.92,.62,1.5);if(!girl)mesh(new T.CylinderGeometry(.07,.076,.1,16),pants,0,-L+.03,0,e)};
    const lm=girl?skin:pants;[this.lL,this.lK]=limb(b,.09,-.06,girl?.075:.098,girl?.055:.08,.4,lm,lm,foot);[this.rL,this.rK]=limb(b,-.09,-.06,girl?.075:.098,girl?.055:.08,.4,lm,lm,foot);
    const hand=(e,L)=>{mesh(new T.SphereGeometry(girl?.034:.045,14,12),skin,0,-L-.02,0,e).scale.set(1,1.15,.7);for(let i=0;i<4;i++)mesh(new T.CapsuleGeometry(girl?.0085:.0115,.034,4,7),skin,(i-1.5)*(girl?.0165:.021),-L-.062,.004,e).rotation.x=-.25;
      if(girl)mesh(new T.TorusGeometry(.046,.014,8,22).rotateX(Math.PI/2),fur,0,-L+.012,0,e);else mesh(new T.CylinderGeometry(.056,.054,.045,18),wool,0,-L+.012,0,e)};
    const W=girl?.168:.255;if(girl)for(const k of[-1,1])mesh(new T.SphereGeometry(.06,18,14),top,k*.158,.432,0,up);[this.lA,this.lE]=limb(up,W,.43,girl?.052:.074,girl?.044:.06,.25,top,top,hand);[this.rA,this.rE]=limb(up,-W,.43,girl?.052:.074,girl?.044:.06,.25,top,top,hand);
  }
  update(dt,t){
    const m=Math.min(1,this.v/1.6),o=this.girl?0:1;this.ph+=this.v*dt*3.1;const g={y:0,lL:0,rL:0,lK:0,rK:0,lA:0,rA:0,lE:-.18,rE:-.18,h:0,az:.13,azr:.13,t:0,hy:this.look,...P[this.pose]};
    if(m>.02){const q=this.girl?.2:.42,w=this.girl?.22:.7,s=Math.sin(this.ph),c=Math.cos(this.ph);Object.assign(g,{lL:-s*q*m,rL:s*q*m,lK:Math.max(0,c)*w*m,rK:Math.max(0,-c)*w*m,lA:s*.4*m,rA:-s*.4*m,lE:-.35,rE:-.35,y:Math.abs(c)*.02*m})}
    const k=1-Math.exp(-dt*(m>.02?18:5)),c=this.c;for(const n in g)c[n]+=(g[n]-c[n])*k;
    this.b.position.y=.92+c.y;this.up.position.y=Math.sin(t*1.8+o)*.005;this.up.rotation.x=c.t;this.h.rotation.set(c.h,c.hy,Math.sin(t*.8+o*2)*.02);
    for(const n of['lL','rL','lK','rK','lA','rA','lE','rE'])this[n].rotation.x=c[n];this.lA.rotation.z=c.az;this.rA.rotation.z=-c.azr;
    this.hit=this.hit.map(v=>Math.max(0,v-dt*4));this.lE.rotation.x+=this.hit[0]*.22;this.rE.rotation.x+=this.hit[1]*.22;
    if(this.sk){const s=c.y<-.2;this.sk.visible=!s;this.ss.visible=s;this.sk.rotation.x=Math.sin(this.ph)*.04*m;this.hair.rotation.x=-c.h*.6+.05*m+Math.sin(t*1.5)*.012}
    const bl=this.sleepy||(t+o*1.3)%4.1<.13?.1:1;this.eyes.forEach(e=>e.scale.y=bl);
  }
}
