// طقم الألماس: عقد، حلق، خاتم، سوار
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {mesh,mat,velvet} from './room.js';
const cut=()=>{const g=mergeGeometries([new T.CylinderGeometry(.58,1,.36,8,1).translate(0,.18,0),new T.CylinderGeometry(1,.06,.8,8,1).translate(0,-.4,0)]).toNonIndexed().rotateX(Math.PI/2);g.computeVertexNormals();return g};
const DM=new T.ShaderMaterial({uniforms:{t:{value:0}},
  vertexShader:`varying vec3 n,p;varying float s;void main(){mat4 m=modelMatrix*instanceMatrix;s=float(gl_InstanceID);vec4 w=m*vec4(position,1.);p=w.xyz;n=normalize(mat3(m)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`varying vec3 n,p;varying float s;uniform float t;
  float e(vec3 d){d+=s*.37;float a=sin(d.x*11.+t*.25)*sin(d.y*13.+1.3)*sin(d.z*9.+.7);float b=sin(d.x*23.+d.y*17.-t*.4)*.5+.5;return .24+.6*b*b+3.6*smoothstep(.24,.56,a);}
  void main(){vec3 v=normalize(p-cameraPosition),N=normalize(n);if(dot(v,N)>0.)N=-N;vec3 r=reflect(v,N);
  vec3 col=vec3(e(refract(v,N,.43)*1.6),e(refract(v,N,.40)*1.6),e(refract(v,N,.37)*1.6))*vec3(.96,1.,1.08);
  float f=pow(1.-abs(dot(v,N)),3.);col=mix(col,vec3(e(r)),.25+.5*f);
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
  }`});
export const tick=t=>DM.uniforms.t.value=t;
const G=cut(),PG=cut().scale(.72,1.25,.8);{const a=PG.attributes.position;for(let i=0;i<a.count;i++){const y=a.getY(i);if(y>0)a.setX(i,a.getX(i)*(1-.55*y/1.25))}PG.computeVertexNormals()}
const silver=()=>new T.MeshStandardMaterial({color:'#e8ecf2',metalness:.85,roughness:.25,emissive:'#8f98a6',emissiveIntensity:.35});
// كل حجر: [x,y,z,نصف القطر,دوران z,دوران x,دوران y]
function stones(list,geo,p){const m=new T.InstancedMesh(geo,DM,list.length),d=new T.Object3D(),b=new T.InstancedMesh(new T.SphereGeometry(1,10,8),silver(),list.length);d.rotation.order='YXZ';
  list.forEach(([x,y,z,r,rz=0,rx=0,ry=0],i)=>{d.position.set(x,y,z);d.rotation.set(rx,ry,rz);d.scale.setScalar(r);d.updateMatrix();m.setMatrixAt(i,d.matrix);d.scale.set(r*(geo===PG?.7:1)*1.1,r*(geo===PG?1.22:1)*1.06,r*.5);d.translateZ(-r*.36);d.updateMatrix();b.setMatrixAt(i,d.matrix)});m.frustumCulled=b.frustumCulled=false;p.add(b,m)}
export function starTex(){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.translate(64,64);let g=x.createRadialGradient(0,0,0,0,0,18);g.addColorStop(0,'#fff');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(-64,-64,128,128);for(let k=0;k<2;k++){x.rotate(k*Math.PI/2);g=x.createLinearGradient(-62,0,62,0);g.addColorStop(0,'#fff0');g.addColorStop(.5,'#fff');g.addColorStop(1,'#fff0');x.fillStyle=g;x.beginPath();x.moveTo(-62,0);x.lineTo(0,2.6);x.lineTo(62,0);x.lineTo(0,-2.6);x.fill()}return new T.CanvasTexture(c)}
export class Glints{
  constructor(p,pts,star,size){this.a=pts.map((q,i)=>{const s=new T.Sprite(new T.SpriteMaterial({map:star,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0,color:['#fff','#dfeaff','#fff0d8'][i%3]}));s.position.set(...q);s.k=i*2.39;s.z=size*(.7+(i*7%5)/6);p.add(s);return s})}
  update(t){for(const s of this.a){const v=Math.max(0,Math.sin(t*1.15+s.k))**14;s.material.opacity=v;s.scale.setScalar(s.z*(.4+v));s.material.rotation=t*.12+s.k}}
}
export function jewelBox(star){
  const o=new T.Group(),vel=velvet('#071a33'),out=velvet('#5a1226'),br=mat('#d9b46a',{metalness:.9,roughness:.3}),W=.5,H=.42;
  mesh(new T.BoxGeometry(W,.055,H),out,0,.0275,0,o);mesh(new T.BoxGeometry(W+.008,.006,H+.008),br,0,.056,0,o);
  const pad=new T.Group();pad.position.set(0,.052,0);pad.rotation.x=-Math.PI/2;o.add(pad);mesh(new T.BoxGeometry(W-.03,H-.03,.024),vel,0,0,0,pad);
  const lid=new T.Group();lid.position.set(0,.06,-H/2);o.add(lid);mesh(new T.BoxGeometry(W,.05,H),out,0,.025,H/2,lid);mesh(new T.BoxGeometry(W-.03,.004,H-.03),mat('#f1e7d6',{roughness:.45}),0,-.001,H/2,lid);mesh(new T.CylinderGeometry(.014,.014,.012,16).rotateX(Math.PI/2),br,0,.012,H+.004,lid);
  const z=.02,rd=[],dr=[],p=[];
  const U=a=>[Math.cos(a)*.185,.045+Math.sin(a)*.165-(Math.sin(a)<-.5?(-.5-Math.sin(a))*.07:0)];
  for(let i=0;i<=34;i++){const a=(130+i/34*280)*Math.PI/180,[x,y]=U(a),c=1-Math.abs(i-17)/17;rd.push([x,y,z,.0066+.0052*c,a]);if(i>7&&i<27&&i%2&&i!==17){const l=.02+.012*c;dr.push([x*1.09,y-l*.9,z+.002,.0085+.0055*c,x*1.4])}if(i%4===0)p.push([x,y,z+.02])}
  dr.push([0,-.183,z+.003,.0185,0]);p.push([0,-.18,z+.03]);
  for(const s of[-1,1]){rd.push([s*.075,.1,z,.0125],[s*.075,.076,z,.0062]);for(let k=0;k<8;k++){const a=k*.785;rd.push([s*.075+Math.cos(a)*.0185,.1+Math.sin(a)*.0185,z,.0042])}dr.push([s*.075,.05,z,.0155,0]);p.push([s*.075,.1,z+.02],[s*.075,.05,z+.02])}
  // الخاتم واكف بالمخمل
  const ring=mesh(new T.TorusGeometry(.024,.0028,10,40),silver(),0,.012,z+.004,pad);ring.rotation.x=.9;rd.push([0,.036,z+.022,.0165,.39]);for(const s of[-1,1])for(let k=1;k<4;k++)rd.push([s*(.012+k*.0058),.036-k*.0035,z+.018-k*.002,.0034]);p.push([0,.036,z+.045]);
  // السوار جوّه العقد
  for(let i=0;i<=16;i++){const u=i/8-1;rd.push([u*.108,-.03-(1-u*u)*.045,z,.0066,u])}p.push([-.05,-.065,z+.02],[.06,-.06,z+.02]);
  stones(rd,G,pad);stones(dr,PG,pad);
  return{o,lid,pad,gl:new Glints(pad,p,star,.085)};
}
// النسخة اللي تنلبس
export function worn(P,star){const pts=[],n=new T.Group(),d=[],q=[];P.up.add(n);
  for(let i=0;i<=26;i++){const u=i/13-1,a=u*1.75,c=1-Math.abs(u),x=Math.sin(a)*.1,z=Math.cos(a)*(.072+.05*c),y=.548-.07*c**1.2;d.push([x,y,z+.008,.0062+.0045*c,0,-.6,a]);if(c>.35&&i%2&&i!==13)q.push([x*1.1,y-.022,z+.02,.0085+.004*c,0,-.6,a*.8])}
  q.push([0,.45,.14,.0155,0,-.5,0]);stones(d,G,n);stones(q,PG,n);pts.push([0,.45,.17],[-.05,.5,.15],[.05,.5,.15]);
  const e=new T.Group();P.h.add(e);const a=[],b=[];for(const s of[-1,1]){a.push([s*.178,.09,.085,.0125,0,0,s*.5]);b.push([s*.178,.056,.087,.016,0,0,s*.5])}stones(a,G,e);stones(b,PG,e);
  const w=new T.Group();P.lE.add(w);const c=[];for(let i=0;i<18;i++){const k=i/18*6.283;c.push([Math.cos(k)*.05,-.205,Math.sin(k)*.05,.0075,0,0,Math.PI/2-k])}stones(c,G,w);
  const g=[new Glints(n,pts,star,.16),new Glints(e,[[-.178,.06,.12],[.178,.06,.12]],star,.15),new Glints(w,[[0,-.205,.07]],star,.12)],all=[n,e,w];all.forEach(x=>x.visible=false);
  return{show:v=>all.forEach(x=>x.visible=v),update:t=>g.forEach(x=>x.update(t))}}
