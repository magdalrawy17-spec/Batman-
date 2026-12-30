import * as T from 'three';
import kiss from './kiss.jpg';
import film from './film.jpg';
// اللوحات: الصورة الثالثة بعدها ما موجودة. من توصل: حطها باسم ask.jpg واستوردها هنا وخلي src: ask
// p: مكان اللوحة على الحايط، a: اتجاهها، w/h: قياسها، d: بعد الكاميرا بالطولي
export const ART=[
  {id:'kiss',src:kiss,p:[-4.47,2.02,1.05],a:Math.PI/2,w:.95,h:1.69,d:2.75},
  {id:'film',src:film,p:[-2.6,1.98,5.97],a:Math.PI,w:1.5,h:1,d:3.55},
  {id:'ask',src:null,p:[2.6,1.98,5.97],a:Math.PI,w:1.05,h:1.3,d:2.9},
];
export async function gallery(S,glow,mesh,brass,text){
  await Promise.all(['700 60px "Aref Ruqaa"','700 60px Amiri'].map(f=>document.fonts.load(f,'لوحة').catch(()=>{})));
  const tex=c=>{const x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;x.anisotropy=4;return x};
  const wood=new T.MeshStandardMaterial({color:'#2a150c',roughness:.4});
  return Promise.all(ART.map(async(q,i)=>{
    const g=new T.Group();g.position.set(...q.p);g.rotation.y=q.a;S.add(g);
    const c=document.createElement('canvas'),x=c.getContext('2d');
    if(q.src){const im=new Image();im.src=q.src;await im.decode();c.width=im.naturalWidth;c.height=im.naturalHeight;x.drawImage(im,0,0)}
    else{c.width=840;c.height=1040;const r=x.createRadialGradient(420,420,60,420,520,700);r.addColorStop(0,'#7d1f2f');r.addColorStop(1,'#2c0a14');x.fillStyle=r;x.fillRect(0,0,840,1040);x.strokeStyle='#d9b25f';x.lineWidth=5;x.strokeRect(46,46,748,948);x.fillStyle='#f6e7c4';x.textAlign='center';x.direction='rtl';x.font='700 150px "Aref Ruqaa"';x.fillText(text.ask[0],420,470);x.font='700 104px "Aref Ruqaa"';x.fillText(text.ask[1],420,660)}
    const m=tex(c),pic=mesh(new T.PlaneGeometry(q.w,q.h),new T.MeshStandardMaterial({map:m,emissive:'#fff',emissiveMap:m,emissiveIntensity:.18,roughness:.75}),0,0,.05,g);pic.castShadow=false;
    const b=(w,h,d,mt,px,py,pz)=>mesh(new T.BoxGeometry(w,h,d),mt,px,py,pz,g);
    for(const s of[-1,1]){b(.1,q.h+.2,.09,wood,s*(q.w/2+.05),0,.05);b(q.w,.1,.09,wood,0,s*(q.h/2+.05),.05);b(.022,q.h+.044,.1,brass,s*(q.w/2+.005),0,.055);b(q.w,.022,.1,brass,0,s*(q.h/2+.005),.055)}
    b(q.w*.5,.035,.05,brass,0,q.h/2+.2,.2);b(.02,.02,.2,brass,0,q.h/2+.2,.1);
    const say=text[q.id];if(q.src){const l=document.createElement('canvas');l.width=1024;l.height=170;const y=l.getContext('2d');y.fillStyle='#d6b064';y.fillRect(0,0,1024,170);y.strokeStyle='#6b4a18';y.lineWidth=5;y.strokeRect(12,12,1000,146);y.fillStyle='#2b1407';y.textAlign='center';y.direction='rtl';y.font='700 92px Amiri';y.fillText(say,512,114);
      mesh(new T.PlaneGeometry(.96,.16),new T.MeshStandardMaterial({map:tex(l),roughness:.6}),0,-q.h/2-.2,.02,g)}
    const s=new T.Sprite(new T.SpriteMaterial({map:glow,color:'#ffc070',blending:T.AdditiveBlending,transparent:true,depthWrite:false,opacity:0}));s.position.set(0,q.h/2+.12,.22);s.scale.set(q.w*1.5,.9,1);g.add(s);
    const n=[Math.sin(q.a),Math.cos(q.a)];
    return{...q,g,pic,n,on:0,to:0,at:(d,side=0)=>[q.p[0]+n[0]*d+n[1]*side,q.p[2]+n[1]*d-n[0]*side],
      update(dt,t){this.on+=(this.to-this.on)*Math.min(1,dt*1.6);pic.material.emissiveIntensity=.18+this.on*(.5+.07*Math.sin(t*1.7));s.material.opacity=this.on*.34}}}));
}
