import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
// دمج القطع الثابتة حتى يرسمها الجهاز بأقل عدد أوامر. keep: كل شي يتحرك أو يتغير وحده
const sig=m=>m.customProgramCacheKey!==T.Material.prototype.customProgramCacheKey||m.isShaderMaterial||Object.hasOwn(m,'onBeforeCompile')?m.uuid:[m.type,m.color?.getHex(),m.roughness,m.metalness,m.emissive?.getHex(),m.emissiveIntensity,m.side,m.sheen,m.sheenRoughness,m.sheenColor?.getHex(),m.clearcoat,m.clearcoatRoughness,m.envMapIntensity,m.bumpScale,m.flatShading,m.vertexColors,m.transmission,m.toneMapped,m.fog,m.alphaTest,...['map','bumpMap','normalMap','roughnessMap','emissiveMap','alphaMap','metalnessMap'].map(k=>m[k]?.uuid)].join();
export function bake(root,keep=[],deep=true){ // deep=false: لا تدخل جوّه المتحرك
  const K=new Set(keep),sets=new Map();root.updateWorldMatrix(true,true);
  (function go(o,frame){for(const c of o.children){
    if(K.has(c)&&c!==root||!c.visible){if(deep&&(c.isMesh||c.isGroup||c.type==='Object3D'))go(c,c);continue}
    if(c.isMesh&&!c.isInstancedMesh&&!c.isSkinnedMesh&&!Array.isArray(c.material)&&!c.material.transparent&&!c.children.length&&!c.renderOrder){
      const k=[frame.uuid,sig(c.material),c.castShadow,c.receiveShadow,Object.keys(c.geometry.attributes).sort()].join('|');(sets.get(k)||sets.set(k,{frame,a:[]}).get(k)).a.push(c)}
    go(c,frame)}})(root,root);
  for(const{frame,a}of sets.values()){if(a.length<2)continue;const inv=frame.matrixWorld.clone().invert();
    const g=a.map(m=>{const q=m.geometry.clone();q.morphAttributes={};q.clearGroups();if(!q.index)q.setIndex([...Array(q.attributes.position.count).keys()]);const x=inv.clone().multiply(m.matrixWorld);q.applyMatrix4(x);if(x.determinant()<0){const i=q.index.array;for(let k=0;k<i.length;k+=3){const v=i[k];i[k]=i[k+1];i[k+1]=v}}return q});
    const all=mergeGeometries(g);if(!all)continue;const n=new T.Mesh(all,a[0].material);n.castShadow=a[0].castShadow;n.receiveShadow=a[0].receiveShadow;frame.add(n);a.forEach(m=>m.removeFromParent())}
}
