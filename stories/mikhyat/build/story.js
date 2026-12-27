// "المخيط" part 1 — timed to voice.mp3 (45.17 s, 30 fps)
import { camFromKeys, M, idle, blinkAt, q, clamp, lerp, ramp } from './motion.js';
export const FPS = 30, TOTAL = 1355;
const S_ = (id, a, b, light) => ({ id, a, b, light });
export const SHOTS = [
  S_('hook', 0, 108, 'night'), S_('walk', 109, 227, 'night'), S_('call', 228, 326, 'night'), S_('asleep', 327, 408, 'room'),
  S_('see', 409, 486, 'night'), S_('grow', 487, 645, 'night'), S_('scream', 646, 687, 'night'), S_('gran', 688, 737, 'room'),
  S_('needle', 738, 799, 'room'), S_('pull', 800, 879, 'night'), S_('run', 880, 958, 'night'), S_('give', 959, 1032, 'door'),
  S_('recoil', 1033, 1090, 'door'), S_('throw', 1091, 1164, 'door'), S_('behind', 1165, 1255, 'door'), S_('two', 1256, 1354, 'door'),
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const night = { az: 6, el: 20, sky: '#8fa6e0', ground: '#2e3350', hemi: 0.85, sun: '#a8c4ff', sunI: 2.1, fog: '#172a4a', fogNear: 14, fogFar: 140,
  skyTop: '#04051a', skyHor: '#1f4b68', sunDisc: '#f2f5ff', sunSize: 0.0008, sat: 1.16, waterDeep: '#0d2140', waterShal: '#21486f', glint: '#cfe0ff', vig: 0.5, shadowExt: 16 };
export const LIGHTS = {
  night,
  door: { ...night, az: 35, el: 28, hemi: 0.75, fogNear: 25 },
  room: { ...night, az: 30, el: 50, sky: '#d8a878', ground: '#5a3828', hemi: 0.55, sun: '#ffc890', sunI: 0.45, fog: '#3a241c', fogNear: 30, fogFar: 90, sunSize: 0, skyTop: '#140c0c', skyHor: '#2a1a14' },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });

// Abu Jassim stands at the river path; the water is toward +x.
const AJ = [-0.5, 0, 0], TAN = [9, -0.05, -0.4], HX = -18.4, ROOM = [-60, 0, 80];
const rm = (x, y, z) => [ROOM[0] + x, y, ROOM[2] + z];
const CAMS = {
  hook: [{ f: 0, pos: [-4.2, 1.75, 0.75], look: [0, 1.6, 0.35], fov: 36 }, { f: 30, pos: [-4.0, 1.75, 0.7], look: [0, 1.62, 0.35], fov: 35 }, { f: 108, pos: [-6.4, 2.0, 0.9], look: [1, 1.75, -0.1], fov: 40 }],
  walk: [{ f: 109, pos: [-10.5, 3.2, 4.5], look: [1, 1.8, -1], fov: 46 }, { f: 227, pos: [-7.5, 2.0, 1.4], look: [0, 1.4, -0.4], fov: 40 }],
  call: [{ f: 228, pos: [-4.4, 1.6, -0.6], look: [-0.5, 1.45, 0], fov: 36 }, { f: 272, pos: [-4.1, 1.62, -0.5], look: [-0.5, 1.5, 0], fov: 34 }, { f: 296, pos: [-7.5, 2.1, -1.0], look: [9, 1.2, -0.4], fov: 26, ease: 'easeOut' }, { f: 326, pos: [-6.6, 2.0, -0.9], look: [9, 1.2, -0.4], fov: 23 }],
  asleep: [{ f: 327, pos: rm(4.8, 1.9, 0.2), look: rm(-1, 1.25, -0.3), fov: 44 }, { f: 408, pos: rm(3.9, 1.75, 0.1), look: rm(-1, 1.2, -0.2), fov: 41 }],
  see: [{ f: 409, pos: [-4.0, 1.65, 0.5], look: [-0.5, 1.5, 0], fov: 34 }, { f: 436, pos: [-4.0, 1.65, 0.5], look: [-0.5, 1.5, 0], fov: 33 }, { f: 452, pos: [-5.2, 2.0, -1.4], look: [9, 1.1, -0.2], fov: 30, ease: 'easeOut' }, { f: 486, pos: [-4.2, 1.9, -1.2], look: [9, 1.15, -0.3], fov: 27 }],
  grow: [{ f: 487, pos: [-6.5, 1.1, 1.3], look: [9, 1.6, -0.6], fov: 40 }, { f: 524, pos: [-7.5, 1.0, 1.4], look: [9, 2.4, -0.6], fov: 42 }, { f: 552, pos: [-8, 0.9, 1.5], look: [9, 3.2, -0.6], fov: 44 }, { f: 610, pos: [-12, 0.7, 2.0], look: [9, 5.2, -1.2], fov: 50 }, { f: 645, pos: [-12.6, 0.7, 2.1], look: [9, 5.6, -1.2], fov: 50, roll: 4 }],
  scream: [{ f: 646, pos: [-3.4, 1.7, 0.3], look: [-0.5, 1.65, 0], fov: 32 }, { f: 664, pos: [-3.0, 1.7, 0.3], look: [-0.5, 1.68, 0], fov: 29, roll: -5 }, { f: 665, pos: [1.0, 6.4, 0.1], look: [9, 7.3, -0.4], fov: 30, roll: 6 }, { f: 687, pos: [3.2, 6.8, 0], look: [9, 7.4, -0.4], fov: 27, roll: 9, ease: 'easeOut' }],
  gran: [{ f: 688, pos: rm(4.4, 1.6, 0.1), look: rm(-0.6, 1.15, -0.1), fov: 42 }, { f: 737, pos: rm(3.6, 1.55, 0.1), look: rm(-0.6, 1.2, -0.2), fov: 38 }],
  needle: [{ f: 738, pos: rm(3.6, 1.55, 0.1), look: rm(-0.6, 1.2, -0.2), fov: 38 }, { f: 760, pos: rm(3.0, 1.5, 0), look: rm(0.2, 1.45, 0), fov: 30, ease: 'easeOut' }, { f: 799, pos: rm(2.6, 1.5, 0), look: rm(0.2, 1.45, 0), fov: 28, roll: -3 }],
  pull: [{ f: 800, pos: [2.0, 1.55, -1.3], look: [-0.5, 1.45, 0], fov: 38 }, { f: 832, pos: [1.7, 1.55, -1.1], look: [-0.5, 1.5, 0], fov: 33 }, { f: 846, pos: [-7.5, 1.4, 1.2], look: [9, 3.4, -0.6], fov: 46, ease: 'easeOut' }, { f: 879, pos: [-7.2, 1.4, 1.1], look: [9, 2.0, -0.6], fov: 42 }],
  run: [{ f: 880, pos: [-3.5, 3.0, 3.2], look: [-18, 1.6, -0.2], fov: 46 }, { f: 912, pos: [-7.5, 2.4, 2.2], look: [-18, 1.6, -0.1], fov: 46 }, { f: 958, pos: [-11.6, 1.6, 0.5], look: [-18, 1.3, 0], fov: 42 }],
  give: [{ f: 959, pos: [-11.2, 1.8, 0.4], look: [-18, 1.35, 0], fov: 41 }, { f: 1032, pos: [-12.6, 1.6, 0.3], look: [-18, 1.35, 0], fov: 36 }],
  recoil: [{ f: 1033, pos: [-14.2, 1.55, 1.0], look: [-18.3, 1.45, -0.3], fov: 32 }, { f: 1090, pos: [-14.6, 1.55, 0.8], look: [-18.4, 1.5, -0.45], fov: 28 }],
  throw: [{ f: 1091, pos: [-15.3, 1.55, -0.2], look: [-18.3, 1.65, -0.45], fov: 30 }, { f: 1127, pos: [-15.8, 1.6, -0.3], look: [-18.3, 1.72, -0.45], fov: 27 }, { f: 1164, pos: [-16.3, 1.65, -0.4], look: [-18.3, 1.78, -0.45], fov: 24, roll: -4 }],
  behind: [{ f: 1165, pos: [-19.0, 1.7, -0.1], look: [-15, 1.45, 0.25], fov: 46 }, { f: 1222, pos: [-18.9, 1.65, -0.05], look: [-12, 1.35, 0.1], fov: 40 }, { f: 1255, pos: [-18.6, 1.65, 0], look: [-12, 1.35, 0], fov: 36 }],
  two: [{ f: 1256, pos: [-10.4, 1.7, 0.1], look: [-17, 1.35, 0], fov: 40 }, { f: 1300, pos: [-11.0, 1.7, 0.1], look: [-17, 1.35, 0], fov: 38 }, { f: 1354, pos: [-12.0, 1.65, -0.1], look: [-18, 1.45, 0], fov: 35, roll: -3 }],
};
const KICKS = [{ f: 648, a: 0.04 }, { f: 665, a: 0.04 }, { f: 838, a: 0.03 }, { f: 914, a: 0.015 }, { f: 1190, a: 0.02 }, { f: 1319, a: 0.035 }];
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(CAMS[S.id], f, { creep: 0.0004, kicks: KICKS });
  c.flash = f >= 646 && f < 650 ? 0.5 * (1 - (f - 646) / 4) : f >= 836 && f < 846 ? 0.8 * (1 - (f - 836) / 10) : f >= 688 && f < 694 ? 0.7 * (1 - (f - 688) / 6) : 0;
  return c;
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f), d = (p) => ({ focus: dist(C.pos, p), cinf: 9, near: 0.6 });
  switch (S.id) {
    case 'hook': return { ...d([-0.5, 1.6, 0]), cinf: lerp(10, 4, M.smooth(ramp(f, 40, 100))) };
    case 'walk': return { ...d([0, 1.4, 0]), cinf: 3 };
    case 'call': return f < 280 ? d([-0.5, 1.5, 0]) : { ...d(TAN), cinf: 4 };
    case 'see': return f < 442 ? d([-0.5, 1.5, 0]) : { ...d(TAN), cinf: 4 };
    case 'grow': case 'pull': return f >= 800 && f < 836 ? d([-0.5, 1.5, 0]) : { focus: 20, cinf: 0 };
    case 'scream': return f < 665 ? d([-0.5, 1.65, 0]) : { focus: 8, cinf: 5 };
    case 'asleep': case 'gran': return d(rm(0, 1.2, -0.4));
    case 'needle': return d(rm(0.2, 1.45, 0));
    case 'run': return { focus: 9, cinf: 0 };
    case 'behind': return d([-16.2, 1.5, 0.3]);
    default: return { ...d([-18, 1.5, 0]), cinf: 5 };
  }
};
export const worldAt = (f) => {
  const S = shotAt(f), flick = 1 + 0.1 * Math.sin(f * 0.9) + 0.06 * Math.sin(f * 2.3);
  const off = { p: [0, -20, 0], i: 0 };
  const W = { door: f < 914 ? 0 : M.back(ramp(f, 914, 934)), lampA: off, lampB: off };
  if (S.light === 'room') W.lampA = { p: rm(-0.8, 1.8, 0.3), i: 4 * flick };
  else if (S.light === 'door' || S.id === 'run') { W.lampA = { p: [HX + 0.7, 2.2, 0], i: (W.door > 0.1 || S.light === 'door' ? 4.5 : 2) * flick }; W.lampB = { p: [HX + 1.2, 1.5, 2.6], i: 3 * flick }; }
  else { const x = ajPos(f); W.lampA = { p: [x[0] - 0.4, 1.0, x[2] + 0.5], i: 4.5 * flick }; }
  return W;
};
const ajPos = (f) => {
  const S = shotAt(f);
  if (S.id === 'walk') { const t = ramp(f, 109, 227); return [-0.5, 0, lerp(3.2, -0.2, t)]; }
  if (S.id === 'run') { const t = ramp(f, 880, 950); return [lerp(-8, -16.9, t), 0, lerp(1.2, 0.55, t)]; }
  return AJ;
};
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.iraqiFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const NT = '#a9bcea', WARM = '#ffdcb4';
export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], I = idle(f, 3);
  const aj = (o, pos = AJ, extra = {}) => out.push(R(T, 'man', { expr: 'neutral', blink: blinkAt(f, 3), headTilt: q(I.headTilt, 1), lantern: true, ...o }, [pos[0], pos[1] + I.bob, pos[2]], { tint: '#d9dcf2', ...extra }));
  const woman = (who, o, pos, extra = {}) => out.push(R(T, who, { expr: 'neutral', blink: blinkAt(f, 5), ...o }, pos, extra));
  switch (S.id) {
    case 'hook': {
      aj({ expr: f > 70 ? 'nervous' : 'neutral', look: f > 70 ? 0.8 : 0 });
      const g = M.smooth(ramp(f, 12, 90));
      woman('tantal', { eyes: 1, blink: 0, L: 'hang', R: 'hang' }, [8, -1.0 + g, 1.35], { sy: 1.5 + g * 0.6, sx: 1.2, tint: '#5f709c', blob: false });
      break;
    }
    case 'walk': { const t = ramp(f, 109, 227); aj({ step: q((t * 5) % 1), expr: 'neutral', tilt: q(2 * Math.sin(f * 0.3), 1) }, ajPos(f)); break; }
    case 'call':
      aj({ expr: f < 236 ? 'neutral' : f < 297 ? 'shock' : 'nervous', look: f > 240 ? 1 : 0, facing: f > 244 ? 1 : 0 });
      woman('wife', { L: 'hang', R: f % 24 < 14 && f > 290 ? 'up' : 'reach', expr: 'smile' }, TAN, { tint: '#8fa3d8', s: 1.05, blob: false });
      break;
    case 'asleep':
      woman('wife', { blink: 1, expr: 'neutral', L: 'belly', R: 'cheek', headTilt: q(12 + 2 * Math.sin(f * 0.07), 1) }, rm(0, 0, -0.35), { tint: WARM });
      break;
    case 'see':
      aj({ expr: f < 440 ? 'nervous' : 'shock', facing: f < 420 ? -1 : 1, look: f < 420 ? -1 : 1 });
      woman('wife', { expr: 'smile', blink: 0 }, [TAN[0], TAN[1] + 0.03 * Math.sin(f * 0.1), TAN[2]], { tint: '#8fa3d8', s: 1.05, blob: false });
      break;
    case 'grow': {
      const g = M.back(ramp(f, 488, 512), 2) * 0.55 + M.back(ramp(f, 524, 545), 2) * 0.65 + M.smooth(ramp(f, 556, 625)) * 2.9;
      woman('tantal', { eyes: q(clamp((f - 488) / 60)), blink: 0, L: f > 580 ? 'reach' : 'hang', R: f > 580 ? 'reach' : 'hang', headTilt: q(10 * Math.sin(f * 0.09), 1) }, TAN, { sy: 1 + g, sx: 1 + g * 0.3, tint: '#8a94c4', blob: false, shadow: false });
      aj({ expr: 'shock', look: 0.6, facing: 1 }, [-0.5, 0, 0.55]);
      break;
    }
    case 'scream':
      if (f < 665) aj({ expr: 'shock', blink: 0, L: 'up', R: 'up', lantern: false, headTilt: q(f % 2 ? 2 : -2, 1) }, [-0.5 + (f % 2) * 0.02, 0, 0]);
      else woman('tantal', { eyes: 1.25, blink: 0 }, TAN, { sy: 5, sx: 2.2, tint: '#b9c4ee', blob: false, shadow: false });
      break;
    case 'gran':
      woman('gran', { expr: f < 712 ? 'neutral' : 'stern', look: 0.3, facing: 0, L: 'belly', R: 'hold', needle: 'R' }, rm(0, 0, -0.35), { tint: WARM });
      break;
    case 'needle':
      woman('gran', { expr: 'stern', L: 'belly', R: 'hold' }, rm(-0.3, 0, -0.42), { tint: WARM });
      break;
    case 'pull':
      if (f < 838) aj({ expr: f < 820 ? 'nervous' : 'stern', L: 'hang', lantern: true, R: f < 810 ? 'belly' : 'up', needle: f >= 810 ? 'R' : null, facing: 1, look: 0.6 });
      else { aj({ expr: f < 862 ? 'stern' : 'neutral', R: 'reach', needle: 'R', facing: 1, look: 1 }, [-0.5, 0, 0.55]); }
      if (f >= 830 && f < 866) { const k = M.easeIn(ramp(f, 846, 866)); woman('tantal', { eyes: 1, blink: 0, expr: 'shock' }, [TAN[0], TAN[1] - k, TAN[2]], { sy: 4.45 * (1 - k) + 0.05, sx: 1.9 * (1 - k) + 0.1, tint: '#c8d0ff', alpha: 1 - k, blob: false, shadow: false }); }
      break;
    case 'run': {
      const t = ramp(f, 880, 950), moving = f < 950;
      aj({ step: moving ? q((f * 0.11) % 1) : 0, expr: 'nervous', lantern: false, L: 'hang', tilt: moving ? q(-8 + 3 * Math.sin(f * 0.7), 1) : 0, R: 'hang', facing: -1 }, ajPos(f), { tint: '#d6d0e4' });
      if (f >= 918) woman('wife', { expr: 'smile' }, [HX + 0.1, 0, -0.3], { tint: WARM, alpha: 1 });
      break;
    }
    case 'give':
      aj({ expr: 'nervous', lantern: false, R: f > 985 ? 'reach' : 'hold', needle: 'R', facing: -1, look: -1 }, [HX + 1.2, 0, 0.55], { tint: WARM });
      woman('wife', { expr: f < 990 ? 'smile' : 'neutral', facing: 1, look: 1 }, [HX + 0.15, 0, -0.45], { tint: WARM });
      break;
    case 'recoil': {
      const k = M.easeOut(ramp(f, 1036, 1052));
      aj({ expr: 'neutral', lantern: false, R: 'reach', needle: 'R', facing: -1 }, [HX + 1.2, 0, 0.72], { tint: WARM });
      woman('wife', { expr: k > 0.3 ? 'shock' : 'neutral', blink: 0, L: 'up', R: 'cheek', tilt: q(-6 * k, 1) }, [HX + 0.15 - 0.4 * k, 0, -0.45], { tint: k > 0.5 ? '#e0b8a0' : WARM });
      break;
    }
    case 'throw': {
      const e = q(M.smooth(ramp(f, 1110, 1140)));
      // her shadow climbs the doorway behind her
      const g = M.smooth(ramp(f, 1096, 1160));
      woman('tantal', { eyes: e * 0.6, blink: 0 }, [HX - 0.45, 0, -0.45], { sy: 1.02 + g * 0.45, sx: 1.05 + g * 0.3, tint: '#000000', alpha: 0.55, blob: false, shadow: false, order: 1 });
      woman('wife', { expr: 'stern', blink: 0, eyes: e * 0.75, L: 'hang', R: 'reach' }, [HX - 0.05, 0, -0.45], { tint: '#e8c4a8' });
      break;
    }
    case 'behind': {
      const turn = f > 1192;
      aj({ expr: f < 1180 ? 'neutral' : f < 1222 ? 'nervous' : 'shock', lantern: false, R: 'hold', needle: 'R', facing: turn ? 1 : 0, look: turn ? 1 : 0, blink: turn ? 0 : blinkAt(f, 3) }, [-16.2, 0, 0.3], { tint: WARM });
      const k = M.smooth(ramp(f, 1190, 1250));
      woman('wife', { expr: 'nervous', R: 'reach', L: 'cheek' }, [lerp(-10.5, -13.6, k), 0, -0.15], { tint: k > 0.5 ? '#aab4e0' : '#50608c' });
      break;
    }
    case 'two': {
      const eye = q(M.smooth(ramp(f, 1318, 1330)));
      woman('wife', { expr: eye > 0.3 ? 'stern' : 'smile', blink: 0, eyes: eye, L: 'hang', R: f > 1300 ? 'reach' : 'hang' }, [HX + 0.15, 0, -0.55], { tint: WARM });
      const lk = f < 1275 ? -1 : f < 1300 ? 1 : f < 1325 ? -1 : 0;
      aj({ expr: 'shock', blink: 0, lantern: false, R: 'hold', needle: 'R', facing: lk, look: lk }, [HX + 1.1, 0, 0], { tint: '#efd6cc' });
      woman('wife', { expr: 'nervous', R: 'reach', L: 'cheek', facing: -1, look: -1 }, [HX + 1.7, 0, 0.66], { tint: '#b4bee8' });
      break;
    }
  }
  return out;
};
const animals = (f, S, T, out) => {
  const A = (key, draw, pos, s, extra = {}) => out.push(FX(key, draw, pos, s, { soft: false, order: 3, tint: '#aebbe6', ...extra }));
  const bat = (i, f0, x, y, z) => { const t = (f - f0) / 70; if (t < 0 || t > 1) return; const fl = q(Math.sin(f * 1.1 + i), 1); A('bat' + fl, (p) => T.fxBat(p, fl), [x, y + Math.sin(t * 9 + i) * 0.4 - 1.1, z + lerp(-7, 7, t)], 0.55, { tint: '#ffffff' }); };
  const bark = f % 40 < 8 ? 1 : 0, blink = q((f % 90) / 90, 1), frog = q((f % 75) / 75, 1), graze = q((f % 80) / 80, 1);
  if (S.light === 'night') {
    A('buf' + graze, (p) => T.fxBuffalo(p, graze), [8.5, -0.35, -2.7], 2.1, { tint: '#d8e0ff' });
    A('buf2' + graze, (p) => T.fxBuffalo(p, (graze + 0.4) % 1), [13, -0.35, 3.2], 2, { tint: '#d8e0ff' });
    A('frog' + frog, (p) => T.fxFrog(p, frog), [2.3, 0, -2.0], 0.3);
    for (let i = 0; i < 9; i++) out.push(FX('fly', (p) => T.fxGlow(p, '220,255,130', 1), [0.5 + (i % 4) * 1.3 + Math.sin(f * 0.03 + i) * 0.5, 0.2 + (i % 3) * 0.5 + Math.sin(f * 0.07 + i * 2) * 0.2, -4 + i + Math.cos(f * 0.025 + i)], 0.07, { order: 4 }));
  }
  if (S.id === 'walk') { A('dog' + bark, (p) => T.fxDog(p, bark), [0.9, 0, -1.25], 1.1, { tint: '#e0e6ff' }); for (let i = 0; i < 3; i++) bat(i, 120 + i * 9, 6, 4.2 + i * 0.5, 0); }
  if (S.id === 'hook') A('owlb' + blink, (p) => T.fxOwl(p, blink), [1.1, 2.2, -0.55], 0.45);
  if (S.id === 'grow') for (let i = 0; i < 7; i++) bat(i, 540 + i * 7, 8, 5 + (i % 4), -0.6);
  if (S.id === 'scream' && f >= 665) for (let i = 0; i < 4; i++) bat(i, 660 + i * 3, 7, 7 + i * 0.4, 0);
  if (S.id === 'run' || S.light === 'door') {
    A('cat' + blink, (p) => T.fxCat(p, blink), [HX - 0.05, 3.9, 1.0], 0.5, { tint: '#ffffff' });
    A('owl' + blink, (p) => T.fxOwl(p, blink), [HX + 0.3, 2.55, -1.55], 0.3);
  }
  if (S.id === 'run') A('dogr' + bark, (p) => T.fxDog(p, bark), [-15.5, 0, -1.9], 0.7);
  if (S.id === 'behind') { A('dogb' + bark, (p) => T.fxDog(p, bark), [-13.5, 0, 1.7], 0.65); for (let i = 0; i < 3; i++) bat(i, 1180 + i * 8, -9, 2.6 + i * 0.4, 0); }
};
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, soft: true, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  animals(f, S, T, out);
  if (S.light === 'night') for (let i = 0; i < 7; i++) // river mist
    out.push(FX('mist', (p) => T.fxGlow(p, '150,180,230', 0.17), [5 + (i % 3) * 5, -0.6, -15 + i * 5 + Math.sin(f * 0.012 + i) * 1.2], 3.2, { order: 1 }));
  if (f >= 268 && f < 326) { const t = q(((f - 268) / 30) % 1, 2); out.push(FX('ring' + t, (p) => T.fxCall(p, t), f < 284 ? [0.3, 0.55, 0.9] : [8.6, 0.2, -0.4], f < 284 ? 0.8 : 1.6)); }
  if (S.id === 'asleep') { const t = q(((f - 327) / 45) % 1, 2); out.push(FX('z' + t, (p) => T.fxZ(p, t), rm(0.3, 1.45, -0.15), 0.6)); }
  if (S.id === 'needle') { const t = q(f / 30, 1); out.push(FX('bn' + t, (p) => T.fxBigNeedle(p, t), rm(0.6, 0.9 + 0.18 * M.back(ramp(f, 740, 756)), 0), 0.48 * M.back(ramp(f, 740, 756)) + 0.01, { roll: q(0.06 * Math.sin(f * 0.1)) })); }
  if (S.id === 'pull' && f >= 810 && f < 838) out.push(FX('glow', (p) => T.fxGlow(p), [-0.6, 1.0, -0.42], 0.55, { alpha: 0.5 + 0.3 * Math.sin(f * 0.8), order: 1 }));
  if (S.id === 'pull' && f >= 848) { const k = q(ramp(f, 848, 879), 2); [[0, 0.5], [-1.5, 2], [1.4, 1.5], [0.3, 3.4]].forEach(([dz, y], i) => out.push(FX('dust' + k, (p) => T.fxDust(p, k, '#c8d4ff'), [8.6, y - 1, TAN[2] + dz], 1.5 + i * 0.3, { tint: '#aebbf0', alpha: 0.45 }))); }
  if (S.id === 'run' && f < 950) { const t = q(((f - 880) / 12) % 1, 2), p_ = ajPos(f); out.push(FX('rd' + t, (p) => T.fxDust(p, t, '#a89c88'), [p_[0] + 0.6, -0.2, p_[2] + 0.2], 0.45, { tint: '#8890b0', order: 1 })); }
  return out;
};
