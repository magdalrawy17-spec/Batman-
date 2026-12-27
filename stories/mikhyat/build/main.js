import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';

const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.08, 1500);
const rx = (a) => a * Math.PI / 180;

// ---------- materials ----------
const grad = (() => { const d = new Uint8Array([90, 90, 90, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff') => toon({ map: P.tex(c, rx_, ry_), color });
const M = {
  plank: texM(P.planks(1), 1, 6), beam: texM(P.beam(2), 1, 2), beamDark: texM(P.beam(3, [28, 36, 30]), 1, 2),
  rot: texM(P.rotten(4), 1, 1), rotB: texM(P.rotten(14), 1, 1),
  stone: texM(P.stone(4), 1, 1), stoneMoss: texM(P.mossy(P.stone(4), 5, 1.2), 1, 1),
  grass: texM(P.grass(6), 40, 40), dirt: texM(P.dirt(7), 6, 30), plaster: texM(P.plaster(8), 1, 1), plaster2: texM(P.plaster(18, 28), 1, 1),
  roof: texM(P.roof(9), 2, 2), marble: texM(P.marble(10), 1, 1), marbleTop: toon({ color: '#ece2cf' }),
  trunk: toon({ color: '#6a4a32' }), cypress: toon({ color: '#3f6b36' }), pine: toon({ color: '#5c8a3c' }), bush: toon({ color: '#6c9a42' }),
  hill: toon({ color: '#7aa64c' }), hillFar: toon({ color: '#86ad60' }), mount: toon({ color: '#8fa7b8' }), snow: toon({ color: '#f4f6fa' }),
  iron: toon({ color: '#5c5a57' }), bronze: toon({ color: '#b08a4a' }), wood: toon({ color: '#7a5434' }), door: toon({ color: '#5a3a24' }),
  window: toon({ color: '#2b2430' }), red: toon({ color: '#b8282b' }),
};
M.banner = new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(P.banner()), alphaTest: 0.5, side: THREE.DoubleSide });
// helmet
const helmetIn = P.tex(P.helmetInside()); helmetIn.wrapS = helmetIn.wrapT = THREE.ClampToEdgeWrapping;
M.helmIn = new THREE.MeshToonMaterial({ gradientMap: grad, map: helmetIn, side: THREE.BackSide });
M.helmOut = toon({ color: '#8f8a7e' });

// ---------- ink / normal-depth contract ----------
const NOINK = 'noink'; // userData flag: never outlined (cards, fx, water handled specially)
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
const cardNd = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide,
});
const waterNd = new THREE.ShaderMaterial({
  vertexShader: `varying float vD; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `varying float vD; void main(){ gl_FragColor=vec4(.5,1.,.5,vD); }`,
});

// ---------- helpers ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opts.cast ?? true; m.receiveShadow = true; parent.add(m); return m;
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const uvScale = (geo, su, sv) => { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); return geo; };
/** box with world-scaled UVs per face (texel density 1 tile per `t` metres) */
const tbox = (w, h, d, t = 2) => {
  const g = box(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); }
  return g;
};

// ---------- sky ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .55)); if(vP.y<0.) c = hor;
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .35*pow(max(s,0.), 24.)*step(.001,sunSize));
      vec3 d = normalize(vP); vec3 cell = floor(d*170.); float rnd = fract(sin(dot(cell, vec3(12.9898,78.233,37.719)))*43758.5453);
      float star = step(.9965, rnd) * smoothstep(.45,.15, length(fract(d*170.)-.5)) * step(.02, vP.y); c += star * step(.001, sunSize) * .9;
      gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.sky = true; scene.add(sky);

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 40, 600);

// ---------- world ----------
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#0d2140') }, shal: { value: new THREE.Color('#1d3f66') }, glint: { value: new THREE.Color('#bcd4ff') } };
const waterMat = new THREE.ShaderMaterial({
  uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...waterU }, fog: true,
  vertexShader: `#include <fog_pars_vertex>
    varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vec4 mvPosition = viewMatrix*w; gl_Position = projectionMatrix*mvPosition;
    #include <fog_vertex>
    }`,
  fragmentShader: `#include <fog_pars_fragment>
    uniform float t; uniform vec3 deep, shal, glint; varying vec3 vW;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
    float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
    void main(){ vec2 p = vW.xz*vec2(.12,.35) + vec2(0., -t*.25);
      float n = noise(p)*.6 + noise(p*2.3+7.)*.4;
      vec3 c = mix(deep, shal, .2+.7*n);
      float moon = exp(-pow((vW.z + 4.)/2.6, 2.));
      float streak = smoothstep(.55,.8, noise(vW.xz*vec2(1.3,.5) + vec2(t*.3, -t*.5)));
      c = mix(c, glint, streak*moon*.85 + streak*.08);
      gl_FragColor = vec4(c,1.);
      #include <fog_fragment>
    }`,
});
const water = new THREE.Mesh(new THREE.PlaneGeometry(300, 600), waterMat); water.rotation.x = -Math.PI / 2; water.position.set(153, -0.06, 0);
water.userData.nd = waterNd; scene.add(water);
const sand = toon({ color: '#8a7658' }), mud = toon({ map: P.tex(P.plaster(8), 1, 1), color: '#c79a68' });
const sandTex = M.dirt.clone(); sandTex.map = M.dirt.map.clone(); sandTex.map.repeat.set(60, 60); sandTex.map.needsUpdate = true; sandTex.color.set('#b9b39a');
const land = add(new THREE.BoxGeometry(203, 1, 600), sandTex, -98.5, -0.5, 0, world, { cast: false });
add(new THREE.BoxGeometry(60, 1.2, 600), sand, 82, -0.45, 0, world, { cast: false });
const rr = P.rng(5);
// reeds along both banks
const reed = toon({ color: '#6f8a4a' });
for (let i = 0; i < 520; i++) {
  const far = i > 340, x = far ? 52.5 + rr() * 2 : 2.4 + rr() * 1.1, z = (rr() - 0.5) * 70;
  if (!far && (Math.abs(z) < 3.2)) continue;
  const h = 0.4 + rr() * (far ? 1.4 : 0.8), c = add(new THREE.ConeGeometry(0.04, h, 4), reed, x, h / 2 - 0.05, z, world, { cast: false }); c.rotation.z = (rr() - 0.5) * 0.4;
}
// date palms
const frondM = toon({ color: '#2f6b4a', side: THREE.DoubleSide }), trunkM = toon({ color: '#6f5238' });
const frondShape = (() => { const s = new THREE.Shape(); s.moveTo(0, 0); const n = 9; for (let i = 1; i <= n; i++) { const t = i / n, w = 0.55 * Math.sin(Math.PI * Math.min(0.92, t)); s.lineTo(t * 3 - 0.16, w * 0.45); s.lineTo(t * 3, w); } s.lineTo(3.4, 0); for (let i = n; i >= 1; i--) { const t = i / n, w = 0.55 * Math.sin(Math.PI * Math.min(0.92, t)); s.lineTo(t * 3, -w); s.lineTo(t * 3 - 0.16, -w * 0.45); } return s; })();
const fronds = [];
const palm = (x, z, h) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); world.add(g);
  const n = Math.round(h / 0.45);
  for (let i = 0; i < n; i++) add(new THREE.CylinderGeometry(0.2, 0.25, h / n + 0.03, 8), trunkM, Math.sin(i / n * 2) * 0.25, (i + 0.5) * h / n, 0, g);
  const top = new THREE.Group(); top.position.set(Math.sin(2) * 0.25, h, 0); g.add(top);
  for (let k = 0; k < 9; k++) {
    const a = k / 9 * 6.283 + rr(), geo = new THREE.ShapeGeometry(frondShape, 2), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const fx = p.getX(i), fy = p.getY(i); p.setXYZ(i, fx, 0.7 * fx - 0.33 * fx * fx - Math.abs(fy) * 0.25, fy); }
    geo.computeVertexNormals(); const m = add(geo, frondM, 0, 0, 0, top); m.rotation.y = a;
  }
  add(new THREE.SphereGeometry(0.35, 10, 8), toon({ color: '#a0602c' }), 0, -0.25, 0, top);
  fronds.push(top);
};
[[1.2, -7.5, 6.5], [1.4, 8, 5.6], [-7, -6, 6], [-9, 7, 7], [-13, -8, 5.5], [-6, 16, 6], [-5, -17, 7]].forEach(([x, z, h]) => palm(x, z, h));
for (let i = 0; i < 46; i++) palm(55 + rr() * 30, (rr() - 0.5) * 100, 5 + rr() * 4);
for (let i = 0; i < 14; i++) palm(-28 - rr() * 30, (rr() - 0.5) * 60, 5 + rr() * 3);
// mud-brick house
const darkM = new THREE.MeshBasicMaterial({ color: '#120d12' }), warmM = new THREE.MeshBasicMaterial({ color: '#ffb658', fog: false });
const HX = -18.4;
add(tbox(3, 3.6, 2.6, 2), mud, HX - 1.5, 1.8, -2.1, world); add(tbox(3, 3.6, 2.6, 2), mud, HX - 1.5, 1.8, 2.1, world);
add(tbox(3, 1.1, 1.6, 2), mud, HX - 1.5, 3.05, 0, world);
add(tbox(3.3, 0.3, 7.2, 2), mud, HX - 1.5, 3.75, 0, world);
for (let i = 0; i < 9; i++) add(new THREE.CylinderGeometry(0.07, 0.07, 0.5, 6), trunkM, HX + 0.15, 3.45, -3 + i * 0.75, world).rotation.z = Math.PI / 2;
const inside = add(new THREE.PlaneGeometry(1.6, 2.5), warmM, HX - 0.55, 1.25, 0, world, { cast: false }); inside.rotation.y = Math.PI / 2;
for (const z of [-0.86, 0.86]) add(box(0.14, 2.6, 0.14), M.door, HX + 0.02, 1.3, z, world);
const doorG = new THREE.Group(); doorG.position.set(HX + 0.05, 0, -0.8); world.add(doorG);
add(tbox(0.09, 2.5, 1.58, 1), M.door, 0, 1.25, 0.79, doorG);
for (const y of [0.5, 1.3, 2.05]) add(box(0.12, 0.1, 1.5), M.iron, 0, y, 0.79, doorG);
for (const z of [-2.1, 2.1]) { add(box(0.08, 0.8, 0.7), warmM, HX + 0.01, 2.0, z, world, { cast: false }); add(box(0.12, 0.06, 0.8), M.door, HX + 0.04, 2.0, z, world); add(box(0.12, 0.9, 0.06), M.door, HX + 0.04, 2.0, z, world); }
// the grandmother's room (also the wife asleep): far from everything else
const room = new THREE.Group(); room.position.set(-60, 0, 80); world.add(room);
const wallM = toon({ map: P.tex(P.plaster(18, 28), 3, 2), color: '#c9925e' });
add(new THREE.BoxGeometry(0.4, 6, 12), wallM, -2.2, 3, 0, room);
add(new THREE.BoxGeometry(6, 0.1, 8), toon({ color: '#8c2f2c' }), 0.5, 0.01, 0, room, { cast: false });
for (const z of [-3.2, -2.4, 2.4, 3.2]) add(new THREE.BoxGeometry(6, 0.12, 0.2), toon({ color: '#d8a44a' }), 0.5, 0.02, z, room, { cast: false });
add(tbox(0.1, 2.5, 1.3, 1), M.door, -1.95, 1.25, -1.5, room); add(box(0.14, 0.12, 1.5), M.iron, -1.88, 1.35, -1.5, room);
add(box(0.06, 0.9, 0.8), toon({ color: '#1a2748' }), -1.97, 2.3, 1.4, room); add(box(0.1, 0.06, 0.9), M.door, -1.95, 2.3, 1.4, room); add(box(0.1, 1, 0.06), M.door, -1.95, 2.3, 1.4, room);
add(new THREE.SphereGeometry(0.16, 12, 8), warmM, -1.6, 1.5, 0.2, room, { cast: false }); add(box(0.5, 0.08, 0.5), M.wood, -1.75, 1.3, 0.2, room);
// lamps
const lampA = new THREE.PointLight('#ffac55', 0, 9, 1.4), lampB = new THREE.PointLight('#ffb45f', 0, 8, 1.4);
scene.add(lampA, lampB);
// reed fence, clay oven, water jar, mudhif, boat
const reedF = toon({ color: '#b89a58' }), reedD = toon({ color: '#8a7040' }), clay = toon({ map: P.tex(P.plaster(8), 2, 1), color: '#a8663c' });
const fence = (x, z0, z1) => { for (let z = z0; z < z1; z += 0.09) { const h = 1.25 + rr() * 0.35; add(new THREE.CylinderGeometry(0.028, 0.035, h, 5), rr() > 0.5 ? reedF : reedD, x + rr() * 0.05, h / 2, z, world); } for (const y of [0.45, 1.05]) add(box(0.09, 0.07, z1 - z0), reedD, x + 0.04, y, (z0 + z1) / 2, world); };
fence(HX + 0.1, -9, -3.7); fence(HX + 0.1, 3.7, 9);
for (let z = -3.4; z <= 3.4; z += 0.14) add(new THREE.CylinderGeometry(0.05, 0.05, 0.7, 5), reedF, HX + 0.05, 3.98, z, world);
// tannour
const tn = new THREE.Group(); tn.position.set(HX + 1.1, 0, 1.4); world.add(tn);
add(new THREE.CylinderGeometry(0.27, 0.46, 0.75, 14), clay, 0, 0.37, 0, tn);
add(new THREE.TorusGeometry(0.27, 0.06, 8, 20), clay, 0, 0.75, 0, tn).rotation.x = Math.PI / 2;
add(new THREE.CircleGeometry(0.24, 16), new THREE.MeshBasicMaterial({ color: '#ff6a1e', fog: false }), 0, 0.755, 0, tn, { cast: false }).rotation.x = -Math.PI / 2;
for (let i = 0; i < 3; i++) add(new THREE.CylinderGeometry(0.15, 0.15, 0.025, 14), toon({ color: '#e0b56a' }), 0.55, 0.05 + i * 0.03, 0.15, tn);
// hibb (water jar) on its stand
const jar = new THREE.Group(); jar.position.set(HX + 0.85, 0, -1.2); world.add(jar);
const jarPts = [[0.02, 0], [0.12, 0.04], [0.3, 0.3], [0.34, 0.55], [0.24, 0.78], [0.14, 0.86], [0.18, 0.94], [0.16, 0.95]].map(([x, y]) => new THREE.Vector2(x, y));
add(new THREE.LatheGeometry(jarPts, 18), toon({ color: '#b8754a', side: THREE.DoubleSide }), 0, 0.35, 0, jar);
for (const [x, z] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) add(box(0.06, 0.55, 0.06), M.wood, x, 0.27, z, jar);
add(box(0.5, 0.05, 0.5), M.wood, 0, 0.5, 0, jar);
// mudhif: arched reed guest houses
const mudhif = (x, z, s, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(s); world.add(g);
  add(new THREE.CylinderGeometry(2, 2, 7, 18, 1, false, -Math.PI / 2, Math.PI), reedF, 0, 0, 0, g).rotation.x = -Math.PI / 2;
  for (let i = -3; i <= 3; i++) add(new THREE.TorusGeometry(2.04, 0.09, 6, 20, Math.PI), reedD, 0, 0, i, g);
  for (const e of [-3.6, 3.6]) for (const sx of [-2, -0.7, 0.7, 2]) add(new THREE.CylinderGeometry(0.16, 0.2, 2.9, 8), reedD, sx, 1.45, e, g);
  add(new THREE.PlaneGeometry(1.1, 1.5), darkM, 0, 0.75, 3.55, g, { cast: false }); };
mudhif(58, -9, 1.3, -1.2); mudhif(60, 10, 1.1, -1.9); mudhif(57, 24, 1, -1.5);
// mashhoof boat
const boat = new THREE.Group(); boat.position.set(4.3, 0, -4.6); boat.rotation.y = 0.25; world.add(boat);
{ const sh = new THREE.Shape(); sh.moveTo(-2.4, 0.45); sh.quadraticCurveTo(-1.6, -0.05, 0, -0.05); sh.quadraticCurveTo(1.8, -0.05, 2.7, 0.9); sh.quadraticCurveTo(1.7, 0.28, 0, 0.25); sh.quadraticCurveTo(-1.6, 0.25, -2.4, 0.45);
  add(new THREE.ExtrudeGeometry(sh, { depth: 0.6, bevelEnabled: false }), toon({ color: '#3a2a22' }), 0, 0, -0.3, boat).rotation.y = 0; }
// drifting dark clouds
const clouds = [];
for (let i = 0; i < 9; i++) {
  const c = document.createElement('canvas'); c.width = 600; c.height = 1000; T.fxCloudDark(new T.Pen(c.getContext('2d')), i + 1);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
  const a = -0.75 + i * 0.19, d = 600 + (i % 3) * 60; m.userData.ndSkip = true; m.userData.a = a; m.userData.d = d; m.userData.y = 95 + ((i * 67) % 210);
  m.position.set(Math.cos(a) * d, m.userData.y, Math.sin(a) * d); m.scale.set((190 + (i % 4) * 50) * 2.6, (190 + (i % 4) * 50) * 0.5, 1); scene.add(m); clouds.push(m);
}

// ---------- cards ----------
const CW = 1200, CH = 2000, CM = 2.25; // canvas px, card height in metres (design 600x1000 -> 2.25 m)
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.6));
class Card {
  constructor(scale = 1) {
    [this.c, this.g] = (() => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return [c, c.getContext('2d')]; })();
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false;
  }
  draw(key, fn) {
    if (key === this.key) return; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0);
    const p = new T.Pen(g); fn(p); this.t.needsUpdate = true;
  }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());

// ---------- render targets & post ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 1.6 }, fogCol: { value: new THREE.Color() },
  sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash; uniform vec3 fogCol, lift, gain; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;            // character cards: never outlined by the world ink
      if (card) ds = 1e4;                        // sky
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d));                           // depth jump, near side only
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9); // crease
    }
    return e * (1. - smoothstep(140., 520., d)*.8);
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb;
    float e = edgeAt(vUv, px);
    c = mix(c, vec3(.012,.01,.014), e);
    if (flash < -0.5) c = vec3(e);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = mix(c, c*c*(3.-2.*c), .4);                       // contrast
    c += (1.-smoothstep(.0,.45,l)) * vec3(-.004,.008,.022); // teal-blue shadows
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), flash);
    gl_FragColor = vec4(c,1.); }` }));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = linearToOutputTexel(vec4(texture2D(src, vUv).rgb, 1.)); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<48;i++){ float fi = float(i); float r = sqrt((fi+.5)/48.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = linearToOutputTexel(vec4(acc/max(wsum,1e-3), 1.)); }` }));
// final copy with sRGB handled by the renderer output (we render to screen with linear->sRGB in the shader chunk)
dofScene.children[0].material.toneMapped = false;

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L, f) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
  waterU.deep.value.set(L.waterDeep); waterU.shal.value.set(L.waterShal); waterU.glint.value.set(L.glint);
}
function placeSun(L, focus) {
  // sun direction from azimuth/elevation in world space
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 30, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
}

function worldState(S, f) {
  waterU.t.value = f / 30;
  clouds.forEach((c, i) => { const a = c.userData.a + f * 0.00012 * (1 + (i % 3) * 0.6); c.position.set(Math.cos(a) * c.userData.d, c.userData.y, Math.sin(a) * c.userData.d); });
  doorG.rotation.y = S.door * 1.9;
  lampA.position.set(...S.lampA.p); lampA.intensity = S.lampA.i;
  lampB.position.set(...S.lampB.p); lampB.intensity = S.lampB.i;
  fronds.forEach((t, i) => { t.rotation.z = 0.035 * Math.sin(f * 0.05 + i); t.rotation.x = 0.03 * Math.sin(f * 0.037 + i * 2); });
}

function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.sx || 1), s * (a.sy || 1), s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    c.mat.color.set(a.tint || '#ffffff'); c.mat.opacity = a.alpha ?? 1; c.mat.depthWrite = !a.soft;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    if (a.blob !== false && a.y < DECK + 0.5) { c.blob.visible = true; c.blob.position.set(a.x, (a.ground ?? DECK) + 0.02, a.z); c.blob.scale.set(0.95 * s, 0.6 * s, 1); }
  });
}

const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip) { o.userData.vis0 = o.visible; o.visible = false; return; }
      if (o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};

window.renderFrame = (f) => {
  const S = shotAt(f), L = lightFor(S, f), C = camAt(f);
  applyLight(L, f);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const W_ = worldAt(f); worldState(W_, f);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera);
  sky.position.copy(camera.position);
  for (const c of clouds) c.quaternion.copy(camera.quaternion);
  // pass A: colour
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  // pass B: normal + depth
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  if (window.DEBUG_ND) { const dm = new THREE.MeshBasicMaterial({ map: rtNd.texture }); const ds = fs(dm); renderer.setRenderTarget(null); renderer.render(ds, fsCam); return true; }
  // ink + grade
  const D = dofAt(f);
  inkU.px.value = 2.5; inkU.flash.value = window.DEBUG_E ? -1 : (C.flash || 0); inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  // lens
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
