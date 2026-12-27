
// ---------------- Iraqi folk cast (original designs) ----------------
export const iraqiFront = (p, who, o = {}) => {
  const { expr = "neutral", blink = 0, look = 0, facing = 0, L = "hang", R = "hang", tilt = 0, headTilt = 0, step = 0, eyes = 0, light = rad(-120) } = o;
  const man = who === "man", gran = who === "gran", tantal = who === "tantal";
  const seed = man ? 3 : gran ? 8 : 5;
  const H = headBlob(seed, 112, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100, ow = 5 * u, thick = thickAngle(light);
  const cx = 300, sole = 975, torsoBot = sole - 1.38 * HH, chin = torsoBot - 1.12 * HH, hc = chin - H.b, hipY = torsoBot;
  const robe = man ? "#cfd3da" : gran ? "#4a3a58" : "#7a2f4a";
  const cloak = man ? null : tantal ? "#17151c" : gran ? "#2a2430" : "#1f1c26";
  const skin = tantal || eyes > 0.45 ? "#c3d0c6" : gran ? "#e6c2a0" : SKIN;
  const lid = lidOf(blink);
  p.rot = null;
  // cloth behind the head
  const back = man ? [[cx - 0.62 * W, hc - 0.25 * HH], [cx + 0.62 * W, hc - 0.25 * HH], [cx + 0.66 * W, chin + 0.28 * HH], [cx - 0.66 * W, chin + 0.28 * HH]]
    : [[cx - 0.5 * W, hc - 0.45 * HH], [cx, hc - 0.66 * HH], [cx + 0.5 * W, hc - 0.45 * HH], [cx + 0.72 * W, chin + 0.3 * HH], [cx + 0.78 * W, sole - 0.2 * HH], [cx - 0.78 * W, sole - 0.2 * HH], [cx - 0.72 * W, chin + 0.3 * HH]];
  const backCol = man ? "#e9e6dd" : cloak;
  p.gradFill(back, backCol, mul(backCol, [0.65, 0.65, 0.75]), light); p.inkRing(back, ow * 0.85, thick);
  // feet
  for (const s of [-1, 1]) {
    const up = step ? Math.max(0, Math.sin(Math.PI * 2 * (step + (s > 0 ? 0.5 : 0)))) * 34 : 0;
    p.stroke([[cx + s * 20 * u, sole - 0.3 * HH], [cx + s * 22 * u, sole - 6 - up]], 6 * u, "#2b2230");
    p.stroke([[cx + s * 18 * u, sole - 6 - up], [cx + s * 36 * u, sole - 5 - up]], 9 * u, "#4a2e1e");
  }
  p.rot = tilt ? [rad(tilt), cx, hipY] : null;
  // long robe
  const body = [[cx - 0.34 * W, chin - 0.06 * HH], [cx + 0.34 * W, chin - 0.06 * HH], [cx + 0.46 * W, chin + 0.4 * HH], [cx + 0.54 * W, sole - 0.16 * HH], [cx, sole - 0.1 * HH], [cx - 0.54 * W, sole - 0.16 * HH], [cx - 0.46 * W, chin + 0.4 * HH]];
  p.gradFill(body, robe, mul(robe, SH_CLOTH), light); p.inkRing(body, ow, thick);
  if (man) { p.stroke([[cx, chin], [cx, chin + 0.85 * HH]], 2 * u); for (let i = 1; i < 4; i++) p.dot(cx + 3 * u, chin + i * 0.2 * HH, 2.4 * u); }
  else p.stroke([[cx - 0.2 * W, chin + 0.02 * HH], [cx, chin + 0.2 * HH], [cx + 0.2 * W, chin + 0.02 * HH]], 2.5 * u, "#e0b25a");
  // arms
  const sleeve = mix(man ? robe : cloak, INK, man ? 0.18 : 0.1);
  const arm = (s, pose) => {
    const a = [cx + s * 0.36 * W, chin + 0.16 * HH], X = (k) => cx + s * k * u;
    const P = { hang: [[X(52), a[1] + 0.5 * HH], [X(50), a[1] + 1.0 * HH]], up: [[X(70), a[1] - 0.15 * HH], [X(66), a[1] - 0.75 * HH]],
      hold: [[X(58), a[1] + 0.4 * HH], [X(70), a[1] + 0.18 * HH]], reach: [[X(56), a[1] + 0.22 * HH], [X(92), a[1] + 0.12 * HH]],
      cheek: [[X(62), a[1] + 0.2 * HH], [cx + s * (H.a * 0.9), hc + 0.4 * H.b]], belly: [[X(52), a[1] + 0.45 * HH], [X(8), a[1] + 0.42 * HH]] }[pose];
    p.stroke(curve(a, P[0], P[1]), 13 * u + 2 * ow, INK); p.stroke(curve(a, P[0], P[1]), 13 * u, sleeve);
    p.ell(P[1][0], P[1][1], 7 * u, 7 * u, skin, ow * 0.7);
    if (eyes > 0.45) claws(p, P[1][0], P[1][1], s, u);
    return P[1];
  };
  const hl = arm(-1, L), hr = arm(1, R);
  // held items
  if (o.needle) {
    const [hx, hy] = o.needle === "L" ? hl : hr, tip = [hx + 8 * u, hy - 92 * u], g = p.g;
    g.save(); const gr = g.createRadialGradient(hx, hy - 45 * u, 4, hx, hy - 45 * u, 70 * u); gr.addColorStop(0, "rgba(255,240,170,.9)"); gr.addColorStop(1, "rgba(255,240,170,0)"); g.fillStyle = gr; g.fillRect(hx - 80 * u, hy - 125 * u, 160 * u, 160 * u); g.restore();
    p.stroke([[hx, hy + 6 * u], tip], 6.5 * u, INK); p.stroke([[hx, hy + 6 * u], tip], 3.4 * u, "#f4f7ff");
    p.ell(tip[0] - 2 * u, tip[1] + 11 * u, 1.6 * u, 6 * u, INK, 0);
  }
  if (o.lantern) {
    const [hx, hy] = hl, y = hy + 26 * u, g = p.g;
    g.save(); const gr = g.createRadialGradient(hx, y, 6, hx, y, 80 * u); gr.addColorStop(0, "rgba(255,190,90,.75)"); gr.addColorStop(1, "rgba(255,190,90,0)"); g.fillStyle = gr; g.fillRect(hx - 90 * u, y - 90 * u, 180 * u, 180 * u); g.restore();
    p.stroke([[hx, hy], [hx, y - 16 * u]], 2.5 * u);
    p.poly(rrect(hx - 13 * u, y - 16 * u, hx + 13 * u, y + 20 * u, 6 * u), "#ffd27a", 3 * u);
    p.band([[hx - 15 * u, y - 16 * u], [hx + 15 * u, y - 16 * u]], "#5a4030", 6 * u, 2 * u);
    p.band([[hx - 15 * u, y + 21 * u], [hx + 15 * u, y + 21 * u]], "#5a4030", 6 * u, 2 * u);
  }
  // head
  const Ah = tilt + headTilt;
  const [cpx, cpy] = rotAbout([cx, chin], rad(tilt), [cx, hipY]);
  p.rot = Ah ? [rad(Ah), cx, chin, cpx - cx, cpy - chin] : null;
  const hp = blobPts(cx, hc, H);
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a); p.inkRing(hp, ow, thick);
  if (eyes <= 0.45) faceFront(p, cx, hc + (man ? 4 * u : 0), W, expr, facing, look, lid, true, skin, man ? "#2b1d16" : null, man);
  if (eyes > 0.45) tantalFace(p, cx, hc, H, u, Math.min(1.2, eyes));
  if (man) { // shemagh + agal
    const bandY = hc - H.b * 0.45;
    const cap = ellPts(cx, bandY, H.a * 1.12, H.b * 0.68, 180, 360, 0, 40);
    p.gradFill(cap, "#f2efe6", "#c9c6c0", light);
    p.clip(cap, () => { for (let i = -10; i <= 10; i++) { p.stroke([[cx + i * 13 * u - 30 * u, bandY - 0.7 * H.b], [cx + i * 13 * u + 30 * u, bandY + 4 * u]], 1.6 * u, "#2a2a30"); p.stroke([[cx + i * 13 * u + 30 * u, bandY - 0.7 * H.b], [cx + i * 13 * u - 30 * u, bandY + 4 * u]], 1.6 * u, "#2a2a30"); } });
    p.inkRing(cap, ow * 0.85, thick);
    for (const dy of [0.3, 0.14]) p.band([[cx - H.a * 0.98, bandY - dy * H.b], [cx, bandY - (dy + 0.04) * H.b], [cx + H.a * 0.98, bandY - dy * H.b]], "#141016", 7 * u, 2 * u, "round");
  } else {
    const top = [[cx - 1.04 * H.a, hc + 0.15 * H.b], [cx - 1.08 * H.a, hc - 0.55 * H.b], [cx - 0.6 * H.a, hc - 1.12 * H.b], [cx, hc - 1.22 * H.b], [cx + 0.6 * H.a, hc - 1.12 * H.b], [cx + 1.08 * H.a, hc - 0.55 * H.b], [cx + 1.04 * H.a, hc + 0.15 * H.b], [cx + 0.82 * H.a, hc - 0.42 * H.b], [cx, hc - 0.72 * H.b], [cx - 0.82 * H.a, hc - 0.42 * H.b]];
    p.gradFill(top, cloak, mul(cloak, [0.7, 0.7, 0.8]), light); p.inkRing(top, ow * 0.85, thick);
    if (eyes > 0.45) tantalHair(p, cx, hc, H, u);
    if (gran) { for (const s of [-1, 1]) { p.ell(cx + 7 * u * facing + s * 14 * u, hc, 10 * u, 9 * u, "#ffffff22", 2 * u); p.ell(cx + s * 0.55 * H.a, hc - 0.55 * H.b, 0.2 * H.a, 0.1 * H.b, "#d9d5d0", 0); } }
  }
  p.rot = null;
};
export const fxGlow = (p, rgb = "255,230,150", a = 0.8) => { const g = p.g, gr = g.createRadialGradient(300, 500, 5, 300, 500, 280); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(0, 200, 600, 600); };
export const fxCall = (p, t) => { const g = p.g; g.save(); g.strokeStyle = "#dcefff"; for (let i = 0; i < 3; i++) { const k = (t + i / 3) % 1; g.globalAlpha = 1 - k; g.lineWidth = 16; g.beginPath(); g.arc(300, 500, 40 + k * 240, -0.8, 0.8); g.stroke(); g.beginPath(); g.arc(300, 500, 40 + k * 240, Math.PI - 0.8, Math.PI + 0.8); g.stroke(); } g.restore(); };
export const fxBigNeedle = (p, t) => { fxGlow(p, "255,235,160", 0.85); p.stroke([[190, 760], [400, 240]], 40, INK); p.stroke([[190, 760], [400, 240]], 24, "#eef3ff"); p.ell(377, 300, 8, 34, INK, 0); p.stroke([[215, 690], [350, 360]], 6, "#ffffff"); const s = 30 + 26 * Math.sin(t * 7); p.stroke([[400 - s, 240], [400 + s, 240]], 9, "#ffffff"); p.stroke([[400, 240 - s], [400, 240 + s]], 9, "#ffffff"); };

// ---------------- tantal face ----------------
export const tantalFace = (p, cx, hc, H, u, k) => {
  const g = p.g, a = H.a, b = H.b, rnd_ = (i) => ((Math.sin(i * 91.7) * 43758.5) % 1 + 1) % 1;
  g.save(); const sh = g.createRadialGradient(cx, hc, a * 0.2, cx, hc, a * 1.15); sh.addColorStop(0, "rgba(20,30,28,0)"); sh.addColorStop(1, "rgba(12,16,22,.8)"); g.fillStyle = sh; g.beginPath(); g.ellipse(cx, hc, a * 0.97, b * 0.97, 0, 0, 7); g.fill(); g.restore();
  for (const s of [-1, 1]) { // hollow sockets, pin-prick pupils, black tears
    const x = cx + s * 0.4 * a, y = hc - 0.1 * b;
    p.poly([[x - 0.3 * a, y - 0.08 * b * s], [x - 0.1 * a, y - 0.3 * b], [x + 0.26 * a, y - 0.2 * b + 0.1 * b * s], [x + 0.28 * a, y + 0.14 * b], [x, y + 0.28 * b], [x - 0.27 * a, y + 0.13 * b]], "#07030a", 2 * u);
    for (let i = 0; i < 3; i++) p.stroke([[x + (i - 1) * 0.12 * a, y + 0.2 * b], [x + (i - 1) * 0.15 * a + 2 * u, y + (0.45 + 0.25 * rnd_(i + s)) * b]], (4 - i) * u, "#0d0710");
    g.save(); const gr = g.createRadialGradient(x, y, 1, x, y, 0.27 * a * k); gr.addColorStop(0, "#fff"); gr.addColorStop(0.18, "#ffe36a"); gr.addColorStop(0.45, "rgba(255,40,20,.85)"); gr.addColorStop(1, "rgba(255,0,0,0)"); g.fillStyle = gr; g.fillRect(x - a * 0.5, y - a * 0.5, a, a); g.restore();
    p.ell(x, y, 1.6 * u, 6 * u * k, "#120000", 0);
    p.stroke([[x - s * 0.34 * a, y - 0.2 * b], [x + s * 0.34 * a, y - 0.46 * b]], 7 * u, "#0d0710");
  }
  // torn mouth from ear to ear
  const top = [], bot = [];
  for (let i = 0; i <= 16; i++) { const t = i / 16 * 2 - 1, x = cx + t * 0.82 * a; top.push([x, hc + 0.42 * b - t * t * 0.16 * b + (i % 2) * 2 * u]); bot.push([x, hc + 0.42 * b - t * t * 0.16 * b + (1 - t * t) * 0.46 * b * Math.min(1, k)]); }
  p.poly([...top, ...bot.slice().reverse()], "#1c0208", 3 * u);
  for (let i = 1; i < 16; i++) {
    const [x, y] = top[i], [bx, by] = bot[i], h = (by - y) * (0.35 + 0.3 * rnd_(i));
    p.poly([[x - 4 * u, y], [x + 4 * u, y], [x + (rnd_(i + 3) - 0.5) * 4 * u, y + h]], "#e9e2c4", 1.2 * u);
    if (i % 2) p.poly([[bx - 4 * u, by], [bx + 4 * u, by], [bx, by - h * 0.9]], "#d8cfae", 1.2 * u);
  }
  // cracks
  for (const [x0, y0, dx, dy] of [[-0.5, -0.75, 0.14, 0.2], [0.6, -0.55, -0.1, 0.22], [-0.82, 0.1, 0.2, 0.08], [0.15, -0.8, 0.05, 0.25]]) {
    const q = [[cx + x0 * a, hc + y0 * b]]; for (let i = 1; i < 5; i++) q.push([cx + (x0 + dx * i / 4 + (i % 2 ? 0.05 : -0.04)) * a, hc + (y0 + dy * i / 4) * b]); p.stroke(q, 1.8 * u, "#2b3438");
  }
};
export const tantalHair = (p, cx, hc, H, u) => {
  const a = H.a, b = H.b;
  for (let i = 0; i < 16; i++) {
    const s = i % 2 ? 1 : -1, k = (i >> 1) / 8, x0 = cx + s * (0.15 + 0.75 * k) * a, y0 = hc - (0.95 - 0.35 * k) * b;
    p.stroke(curve([x0, y0], [x0 + s * (0.25 + 0.2 * Math.sin(i * 3)) * a, hc + 0.1 * b], [x0 + s * (0.05 + 0.3 * k) * a, hc + (0.3 + 1.7 * k + 0.3 * Math.sin(i * 5)) * b]), (i % 3 + 1.6) * u, "#08050a");
  }
};
export const claws = (p, x, y, s, u) => { for (let i = -2; i <= 2; i++) p.stroke(curve([x + i * 3 * u, y], [x + i * 9 * u + s * 4 * u, y + 20 * u], [x + i * 11 * u, y + 40 * u - Math.abs(i) * 4 * u]), 2.6 * u, "#10080e"); };

// ---------------- animals & sky ----------------
const eyeGlow = (p, x, y, r, col = "255,210,60") => { const g = p.g, gr = g.createRadialGradient(x, y, 1, x, y, r * 4); gr.addColorStop(0, `rgba(${col},1)`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(x - r * 4, y - r * 4, r * 8, r * 8); p.ell(x, y, r, r, "#fff2b0", 0); };
export const fxBuffalo = (p, t) => {
  const d = Math.sin(t * 6.283) * 10, c = "#2b2a33";
  p.ell(330, 900, 210, 80, c, 12); p.ell(170, 850 + d, 95, 90, c, 12);
  for (const s of [-1, 1]) p.stroke([[170 + s * 45, 780 + d], [170 + s * 130, 750 + d], [170 + s * 150, 690 + d]], 26, "#8d877a");
  for (const s of [-1, 1]) p.ell(170 + s * 90, 820 + d, 34, 18, c, 8);
  p.ell(170, 905 + d, 60, 38, "#4b4650", 8); for (const s of [-1, 1]) p.ell(170 + s * 22, 905 + d, 8, 10, "#111", 0);
  for (const s of [-1, 1]) eyeGlow(p, 170 + s * 36, 835 + d, 7);
  p.stroke([[60, 975], [540, 975]], 8, "#9cc0f0");
};
export const fxDog = (p, bark) => {
  const c = "#8a6a48";
  p.ell(330, 850, 130, 70, c, 12); for (const x of [240, 290, 370, 420]) p.stroke([[x, 870], [x, 968]], 26, c);
  p.stroke([[440, 830], [500, 780], [490, 720]], 22, c); p.ell(200, 760 - bark * 14, 70, 66, c, 12);
  p.poly([[160, 720], [150, 640], [205, 705]], c, 10); p.poly([[230, 705], [275, 650], [262, 735]], c, 10);
  p.ell(148, 782, 46, 26, c, 10); p.ell(112, 774, 12, 10, "#111", 0); if (bark > 0.3) p.poly([[115, 795], [185, 800], [130, 835]], "#3a1018", 6);
  for (const x of [178, 220]) eyeGlow(p, x, 750 - bark * 14, 6);
};
export const fxCat = (p, t) => { const c = "#15121a"; p.ell(310, 890, 80, 90, c, 8); p.ell(280, 780, 62, 55, c, 8); p.poly([[228, 760], [230, 690], [275, 735]], c, 8); p.poly([[295, 732], [340, 692], [338, 768]], c, 8); p.stroke([[370, 940], [440, 920], [450, 830 + Math.sin(t * 6.283) * 30]], 22, c); for (const x of [258, 300]) { eyeGlow(p, x, 778, 9, "150,255,90"); p.ell(x, 778, 2, 9, "#000", 0); } };
export const fxOwl = (p, t) => { const c = "#6b5236"; p.ell(300, 800, 100, 140, c, 12); p.ell(300, 850, 62, 80, "#c8ac80", 0); for (const s of [-1, 1]) { p.poly([[300 + s * 30, 680], [300 + s * 90, 610], [300 + s * 90, 710]], c, 10); p.ell(300 + s * 44, 735, 40, 40, "#e8dcc0", 8); const open = t < 0.9; if (open) { eyeGlow(p, 300 + s * 44, 735, 16, "255,170,30"); p.ell(300 + s * 44, 735, 7, 7, "#000", 0); } else p.stroke([[300 + s * 44 - 22, 735], [300 + s * 44 + 22, 735]], 8); } p.poly([[285, 765], [315, 765], [300, 800]], "#d99a2b", 6); };
export const fxBat = (p, flap) => { const c = "#0b0810", y = 500, w = flap * 90; for (const s of [-1, 1]) p.poly([[300, y - 20], [300 + s * 130, y - 70 - w], [300 + s * 280, y - 20 - w], [300 + s * 210, y + 10 - w * 0.4], [300 + s * 160, y + 45 - w * 0.3], [300 + s * 100, y + 20], [300 + s * 50, y + 50], [300, y + 25]], c, 4); p.ell(300, y, 36, 48, c, 4); p.poly([[272, y - 30], [280, y - 85], [298, y - 40]], c, 4); p.poly([[328, y - 30], [320, y - 85], [302, y - 40]], c, 4); };
export const fxFrog = (p, t) => { const j = t < 0.2 ? Math.sin(t / 0.2 * Math.PI) * 120 : 0, c = "#4f7a3a"; p.ell(300, 920 - j, 130, 70, c, 14); for (const s of [-1, 1]) { p.ell(300 + s * 70, 850 - j, 38, 38, c, 12); eyeGlow(p, 300 + s * 70, 846 - j, 10); p.stroke([[300 + s * 80, 940 - j], [300 + s * 190, 972 - j * 0.5]], 28, c); } };
export const fxCloudDark = (p, seed) => { const g = p.g; for (let i = 0; i < 26; i++) { const x = 130 + ((i * 137 + seed * 53) % 340), y = 500 + ((i * 71 + seed * 29) % 60) - 30, r = 60 + ((i * 41) % 60); const gr = g.createRadialGradient(x, y - r * 0.3, 2, x, y, r); gr.addColorStop(0, "rgba(104,124,170,.34)"); gr.addColorStop(0.6, "rgba(52,66,108,.28)"); gr.addColorStop(1, "rgba(20,24,48,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); } };
