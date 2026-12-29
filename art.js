'use strict';
// ---------- Çizim yardımcıları: c = aktif canvas bağlamı ----------
const TAU = Math.PI * 2;
let c = null;
const R = (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
const RR = (x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
const O = (x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const E = (x, y, a, b, f) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fill(); };
const P = (p, f) => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.fill(); };
const LN = (x1, y1, x2, y2, s, w = 2) => { c.strokeStyle = s; c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
const TX = (s, x, y, f, size = 14, font = 'Alegreya Sans', al = 'center') => { s = tr(s); c.fillStyle = f; c.font = `700 ${size}px "${font}",sans-serif`; c.textAlign = al; c.fillText(s, x, y); };
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = s => { const v = Math.sin(s * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const glow = (x, y, r, col, a = .5) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, col + '00'); c.globalAlpha = a; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; };

// ---------- İnsanlar ----------
const SK = ['#f3cfb0', '#e8b891', '#d79d72', '#a9714a', '#7a4d33'];
const LOOK = {
  m: { skin: SK[1], hair: '#4a2e1c', hat: 'cap', hatc: '#5b5347', top: '#6d4a33', shirt: '#e9dfc8', bot: '#3b4450', vest: 1, scarf: '#d8432b' },
  f: { skin: SK[0], hair: '#7c3b1e', hs: 'bun', hat: 'wide', hatc: '#27555b', top: '#2f6b70', bot: '#2f6b70', dress: 1, apron: 1, scarf: '#d8432b' },
  kaptan: { skin: SK[0], hair: '#f1eee6', hat: 'capt', hatc: '#fff', top: '#16202e', bot: '#16202e', beard: 'full', brass: 1 },
  edgar: { skin: SK[0], hair: '#b5803c', top: '#22344a', bot: '#22344a', brass: 1, phones: 1 },
  finn: { skin: SK[0], hair: '#c2512a', hat: 'cap', hatc: '#3f5b45', top: '#4b6b4f', shirt: '#efe4c9', bot: '#4a3c30', beard: 'mous', vest: 1, fiddle: 1 },
  burke: { skin: SK[2], hair: '#1d1a19', top: '#d8d2c4', bot: '#39332f', beard: 'mous', soot: 1 },
  hale: { skin: SK[3], hair: '#191514', top: '#f2f1ea', bot: '#3b3f49', glasses: 1, coat: 1 },
  margit: { skin: SK[0], hair: '#e2bb62', hs: 'braids', top: '#f3f0e6', bot: '#8a3b34', dress: 1, apron: 1, hat: 'chef', hatc: '#fff' },
  whitlock: { skin: SK[0], hair: '#6b6660', hat: 'top', hatc: '#17181c', top: '#17181c', bot: '#2a2b31', beard: 'mous', tie: 1, wide: 1 },
  odette: { skin: SK[1], hair: '#1c1416', hs: 'bun', top: '#a3233a', bot: '#a3233a', dress: 1, feather: 1 },
  ashford: { skin: SK[0], hair: '#a88a5e', hs: 'bun', hat: 'wide', hatc: '#6d5486', top: '#8c74a8', bot: '#8c74a8', dress: 1 },
  henry: { skin: SK[0], hair: '#a77d43', hat: 'sailor', hatc: '#fff', top: '#e9edf2', bot: '#2c4a78', kid: 1 },
  lily: { skin: SK[0], hair: '#d3a350', hs: 'braids', top: '#e79aa8', bot: '#e79aa8', dress: 1, kid: 1 },
  elsie: { skin: SK[0], hair: '#e8c879', hs: 'braids', top: '#d9b23c', bot: '#d9b23c', dress: 1, kid: 1 },
  nilsen: { skin: SK[0], hair: '#cda35c', hs: 'bun', top: '#5b7a93', bot: '#45617a', dress: 1, shawl: '#b84a37' },
  grant: { skin: SK[1], hair: '#3a2a1e', hat: 'capt', hatc: '#16202e', top: '#16202e', bot: '#16202e', brass: 1 },
  thief: { skin: SK[1], hair: '#211b1a', hat: 'bowler', hatc: '#2a2622', top: '#3c3530', bot: '#2a2622', beard: 'mous' },
  lady: { skin: SK[0], hair: '#d9d6cf', hs: 'bun', top: '#5d5264', bot: '#4c4353', dress: 1, shawl: '#8e8577' },
  boy: { skin: SK[1], hair: '#5a3a22', hat: 'cap', hatc: '#6e6552', top: '#8a7a5c', bot: '#4b4136', kid: 1 },
  patron: { skin: SK[1], hair: '#5a4a38', hat: 'bowler', hatc: '#3a2f28', top: '#5a4a3a', bot: '#3b322b', beard: 'mous', wide: 1 },
};
const extraLook = i => {
  const w = rnd(i) > .5, cols = ['#7b4a3a', '#3f5d6b', '#69704a', '#5a4462', '#8a6b3d', '#38465e', '#94524e'];
  const col = cols[Math.floor(rnd(i + 9) * 7)];
  return {
    skin: SK[Math.floor(rnd(i + 3) * 5)], hair: ['#2b1c14', '#6b4526', '#b98a4a', '#1a1718', '#8c8a86'][Math.floor(rnd(i + 4) * 5)],
    hs: w ? (rnd(i + 5) > .5 ? 'bun' : 'braids') : '', hat: w ? (rnd(i + 6) > .55 ? 'wide' : '') : ['cap', 'bowler', '', 'top'][Math.floor(rnd(i + 6) * 4)],
    hatc: cols[Math.floor(rnd(i + 8) * 7)], top: col, bot: w ? col : '#37393f', dress: w, beard: !w && rnd(i + 7) > .6 ? 'mous' : '', vest: !w && rnd(i + 2) > .5, shirt: '#e9dfc8'
  };
};
function limb(x, y, a1, l1, a2, l2, w, col, end) {
  const kx = x + Math.sin(a1) * l1, ky = y + Math.cos(a1) * l1, ex = kx + Math.sin(a2) * l2, ey = ky + Math.cos(a2) * l2;
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(x, y); c.lineTo(kx, ky); c.lineTo(ex, ey); c.stroke(); c.lineCap = 'butt';
  if (end) O(ex, ey, w * .52, end);
  return [ex, ey];
}
// ayak noktası (x,y); o:{dir, ph:yürüme fazı, pose, t, s, vest:can yeleği}
function person(x, y, k, o = {}) {
  const s = (o.s || 1) * (k.kid ? .68 : 1), d = o.dir || 1, ph = o.ph, t = o.t || 0, pose = o.pose || '';
  const sw = ph == null ? 0 : Math.sin(ph), bob = ph == null ? Math.sin(t * 2 + x) * .6 : Math.abs(Math.cos(ph)) * 2.4;
  c.save(); c.translate(x, y); if (!o.nosh) E(0, 0, 17 * s, 4 * s, 'rgba(0,0,0,.24)');
  c.scale(d * s, s);
  if (pose === 'sleep') { c.rotate(-Math.PI / 2); c.translate(6, 40); }
  if (pose === 'jump') c.rotate(.12);
  const sit = pose === 'sit';
  c.translate(0, -bob + (sit ? 16 : 0));
  const bw = k.wide ? 15 : 12, skin = k.skin, arm = k.coat ? '#fff' : k.top;
  // arka kol
  let aa = [-sw * .7, -sw * .7 + .25], af = [sw * .7, sw * .7 + .35];
  if (pose === 'jump') { aa = [-1.9, -2.4]; af = [1.8, 2.3]; }
  if (pose === 'hammer') { const h = Math.sin(t * 7); af = [1.7 + h * .7, 2.2 + h * .9]; aa = [.7, 1.3]; }
  if (pose === 'shovel') { const h = Math.sin(t * 4); af = [.8 + h * .4, 1.2 + h * .3]; aa = [.5 + h * .4, 1.1 + h * .3]; }
  if (pose === 'dance') { const h = Math.sin(t * 6); af = [2.2 + h * .5, 2.8 + h * .4]; aa = [-2.2 + h * .5, -2.8 + h * .4]; }
  if (pose === 'wave') af = [2.5, 2.9 + Math.sin(t * 8) * .4];
  if (pose === 'hold') { af = [1, 1.7]; aa = [.8, 1.6]; }
  limb(-3, -61, aa[0], 13, aa[1], 12, 7, arm, skin);
  // bacaklar / etek
  if (k.dress) {
    if (!sit) { E(-5 + sw * 7, -2, 6, 3.4, '#221b1a'); E(5 - sw * 7, -2, 6, 3.4, '#221b1a'); }
    c.fillStyle = k.bot; c.beginPath(); c.moveTo(-9, -46); c.lineTo(9, -46); c.quadraticCurveTo(13, -24, 17 + sw * 3, -5); c.quadraticCurveTo(0, 1, -17 + sw * 3, -5); c.quadraticCurveTo(-13, -24, -9, -46); c.fill();
    c.fillStyle = 'rgba(0,0,0,.13)'; c.beginPath(); c.moveTo(-9, -46); c.lineTo(-3, -46); c.quadraticCurveTo(-6, -20, -8 + sw * 3, -3); c.lineTo(-17 + sw * 3, -5); c.fill();
    if (k.apron) P([-6, -46, 9, -46, 14 + sw * 2, -12, -3 + sw * 2, -10], '#f6f2e7');
  } else if (sit) { limb(-2, -36, 1.4, 16, .1, 16, 9, k.bot, '#201a18'); limb(3, -36, 1.5, 16, .05, 16, 9, k.bot, '#201a18'); }
  else {
    const l1 = pose === 'jump' ? .9 : sw * .55, l2 = pose === 'jump' ? -.5 : -sw * .55, dn = pose === 'dance' ? Math.sin(t * 6) * .4 : 0;
    const a = limb(-3, -37, l2 - dn, 17, l2 - (l2 > 0 ? 0 : .35) - dn, 17, 9, k.bot); E(a[0] + 3, a[1] + 1, 7, 3.6, '#201a18');
    const b = limb(3, -37, l1 + dn, 17, l1 - (l1 > 0 ? 0 : .35) + dn, 17, 9, k.bot); E(b[0] + 3, b[1] + 1, 7, 3.6, '#201a18');
  }
  // gövde
  c.fillStyle = k.top; c.beginPath(); c.moveTo(-bw + 2, -66); c.quadraticCurveTo(0, -71, bw - 2, -66); c.lineTo(bw, -37 + (k.dress ? -8 : 0)); c.lineTo(-bw, -37 + (k.dress ? -8 : 0)); c.fill();
  c.fillStyle = 'rgba(0,0,0,.14)'; c.fillRect(-bw, -64, 6, 26 - (k.dress ? 8 : 0));
  if (k.vest) { P([2, -68, 10, -66, 9, -40, 4, -40], k.shirt); LN(-8, -66, -8, -38, 'rgba(0,0,0,.35)', 2.5); LN(9, -66, 9, -38, 'rgba(0,0,0,.35)', 2.5); }
  if (k.apron) { P([-4, -64, 9, -64, 9, -45, -6, -45], '#f6f2e7'); LN(-9, -46, 9, -46, '#e2dccb', 2); }
  if (k.brass) for (let i = 0; i < 4; i++) { O(3, -62 + i * 6, 1.3, '#e8c35a'); O(8, -62 + i * 6, 1.3, '#e8c35a'); }
  if (k.tie) { P([1, -68, 9, -67, 5, -48], '#fff'); P([3, -66, 9, -66, 6, -62], '#8b1f2c'); }
  if (k.coat) { c.fillStyle = '#fff'; c.fillRect(-bw, -46, bw * 2, 22); LN(5, -64, 5, -26, '#cfd3d6', 1.5); }
  if (k.shawl) P([-13, -67, 13, -67, 10, -52, 0, -46, -12, -52], k.shawl);
  if (o.vest) { RR(-bw - 2, -66, bw * 2 + 4, 25, 4, '#efe6d2'); for (let i = 0; i < 3; i++) LN(-bw + 3 + i * 8, -64, -bw + 3 + i * 8, -43, '#c9bb9b', 2); LN(-bw - 2, -53, bw + 2, -53, '#c6512f', 3); }
  if (k.scarf) { RR(-9, -72, 20, 7, 3, k.scarf); limb(-7, -68, -.5 - sw * .3, 9, -.7 + Math.sin(t * 5) * .2, 9, 5, k.scarf); }
  // baş
  R(-3, -73, 7, 8, skin);
  if (k.hs === 'braids') { limb(-8, -80, -.1 - sw * .15, 12, .1, 10, 5, k.hair); }
  O(1, -81, 11.5, skin);
  c.fillStyle = k.hair; c.beginPath(); c.arc(0, -83, 12, Math.PI * .72, Math.PI * 1.86); c.quadraticCurveTo(3, -88, -2, -83); c.lineTo(-6, -76); c.fill();
  if (k.hs === 'bun') O(-10, -88, 6, k.hair);
  O(-3, -79, 2.6, skin);
  const bl = (t * .7 + x * .01) % 3 < .1;
  R(5.4, -83, 2.2, bl ? .8 : 3.6, '#1c1715'); R(10, -83, 1.7, bl ? .8 : 3.6, '#1c1715');
  c.fillStyle = 'rgba(200,80,60,.28)'; c.beginPath(); c.arc(4.5, -76.5, 2.6, 0, TAU); c.fill();
  LN(6, -74.2, 10, -74.6, '#8b4a3b', 1.2);
  if (k.beard === 'full') { c.fillStyle = k.hair; c.beginPath(); c.moveTo(-3, -78); c.quadraticCurveTo(4, -79, 12.5, -78); c.quadraticCurveTo(12, -64, 4, -64); c.quadraticCurveTo(-3, -67, -3, -78); c.fill(); }
  if (k.beard === 'mous') RR(4, -77.6, 9, 2.8, 1.4, k.hair);
  if (k.glasses) { c.strokeStyle = '#3a3a3a'; c.lineWidth = 1.2; c.strokeRect(3.6, -84, 5, 5); c.strokeRect(9.4, -84, 4, 5); }
  if (k.soot) { c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-2, -78, 5, 2); c.fillRect(-8, -56, 9, 3); }
  if (k.phones) { c.strokeStyle = '#222'; c.lineWidth = 2; c.beginPath(); c.arc(0, -83, 13, Math.PI * 1.05, Math.PI * 1.9); c.stroke(); O(-3, -79, 4, '#222'); }
  if (k.feather) { P([-2, -93, 4, -112, 8, -95], '#f1d27a'); R(-9, -93, 20, 3, '#f1d27a'); }
  const h = k.hatc;
  if (k.hat === 'cap') { c.fillStyle = h; c.beginPath(); c.ellipse(-1, -90, 13.5, 6.5, -.05, 0, TAU); c.fill(); RR(5, -90, 12, 3.4, 2, h); }
  if (k.hat === 'bowler') { c.fillStyle = h; c.beginPath(); c.arc(0, -90, 10, Math.PI, 0); c.fill(); RR(-14, -91, 29, 3, 1.5, h); }
  if (k.hat === 'top') { R(-9, -110, 19, 20, h); RR(-14, -92, 29, 3.4, 1.5, h); R(-9, -96, 19, 4, '#7a2130'); }
  if (k.hat === 'wide') { E(0, -91, 21, 4.6, h); c.beginPath(); c.arc(-1, -91, 10, Math.PI, 0); c.fill(); R(-11, -95, 20, 3, 'rgba(255,255,255,.5)'); O(-9, -95, 3.6, '#e9b6a6'); }
  if (k.hat === 'capt') { RR(-13, -98, 27, 8, 4, h); R(-11, -92, 23, 4, '#11161f'); RR(5, -90, 13, 3, 1.5, '#0c0f15'); O(7, -94, 2.2, '#e8c35a'); }
  if (k.hat === 'sailor') { RR(-12, -95, 24, 6, 3, h); R(-11, -90, 22, 2, '#2c4a78'); }
  if (k.hat === 'chef') { RR(-10, -106, 21, 15, 6, h); }
  // ön kol
  const hd = limb(2, -61, af[0], 13, af[1], 12, 7, arm, skin);
  if (pose === 'hammer') { c.save(); c.translate(hd[0], hd[1]); c.rotate(-af[1] + .3); R(-1.5, -4, 3, 20, '#8a6238'); R(-6, 14, 12, 7, '#5b6068'); c.restore(); }
  if (pose === 'shovel') { LN(hd[0] - 12, hd[1] - 10, hd[0] + 24, hd[1] + 18, '#8a6238', 3); P([hd[0] + 20, hd[1] + 10, hd[0] + 36, hd[1] + 22, hd[0] + 22, hd[1] + 28], '#6b7078'); }
  if (k.fiddle && pose === 'play') { E(12, -64, 11, 5, '#9b4f22'); LN(20, -64, 32, -66, '#3a2114', 3); LN(8 + Math.sin(t * 9) * 8, -74, 18 + Math.sin(t * 9) * 8, -50, '#f1e6cc', 1.6); }
  c.restore();
}

// ---------- Gökyüzü, deniz, gemi dış görünüşü ----------
function sky(w, h, n) { // n: 0 gündüz, 1 gece
  const mix = (a, b) => { const f = i => Math.round(lerp(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), n)); return `rgb(${f(1)},${f(3)},${f(5)})`; };
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, mix('#4f9fae', '#04161d')); g.addColorStop(.6, mix('#a9d3cd', '#0d3a44')); g.addColorStop(1, mix('#f6dcae', '#1d5a5f'));
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  if (n > .4) { c.fillStyle = '#fff'; for (let i = 0; i < 90; i++) { c.globalAlpha = (n - .4) * (rnd(i + 50) * .9 + .2); const r = rnd(i + 7) * 1.5 + .5; c.fillRect(rnd(i) * w, rnd(i + 20) * h * .8, r, r); } c.globalAlpha = 1; }
}
function cloud(x, y, s, a = .8) { c.globalAlpha = a; E(x, y, 50 * s, 13 * s, '#fff'); E(x - 18 * s, y - 9 * s, 22 * s, 14 * s, '#fff'); E(x + 14 * s, y - 12 * s, 27 * s, 17 * s, '#fff'); c.globalAlpha = 1; }
function sea(y, w, h, t, n = 0) {
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, n > .5 ? '#0e4650' : '#2f8a8c'); g.addColorStop(1, n > .5 ? '#021217' : '#0d4a55'); c.fillStyle = g; c.fillRect(0, y, w, h);
  c.strokeStyle = n > .5 ? 'rgba(170,230,225,.16)' : 'rgba(255,255,255,.35)'; c.lineWidth = 1.6;
  for (let i = 0; i < 40; i++) { const yy = y + 5 + (i / 40) ** 1.5 * h, l = 12 + (i / 40) * 46, xx = ((rnd(i) * w * 1.3 + t * (6 + i * .5)) % (w + 120)) - 60; c.beginPath(); c.moveTo(xx, yy); c.quadraticCurveTo(xx + l / 2, yy - 3 - Math.sin(t + i) * 2, xx + l, yy); c.stroke(); }
}
function ship(x, y, s, o = {}) { // boy 940, su hattı y
  const t = o.t || 0, lit = o.lit;
  c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s); c.rotate(o.tilt || 0);
  if (!o.nosmoke) for (let f = 0; f < 3; f++) for (let i = 0; i < 6; i++) { const q = ((t * .16 + i / 6 + f * .1) % 1); c.globalAlpha = (1 - q) * .33; O(-150 + f * 125 + q * 130, -205 - q * 70, 9 + q * 26, lit ? '#6c7f82' : '#5d5a58'); } c.globalAlpha = 1;
  LN(-345, -60, -330, -235, '#6a4a2a', 4); LN(330, -60, 322, -225, '#6a4a2a', 4);
  LN(-330, -235, 322, -225, 'rgba(20,20,20,.4)', 1); LN(-330, -235, -455, -78, 'rgba(20,20,20,.4)', 1); LN(322, -225, 448, -70, 'rgba(20,20,20,.4)', 1);
  for (let f = 0; f < 4; f++) { const fx = -170 + f * 125; P([fx - 19, -108, fx + 19, -108, fx + 26, -198, fx - 12, -198], '#d7a04a'); P([fx + 6, -108, fx + 19, -108, fx + 26, -198, fx + 12, -198], 'rgba(90,40,0,.2)'); P([fx - 14, -180, fx + 24, -180, fx + 26, -204, fx - 12, -204], '#1b1a1c'); }
  RR(-262, -112, 520, 14, 2, '#efe8d8'); RR(-285, -98, 570, 18, 2, '#fbf6ea'); RR(-300, -80, 625, 18, 2, '#e6dfcd');
  for (let i = 0; i < 9; i++) { RR(-215 + i * 52, -122, 30, 9, 4, '#f6efe0'); }
  for (let i = 0; i < 44; i++) { const on = lit && rnd(i + 4) > .15; R(-278 + i * 12.7, -93, 6, 7, on ? '#ffdf8a' : '#456a70'); R(-292 + i * 13.8, -75, 6, 7, lit && rnd(i) > .2 ? '#ffdf8a' : '#456a70'); }
  c.fillStyle = '#17191e'; c.beginPath(); c.moveTo(-466, -76); c.lineTo(-300, -62); c.lineTo(325, -62); c.lineTo(462, -72); c.quadraticCurveTo(455, -30, 405, -16); c.lineTo(398, 16); c.lineTo(-440, 16); c.quadraticCurveTo(-448, -30, -466, -76); c.fill();
  c.strokeStyle = '#d7a04a'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-463, -70); c.lineTo(-300, -57); c.lineTo(325, -57); c.lineTo(460, -66); c.stroke();
  P([-445, 2, 401, 2, 398, 16, -440, 16], '#a5342a');
  for (let i = 0; i < 48; i++) { O(-405 + i * 17, -42, 2.6, lit && rnd(i + 2) > .25 ? '#ffdf8a' : '#6e8b90'); if (i < 46) O(-398 + i * 17, -24, 2.6, lit && rnd(i + 60) > .3 ? '#ffdf8a' : '#6e8b90'); }
  if (o.name) TX('TITANIC', -385, -52, '#f3ead3', 13, 'Limelight');
  // kıç tarafı: geminin adı ve bağlı olduğu liman
  R(347, -55, 86, 34, '#17191e'); c.save(); c.translate(390, 0); if (o.flip) c.scale(-1, 1); TX('TITANIC', 0, -40, '#f3ead3', 15, 'Limelight'); TX('LIVERPOOL', 0, -26, '#f3ead3', 12, 'Limelight'); c.restore();
  c.restore();
}
function iceberg(x, y, s, n = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  P([-150, 20, -120, -60, -88, -70, -60, -165, -20, -230, 14, -190, 46, -205, 84, -90, 118, -70, 150, 20], n ? '#9cc9cf' : '#d7eef0');
  P([-20, -230, 14, -190, 2, -90, 34, -30, 20, 20, 150, 20, 118, -70, 84, -90, 46, -205, 14, -190], n ? '#6fa6b1' : '#a9d3da');
  P([-60, -165, -20, -230, -28, -120, -70, -40, -88, -70], n ? '#d5eff0' : '#fff'); P([46, -205, 84, -90, 60, -100], n ? '#8dbfc8' : '#c9e7ea');
  c.restore();
}

// ---------- Mobilyalar (y = zemin) ----------
const F = {
  porthole(x, y, n) { O(x, y, 15, '#b98b3e'); O(x, y, 11, n > .5 ? '#0c3a44' : '#9fd6d6'); if (n > .5) { R(x - 4, y - 4, 1.6, 1.6, '#fff'); } else P([x - 8, y + 3, x + 2, y - 8, x + 6, y - 6, x - 4, y + 7], 'rgba(255,255,255,.4)'); },
  win(x, y, w, h, n) { R(x - 4, y - 4, w + 8, h + 8, '#efe6d0'); R(x, y, w, h, n > .5 ? '#0c3a44' : '#a7d8d4'); R(x, y + h * .66, w, h * .34, n > .5 ? '#072830' : '#3f9595'); R(x + w / 2 - 1.5, y, 3, h, '#efe6d0'); R(x, y + h * .32, w, 3, '#efe6d0'); },
  lamp(x, y, l = 1) { LN(x, y, x, y + 22, '#9a7434', 2); P([x - 13, y + 32, x + 13, y + 32, x + 7, y + 20, x - 7, y + 20], '#e9cf92'); if (l) glow(x, y + 36, 70, '#ffe6a0', .42 * l); },
  chand(x, y, l = 1) { LN(x, y, x, y + 26, '#b98b3e', 3); for (let i = -2; i <= 2; i++) { LN(x, y + 26, x + i * 17, y + 36 - Math.abs(i) * 3, '#b98b3e', 2.5); O(x + i * 17, y + 32 - Math.abs(i) * 3, 5, l ? '#fff3c4' : '#a99'); } if (l) glow(x, y + 34, 120, '#ffe6a0', .4 * l); },
  bed(x, y, w = 110, col = '#7e3340') { R(x, y - 58, 7, 58, '#5a3a22'); R(x + w - 7, y - 42, 7, 42, '#5a3a22'); R(x + 4, y - 26, w - 8, 10, '#6e4a2c'); RR(x + 6, y - 38, w - 12, 14, 4, '#f3ecdc'); RR(x + 38, y - 40, w - 46, 18, 4, col); RR(x + 9, y - 46, 26, 12, 5, '#fff'); },
  bunk(x, y, col = '#6b7a55') { for (const b of [0, 74]) { R(x, y - 34 - b, 108, 7, '#8f9399'); RR(x + 3, y - 46 - b, 102, 13, 4, '#ece4d2'); RR(x + 32, y - 47 - b, 73, 14, 4, col); RR(x + 6, y - 52 - b, 23, 10, 4, '#fff'); } R(x - 3, y - 142, 6, 142, '#7d828a'); R(x + 105, y - 142, 6, 142, '#7d828a'); },
  table(x, y, w = 80, cl = '#f6f1e4') { R(x + w / 2 - 4, y - 36, 8, 36, '#4d301c'); E(x + w / 2, y - 2, 18, 4, '#3d2614'); RR(x, y - 42, w, 7, 3, '#5f3c22'); if (cl) { P([x + 2, y - 43, x + w - 2, y - 43, x + w - 6, y - 24, x + w * .8, y - 30, x + w * .5, y - 22, x + w * .2, y - 30, x + 6, y - 24], cl); } },
  dish(x, y) { E(x, y, 9, 2.4, '#fff'); R(x + 12, y - 11, 5, 7, 'rgba(220,240,240,.85)'); R(x + 14, y - 4, 1.4, 4, '#dfe9e9'); },
  chair(x, y, f = 1, col = '#8a2f36') { R(x - 9, y - 24, 3, 24, '#4d301c'); R(x + 7, y - 24, 3, 24, '#4d301c'); RR(x - 11, y - 28, 22, 6, 2, col); RR(x + (f > 0 ? -12 : 8), y - 58, 4, 34, 2, '#4d301c'); },
  arm(x, y, col = '#2f5d4a') { RR(x - 26, y - 56, 52, 44, 10, col); RR(x - 32, y - 38, 13, 32, 6, col); RR(x + 19, y - 38, 13, 32, 6, col); RR(x - 19, y - 32, 38, 16, 5, 'rgba(255,255,255,.14)'); R(x - 26, y - 7, 5, 7, '#3d2614'); R(x + 21, y - 7, 5, 7, '#3d2614'); },
  palm(x, y) { P([x - 13, y - 24, x + 13, y - 24, x + 9, y, x - 9, y], '#b5673c'); for (let i = -3; i <= 3; i++) { c.strokeStyle = i % 2 ? '#3b7a4a' : '#4f965a'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y - 24); c.quadraticCurveTo(x + i * 9, y - 84, x + i * 17, y - 62 + Math.abs(i) * 6 - 14); c.stroke(); } },
  books(x, y, w = 100, h = 130) { R(x, y - h, w, h, '#4a2d19'); for (let r = 0; r < 4; r++) { const yy = y - h + 6 + r * (h - 6) / 4; R(x + 5, yy, w - 10, (h - 6) / 4 - 6, '#2d1a0d'); for (let i = 0; i < (w - 14) / 8; i++) { const bh = 14 + rnd(i + r * 20) * 9; R(x + 7 + i * 8, yy + (h - 6) / 4 - 6 - bh, 6, bh, ['#8a2f36', '#c9a24e', '#2f6b70', '#5a4462', '#e0d5bb'][Math.floor(rnd(i * 3 + r) * 5)]); } } },
  piano(x, y) { R(x + 8, y - 34, 7, 34, '#151214'); R(x + 100, y - 34, 7, 34, '#151214'); RR(x, y - 58, 118, 26, 4, '#1f1a1c'); P([x + 30, y - 58, x + 118, y - 58, x + 110, y - 104, x + 62, y - 96], '#2a2326'); R(x - 8, y - 48, 34, 7, '#fff'); for (let i = 0; i < 5; i++) R(x - 6 + i * 7, y - 48, 3, 4, '#111'); },
  pic(x, y, w, h, i = 0) { R(x - 5, y - 5, w + 10, h + 10, '#b98b3e'); R(x, y, w, h, ['#6f9a94', '#c69f73', '#54707c'][i % 3]); P([x, y + h, x + w * .35, y + h * .4, x + w * .6, y + h * .7, x + w * .8, y + h * .5, x + w, y + h], ['#3f6a52', '#7a4a35', '#2c4450'][i % 3]); O(x + w * .75, y + h * .25, h * .1, '#f6e3b0'); },
  crate(x, y, w = 50, h = 44, col = '#a57a45') { R(x, y - h, w, h, col); c.strokeStyle = 'rgba(60,35,10,.55)'; c.lineWidth = 4; c.strokeRect(x + 2, y - h + 2, w - 4, h - 4); LN(x + 3, y - 3, x + w - 3, y - h + 3, 'rgba(60,35,10,.45)', 4); },
  barrel(x, y) { c.fillStyle = '#8a5a30'; c.beginPath(); c.moveTo(x - 13, y); c.quadraticCurveTo(x - 20, y - 21, x - 13, y - 42); c.lineTo(x + 13, y - 42); c.quadraticCurveTo(x + 20, y - 21, x + 13, y); c.fill(); R(x - 17, y - 32, 34, 4, '#3e3a38'); R(x - 17, y - 14, 34, 4, '#3e3a38'); },
  boiler(x, y, t) { O(x, y - 76, 74, '#3b3634'); O(x, y - 76, 67, '#4d4643'); for (let i = 0; i < 14; i++) O(x + Math.cos(i / 14 * TAU) * 62, y - 76 + Math.sin(i / 14 * TAU) * 62, 2.6, '#7d746e'); for (const k of [-30, 30]) { const fl = .75 + Math.sin(t * 9 + k + x) * .2; O(x + k, y - 58, 21, '#262120'); O(x + k, y - 58, 16, '#ff7a2a'); O(x + k, y - 54, 9 * fl + 2, '#ffd56a'); for (let b = -1; b < 2; b++) R(x + k - 1.5 + b * 9, y - 74, 3, 32, '#262120'); glow(x + k, y - 50, 95 * fl, '#ff7a2a', .35); } O(x, y - 112, 10, '#e9e2d0'); LN(x, y - 112, x + Math.cos(t) * 7, y - 116, '#a22', 1.6); R(x - 12, y - 214, 24, 66, '#3b3634'); },
  car(x, y) { RR(x + 6, y - 44, 116, 24, 7, '#8d2430'); P([x + 48, y - 44, x + 56, y - 82, x + 112, y - 82, x + 116, y - 44], '#1f1b1d'); R(x + 62, y - 76, 20, 26, '#8fc0c4'); R(x + 87, y - 76, 20, 26, '#8fc0c4'); O(x + 10, y - 38, 7, '#e8c35a'); for (const k of [28, 100]) { O(x + k, y - 16, 17, '#181517'); O(x + k, y - 16, 11, '#c9a24e'); O(x + k, y - 16, 4, '#181517'); } },
};

// ---------- Gemi odaları: x sol, y tavan, w genişlik, zemin y+216 ----------
const wall = (x, y, w, a, b, st) => { R(x, y, w, 216, a); if (st) { c.fillStyle = st; for (let i = 6; i < w; i += 22) c.fillRect(x + i, y, 5, 150); } R(x, y + 150, w, 66, b); R(x, y + 147, w, 4, 'rgba(255,240,200,.35)'); for (let i = 10; i < w - 40; i += 64) { c.strokeStyle = 'rgba(0,0,0,.16)'; c.lineWidth = 2; c.strokeRect(x + i, y + 160, 52, 42); } R(x, y, w, 6, 'rgba(0,0,0,.22)'); };
const steel = (x, y, w, a = '#5e6a6c') => { R(x, y, w, 216, a); for (let i = 0; i < w; i += 70) { R(x + i, y, 5, 216, 'rgba(0,0,0,.18)'); for (let j = 12; j < 216; j += 24) O(x + i + 12, y + j, 1.8, 'rgba(255,255,255,.16)'); } R(x, y + 18, w, 9, 'rgba(0,0,0,.24)'); R(x, y + 34, w, 5, '#a5553a'); };
const ROOMS = {
  bridge(x, y, w, f, t, n, l) { wall(x, y, w, '#e8e0cb', '#7a5132'); for (let i = 0; i < 4; i++) F.win(x + 22 + i * 78, y + 36, 58, 62, n); const wx = x + 215; R(wx - 5, f - 48, 10, 48, '#5f3c22'); c.strokeStyle = '#8a5a30'; c.lineWidth = 6; c.beginPath(); c.arc(wx, f - 66, 25, 0, TAU); c.stroke(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + Math.sin(t * .5) * .3; LN(wx, f - 66, wx + Math.cos(a) * 35, f - 66 + Math.sin(a) * 35, '#6e4426', 4); } O(wx, f - 66, 6, '#e8c35a'); for (const k of [55, 290]) { R(x + k - 5, f - 58, 10, 58, '#b98b3e'); O(x + k, f - 68, 17, '#d7a04a'); O(x + k, f - 68, 12, '#fff'); LN(x + k, f - 68, x + k + 6, f - 76, '#a22', 3); } F.lamp(x + w / 2, y, l); },
  telsiz(x, y, w, f, t, n, l) { wall(x, y, w, '#6d8f88', '#5f3c22'); F.porthole(x + 40, y + 60, n); R(x + 90, f - 46, 130, 8, '#5f3c22'); R(x + 96, f - 38, 7, 38, '#4d301c'); R(x + 206, f - 38, 7, 38, '#4d301c'); RR(x + 100, f - 92, 52, 46, 3, '#8a5a30'); for (let i = 0; i < 3; i++) O(x + 112 + i * 14, f - 76, 5, '#e8c35a'); RR(x + 160, f - 84, 40, 38, 3, '#2d2a2c'); const sp = Math.sin(t * 13) > .3; O(x + 180, f - 66, 7, sp ? '#bff4ff' : '#456'); if (sp) glow(x + 180, f - 66, 40, '#9fefff', .6); for (let i = 0; i < 4; i++) R(x + 108 + i * 22, y + 46, 16, 20, '#f3ead3'); F.lamp(x + 60, y, l); },
  gym(x, y, w, f, t, n, l) { wall(x, y, w, '#f0e7d2', '#8a6238'); F.win(x + 24, y + 34, 60, 58, n); F.win(x + 196, y + 34, 60, 58, n); R(x + 40, f - 22, 78, 6, '#2d2a2c'); O(x + 48, f - 26, 15, '#4d4a4c'); O(x + 48, f - 26, 10, '#f0e7d2'); LN(x + 78, f - 22, x + 72, f - 52, '#2d2a2c', 4); LN(x + 108, f - 22, x + 112, f - 58, '#2d2a2c', 4); RR(x + 63, f - 56, 20, 5, 2, '#5a3a22'); P([x + 172, f - 50, x + 222, f - 50, x + 232, f, x + 164, f], '#7a5132'); RR(x + 160, f - 70, 74, 22, 10, '#a0643a'); O(x + 236, f - 74, 10, '#a0643a'); F.lamp(x + 140, y, l); },
  gezinti(x, y, w, f, t, n) { R(x, y, w, 216, n > .5 ? '#0d3a44' : '#9fd6d3'); R(x, y + 118, w, 98, n > .5 ? '#0a2c35' : '#3a8f90'); for (let i = 0; i < w; i += 100) { R(x + i, y, 8, 216, '#f3ead3'); } R(x, y, w, 24, '#f3ead3'); R(x, f - 62, w, 5, '#e6dbc0'); for (let i = 0; i < w; i += 20) R(x + i, f - 58, 2.5, 58, '#efe6d0'); for (let i = 0; i < 3; i++) { const q = x + 60 + i * (w - 120) / 3; P([q, f - 16, q + 58, f - 16, q + 82, f - 54, q + 76, f - 56, q + 54, f - 22, q, f - 22], '#a0713d'); LN(q + 8, f - 18, q + 8, f, '#7a5128', 4); LN(q + 56, f - 18, q + 60, f, '#7a5128', 4); } },
  okuma(x, y, w, f, t, n, l) { wall(x, y, w, '#f1e9dc', '#d9ccb2', 'rgba(170,120,120,.14)'); F.books(x + 14, f, 96); F.books(x + w - 108, f, 94); F.win(x + 170, y + 34, 84, 74, n); F.arm(x + 160, f, '#9c5560'); F.table(x + 206, f, 50, null); O(x + 230, f - 56, 9, '#e9cf92'); F.arm(x + 296, f, '#9c5560'); F.chand(x + w / 2, y, l); },
  salon(x, y, w, f, t, n, l) { wall(x, y, w, '#355f57', '#5a3a22', 'rgba(230,200,120,.13)'); F.pic(x + 36, y + 50, 74, 54, 0); F.pic(x + 330, y + 50, 74, 54, 1); F.win(x + 178, y + 34, 74, 78, n); R(x + 20, f - 4, w - 40, 4, '#8a2f36'); F.piano(x + 46, f); F.arm(x + 300, f, '#b5803c'); F.arm(x + 392, f, '#b5803c'); F.chand(x + 120, y, l); F.chand(x + 330, y, l); },
  sigara(x, y, w, f, t, n, l) { wall(x, y, w, '#5a2f22', '#3d2015', 'rgba(230,180,90,.12)'); R(x + 196, f - 92, 100, 92, '#d9d0bd'); R(x + 212, f - 62, 68, 62, '#241a16'); const fl = Math.sin(t * 8) * 5; P([x + 222, f, x + 236, f - 34 - fl, x + 246, f - 18, x + 256, f - 40 + fl, x + 270, f], '#ff8a34'); glow(x + 246, f - 20, 100, '#ff8a34', .4); F.pic(x + 206, y + 38, 80, 56, 2); F.arm(x + 60, f, '#2f5d4a'); F.arm(x + 150, f, '#2f5d4a'); F.table(x + 330, f, 84, '#2f6b4a'); for (let i = 0; i < 4; i++) R(x + 342 + i * 15, f - 47, 9, 4, '#fff'); F.chair(x + 318, f, 1); F.chair(x + 432, f, -1); F.chand(x + 372, y, l); },
  kafe(x, y, w, f, t, n, l) { R(x, y, w, 216, '#e9efe0'); c.strokeStyle = 'rgba(70,120,80,.32)'; c.lineWidth = 2; for (let i = -200; i < w; i += 26) { c.beginPath(); c.moveTo(x + clamp(i, 0, w), y + clamp(-i, 0, 200)); c.lineTo(x + clamp(i + 200, 0, w), y + clamp(w - i, 0, 200)); c.stroke(); } for (let i = 0; i < 3; i++) F.win(x + 50 + i * 155, y + 30, 92, 82, n); F.palm(x + 24, f); F.palm(x + w - 26, f); for (const k of [90, 230, 370]) { F.table(x + k, f, 58); F.dish(x + k + 20, f - 45); F.chair(x + k - 8, f, 1, '#4f8a66'); F.chair(x + k + 66, f, -1, '#4f8a66'); } F.lamp(x + 180, y, l); F.lamp(x + 330, y, l); },
  suit(x, y, w, f, t, n, l) { wall(x, y, w, '#c9a9a4', '#efe6d6', 'rgba(255,255,255,.22)'); F.win(x + 150, y + 36, 80, 72, n); F.pic(x + 40, y + 56, 60, 44, 1); R(x + 30, f - 76, 96, 76, '#f3ead3'); R(x + 42, f - 50, 72, 50, '#241a16'); O(x + 78, f - 90, 11, '#d7a04a'); F.arm(x + 186, f, '#7d5a8c'); F.table(x + 236, f, 52); F.palm(x + 316, f); F.bed(x + 356, f, 126, '#6d5486'); F.chand(x + 190, y, l); F.lamp(x + 420, y, l); },
  kamara1(x, y, w, f, t, n, l) { wall(x, y, w, '#d8cfb4', '#8a6238', 'rgba(120,140,100,.16)'); F.bed(x + 24, f, 122, '#2f6b70'); F.porthole(x + 84, y + 66, n); R(x + 194, y + 6, 8, 210, '#7a5132'); F.bed(x + 262, f, 122, '#8a2f36'); F.porthole(x + 322, y + 66, n); F.table(x + 208, f, 44); F.lamp(x + 60, y, l); F.lamp(x + 290, y, l); },
  restoran(x, y, w, f, t, n, l) { wall(x, y, w, '#e7dcc1', '#a5834f', 'rgba(190,140,60,.14)'); for (const k of [70, 235, 400]) F.win(x + k - 30, y + 36, 62, 80, n); for (const k of [55, 215, 375]) { F.table(x + k, f, 76); F.dish(x + k + 16, f - 45); F.dish(x + k + 48, f - 45); R(x + k + 36, f - 60, 3, 16, '#e8c35a'); O(x + k + 37, f - 62, 2.6, '#ffdf8a'); F.chair(x + k - 8, f, 1, '#b04a4f'); F.chair(x + k + 84, f, -1, '#b04a4f'); } F.chand(x + 150, y, l); F.chand(x + 350, y, l); },
  magaza(x, y, w, f, t, n, l) { wall(x, y, w, '#3f6e78', '#5f3c22'); for (let r = 0; r < 3; r++) { R(x + 28, y + 56 + r * 34, 170, 5, '#c9a24e'); for (let i = 0; i < 8; i++) RR(x + 34 + i * 20, y + 40 + r * 34, 13, 16, 3, ['#d8432b', '#f3ead3', '#e8c35a', '#7fb3a8'][(i + r) % 4]); } RR(x + 40, f - 46, 150, 46, 3, '#8a5a30'); R(x + 36, f - 50, 158, 6, '#c9a24e'); R(x + 270, y + 50, 70, 80, '#cfe6e4'); c.strokeStyle = '#c9a24e'; c.lineWidth = 5; c.strokeRect(x + 270, y + 50, 70, 80); F.arm(x + 306, f, '#8a2f36'); for (let i = 0; i < 6; i++) { R(x + 380, y + 60 + i * 14, 12, 7, i % 2 ? '#d8432b' : '#fff'); } F.lamp(x + 115, y, l); F.lamp(x + 306, y, l); },
  kamara2(x, y, w, f, t, n, l) { wall(x, y, w, '#dfe3d6', '#9b7a50'); for (const k of [20, 210, 400]) { F.bunk(x + k + 6, f, '#3f6e78'); F.porthole(x + k + 145, y + 70, n); if (k) R(x + k - 16, y + 6, 7, 210, '#7a5132'); } F.lamp(x + 160, y, l); F.lamp(x + 380, y, l); },
  kutuphane(x, y, w, f, t, n, l) { wall(x, y, w, '#4c5b3f', '#5a3a22'); for (const k of [10, 122, 382, 490]) F.books(x + k, f, 104, 150); F.win(x + 262, y + 34, 84, 74, n); F.table(x + 258, f, 90, null); P([x + 280, f - 44, x + 302, f - 48, x + 324, f - 44, x + 302, f - 42], '#fff'); F.chair(x + 246, f, 1); F.chair(x + 360, f, -1); F.chand(x + 304, y, l); },
  ortak(x, y, w, f, t, n, l) { wall(x, y, w, '#e9e0c8', '#a5763f'); for (const k of [60, 180, 320, 440]) F.porthole(x + k, y + 62, n); R(x + 20, f - 26, 140, 7, '#8a5a30'); R(x + 28, f - 20, 6, 20, '#6e4426'); R(x + 146, f - 20, 6, 20, '#6e4426'); F.barrel(x + 470, f); F.barrel(x + 432, f); for (let i = 0; i < 12; i++) { c.strokeStyle = 'rgba(80,50,20,.5)'; P([x + 20 + i * 40, y + 22 + Math.sin(i) * 5, x + 38 + i * 40, y + 22 + Math.sin(i) * 5, x + 29 + i * 40, y + 40 + Math.sin(i) * 5], ['#d8432b', '#2f8a8c', '#e8c35a'][i % 3]); } F.lamp(x + 140, y, l); F.lamp(x + 360, y, l); },
  yemek(x, y, w, f, t, n, l) { wall(x, y, w, '#f4eedd', '#cdbb93', 'rgba(150,170,150,.14)'); for (let i = 0; i < 6; i++) { F.win(x + 40 + i * 145, y + 36, 58, 82, n); if (i) { R(x + 5 + i * 145, y, 14, 216, '#fbf7ec'); R(x + i * 145, y, 24, 12, '#d7a04a'); } } for (let i = 0; i < 5; i++) { const k = x + 60 + i * 168; F.table(k, f, 92); F.dish(k + 18, f - 45); F.dish(k + 58, f - 45); F.chair(k - 8, f, 1, '#2f6b70'); F.chair(k + 100, f, -1, '#2f6b70'); } for (let i = 0; i < 4; i++) F.chand(x + 120 + i * 215, y, l); },
  mutfak(x, y, w, f, t, n, l) { R(x, y, w, 216, '#e6ebe6'); c.strokeStyle = 'rgba(90,120,120,.22)'; c.lineWidth = 1; for (let i = 0; i < w; i += 22) { c.beginPath(); c.moveTo(x + i, y); c.lineTo(x + i, y + 216); c.stroke(); } for (let i = 0; i < 216; i += 22) { c.beginPath(); c.moveTo(x, y + i); c.lineTo(x + w, y + i); c.stroke(); } RR(x + 30, f - 66, 180, 66, 4, '#33312f'); for (let i = 0; i < 3; i++) { RR(x + 42 + i * 56, f - 50, 44, 32, 3, '#1f1d1c'); O(x + 64 + i * 56, f - 34, 6, '#ff7a2a'); RR(x + 46 + i * 56, f - 86, 36, 20, 4, '#b5673c'); c.globalAlpha = .3; O(x + 64 + i * 56 + Math.sin(t + i) * 5, f - 100 - (t * 18 + i * 12) % 40, 9, '#fff'); c.globalAlpha = 1; } R(x + 240, y + 46, 160, 5, '#6b7078'); for (let i = 0; i < 6; i++) { O(x + 256 + i * 26, y + 68, 10, '#b5673c'); R(x + 255 + i * 26, y + 50, 2, 10, '#333'); } RR(x + 250, f - 48, 150, 48, 3, '#c9d2d0'); for (let i = 0; i < 7; i++) E(x + 276 + (i > 3 ? 50 : 0), f - 51 - (i % 4) * 5, 15, 3.6, i % 2 ? '#fff' : '#dfe6e6'); F.crate(x + 430, f, 46, 40); O(x + 444, f - 44, 7, '#d8432b'); O(x + 460, f - 44, 7, '#7aa04a'); F.lamp(x + 120, y, l); F.lamp(x + 325, y, l); },
  revir(x, y, w, f, t, n, l) { R(x, y, w, 216, '#e5efec'); R(x, y + 130, w, 86, '#b9d2cc'); F.porthole(x + 90, y + 66, n); F.porthole(x + 380, y + 66, n); F.bed(x + 30, f, 120, '#fff'); F.bed(x + 180, f, 120, '#fff'); RR(x + 340, y + 50 + 46, 0, 0, 0, '#fff'); RR(x + 420, f - 120, 60, 120, 3, '#fff'); for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) RR(x + 426 + i * 13, f - 112 + r * 30, 8, 16, 2, ['#7a4a35', '#2f6b70', '#d8a030'][(i + r) % 3]); R(x + 214, y + 40, 30, 10, '#d8432b'); R(x + 224, y + 30, 10, 30, '#d8432b'); F.table(x + 330, f, 70, null); F.lamp(x + 150, y, l); F.lamp(x + 370, y, l); },
  yemek3(x, y, w, f, t, n, l) { wall(x, y, w, '#e6e3d4', '#8f9b8c'); for (let i = 0; i < 4; i++) F.porthole(x + 90 + i * 140, y + 62, n); for (const k of [30, 220, 410]) { R(x + k, f - 42, 150, 7, '#a5763f'); R(x + k + 12, f - 36, 7, 36, '#7a5128'); R(x + k + 130, f - 36, 7, 36, '#7a5128'); for (let i = 0; i < 3; i++) { RR(x + k + 16 + i * 46, f - 50, 20, 8, 4, '#fff'); O(x + k + 26 + i * 46, f - 50, 5, '#c97a3a'); } } F.lamp(x + 150, y, l); F.lamp(x + 430, y, l); },
  kamara3(x, y, w, f, t, n, l) { steel(x, y, w, '#d3d4c8'); for (const k of [20, 270]) { F.bunk(x + k + 6, f); F.porthole(x + k + 156, y + 76, n); F.crate(x + k + 134, f, 44, 30, '#7a5132'); } R(x + 246, y, 8, 216, '#8f9399'); F.bunk(x + 384, f, '#8a5a45'); F.lamp(x + 160, y, l); F.lamp(x + 400, y, l); },
  havuz(x, y, w, f, t, n, l) { R(x, y, w, 216, '#cfe7e4'); for (let i = 0; i < w; i += 28) for (let j = 0; j < 5; j++) if ((i / 28 + j) % 2 < 1) R(x + i, y + j * 28, 28, 28, '#bcdcd8'); for (const k of [80, 250, 420]) F.porthole(x + k, y + 62, n); R(x + 50, f - 34, w - 100, 34, '#2f9a9c'); R(x + 50, f - 34, w - 100, 5, '#bff0ec'); for (let i = 0; i < 9; i++) LN(x + 70 + i * 42, f - 18 + Math.sin(t * 2 + i) * 3, x + 92 + i * 42, f - 18 + Math.cos(t * 2 + i) * 3, 'rgba(255,255,255,.5)', 2); R(x + 38, f - 40, 14, 40, '#f3ead3'); R(x + w - 52, f - 40, 14, 40, '#f3ead3'); LN(x + 76, f - 60, x + 76, f - 14, '#b98b3e', 4); LN(x + 94, f - 60, x + 94, f - 14, '#b98b3e', 4); F.lamp(x + 170, y, l); F.lamp(x + 340, y, l); },
  hamam(x, y, w, f, t, n, l) { R(x, y, w, 216, '#1f6a72'); for (let i = 0; i < w; i += 25) for (let j = 0; j < 5; j++) { P([x + i + 12, y + 30 + j * 25, x + i + 22, y + 42 + j * 25, x + i + 12, y + 54 + j * 25, x + i + 2, y + 42 + j * 25], j % 2 ? '#2f8a8c' : '#d8a34a'); } R(x, y + 150, w, 66, '#8a5a30'); for (const k of [20, 190, 360]) { R(x + k, y, 14, 216, '#e9cf92'); } for (const k of [60, 230]) { RR(x + k, f - 32, 106, 18, 8, '#b84a37'); R(x + k + 6, f - 15, 8, 15, '#4d301c'); R(x + k + 92, f - 15, 8, 15, '#4d301c'); } for (let i = 0; i < 6; i++) { c.globalAlpha = .13; O(x + (i * 71 + t * 9) % w, y + 100 + Math.sin(t + i) * 30, 34, '#fff'); } c.globalAlpha = 1; F.lamp(x + 110, y, l); F.lamp(x + 280, y, l); },
  posta(x, y, w, f, t, n, l) { wall(x, y, w, '#d9d2ba', '#7a5a3a'); for (let r = 0; r < 4; r++) for (let i = 0; i < 9; i++) { R(x + 20 + i * 24, y + 44 + r * 26, 21, 23, '#5f3c22'); if (rnd(i + r * 9) > .3) R(x + 23 + i * 24, y + 52 + r * 26, 15, 13, '#f6f1e4'); } R(x + 250, f - 44, 120, 8, '#8a5a30'); R(x + 260, f - 36, 7, 36, '#6e4426'); R(x + 354, f - 36, 7, 36, '#6e4426'); R(x + 280, f - 50, 26, 6, '#fff'); R(x + 318, f - 48, 20, 4, '#e8c35a'); for (let i = 0; i < 3; i++) { E(x + 400 + i * 32, f - 18, 21, 19, '#c9bb95'); R(x + 394 + i * 32, f - 40, 12, 7, '#a89a72'); } F.lamp(x + 130, y, l); F.lamp(x + 330, y, l); },
  camasir(x, y, w, f, t, n, l) { steel(x, y, w, '#b9c6c0'); LN(x + 16, y + 66, x + w - 16, y + 66, '#6b7078', 2); for (let i = 0; i < 9; i++) P([x + 30 + i * 50, y + 66, x + 66 + i * 50, y + 66, x + 64 + i * 50, y + 112 + Math.sin(t * 2 + i) * 3, x + 32 + i * 50, y + 112 - Math.sin(t * 2 + i) * 3], i % 3 ? '#fff' : '#e6d3c4'); for (const k of [50, 170, 290]) { RR(x + k, f - 40, 80, 40, 5, '#7d828a'); E(x + k + 40, f - 40, 40, 8, '#dff3f2'); for (let i = 0; i < 4; i++) O(x + k + 18 + i * 14, f - 45, 7, '#fff'); } F.lamp(x + 250, y, l); },
  kogus(x, y, w, f, t, n, l) { steel(x, y, w, '#8f9a92'); for (const k of [20, 160, 330, 470]) F.bunk(x + k, f, '#38465e'); F.table(x + 284, f, 38, null); F.lamp(x + 150, y, l); F.lamp(x + 460, y, l); },
  kargo(x, y, w, f, t, n, l) { steel(x, y, w, '#4a5656'); F.crate(x + 14, f, 66, 60); F.crate(x + 24, f - 60, 50, 44, '#b98b55'); F.car(x + 250, f); F.crate(x + 400, f, 74, 70); F.crate(x + 410, f - 70, 56, 46, '#b98b55'); F.barrel(x + 110, f); F.barrel(x + 150, f); LN(x + 200, f, x + 214, f - 60, '#a5342a', 5); F.lamp(x + 210, y, l * .7); },
  kazan(x, y, w, f, t, n, l) { steel(x, y, w, '#453a36'); for (let i = 0; i < 5; i++) F.boiler(x + 95 + i * 180, f, t); for (let i = 0; i < 4; i++) { P([x + 160 + i * 180, f, x + 185 + i * 180, f - 22, x + 212 + i * 180, f], '#171416'); } },
  makine(x, y, w, f, t, n, l) { steel(x, y, w, '#52605f'); for (let i = 0; i < 6; i++) { const q = x + 80 + i * 160, a = t * 3 + i; R(q - 42, y + 20, 84, 60, '#39565a'); R(q - 42, y + 72, 84, 8, '#c9a24e'); const py = y + 100 + Math.sin(a) * 16; R(q - 5, y + 78, 10, py - y - 78, '#cfd6d6'); O(q, f - 40, 30, '#2f3a3b'); O(q, f - 40, 24, '#6b7a7a'); LN(q, py, q + Math.cos(a) * 16, f - 40 + Math.sin(a) * 16, '#e1e6e4', 8); O(q + Math.cos(a) * 16, f - 40 + Math.sin(a) * 16, 6, '#c9a24e'); } R(x, f - 12, w, 12, '#2c3333'); R(x, f - 46, w, 3, '#c9a24e'); F.lamp(x + 160, y, l); F.lamp(x + 800, y, l); },
  komur(x, y, w, f, t, n, l) { steel(x, y, w, '#3b3a3a'); for (let i = 0; i < 6; i++) { P([x + 10 + i * 96, f, x + 60 + i * 96, f - 70 - rnd(i) * 34, x + 130 + i * 90, f], i % 2 ? '#141214' : '#1f1c1e'); } for (let i = 0; i < 40; i++) R(x + rnd(i) * (w - 20) + 10, f - rnd(i + 9) * 40, 6, 5, '#332e31'); F.lamp(x + 160, y, l * .8); F.lamp(x + 440, y, l * .8); },
  stair(x, y, w, f, t, n, l, d, grand) {
    if (d === 0) { if (grand) { wall(x, y, w, '#f0e7d2', '#6e4426'); c.fillStyle = n > .5 ? '#1d5a5f' : '#cdeeea'; c.beginPath(); c.ellipse(x + w / 2, y + 4, 84, 40, 0, 0, Math.PI); c.fill(); for (let i = -3; i <= 3; i++) LN(x + w / 2, y + 44, x + w / 2 + i * 26, y + 6, '#b98b3e', 2); } else wall(x + 30, y + 40, w - 60, '#efe6d0', '#efe6d0'); P([x + w / 2 - 46, f, x + w / 2 + 46, f, x + w / 2 + 46, f - 8, x + w / 2 - 46, f - 8], '#5a3a22'); RR(x + w / 2 - 32, f - 98, 64, 92, 4, '#241a16'); for (let i = 0; i < 5; i++) R(x + w / 2 - 28, f - 14 - i * 12, 56, 4, grand ? '#8a5a30' : '#7d828a'); return; }
    if (d >= 4) steel(x, y, w, d === 5 ? '#4a4a49' : '#c7c9bd'); else wall(x, y, w, grand ? '#e9dcbd' : '#dfe3d6', grand ? '#6e4426' : '#8f7a58');
    const N = 12, sw = (w - 40) / N, sh = 216 / N, a = grand ? '#8a5a30' : '#7d828a', b = grand ? '#5a3a22' : '#5c6168';
    for (let i = 0; i < N; i++) { const sx = x + 20 + i * sw, sy = f - (i + 1) * sh; R(sx, sy, sw + 1, 7, a); R(sx, sy + 7, sw + 1, sh + 6, b); if (i % 2 === 0) R(sx + 3, sy - 34, 3, 34, grand ? '#d7a04a' : '#8f9399'); }
    LN(x + 22, f - 50, x + w - 24, f - 216 - 32 + 14, grand ? '#6e3d1e' : '#6b7078', 6);
    if (grand) { O(x + 20, f - 58, 9, '#fff3c4'); R(x + 16, f - 50, 8, 50, '#d7a04a'); if (l) glow(x + 20, f - 58, 80, '#ffe6a0', .5); O(x + 62, y + 50, 17, '#d7a04a'); O(x + 62, y + 50, 13, '#fff'); LN(x + 62, y + 50, x + 62, y + 41, '#222', 2); LN(x + 62, y + 50, x + 68, y + 52, '#222', 2); } else F.lamp(x + 50, y, l);
  }
};
function lifeboat(x, f, num, drop = 0) { // güvertede asılı filika
  LN(x - 48, f, x - 48, f - 118, '#f3ead3', 5); LN(x + 48, f, x + 48, f - 118, '#f3ead3', 5); LN(x - 48, f - 118, x - 32, f - 124, '#f3ead3', 5); LN(x + 48, f - 118, x + 32, f - 124, '#f3ead3', 5);
  const y = f - 74 + drop; if (drop > 500) return;
  LN(x - 34, f - 122, x - 34, y, '#c9b98c', 1.6); LN(x + 34, f - 122, x + 34, y, '#c9b98c', 1.6);
  c.fillStyle = '#fbf6ea'; c.beginPath(); c.moveTo(x - 58, y - 6); c.quadraticCurveTo(x, y + 6, x + 58, y - 6); c.quadraticCurveTo(x + 44, y + 32, x + 26, y + 34); c.lineTo(x - 26, y + 34); c.quadraticCurveTo(x - 44, y + 32, x - 58, y - 6); c.fill();
  c.strokeStyle = '#8a5a30'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(x - 58, y - 6); c.quadraticCurveTo(x, y + 6, x + 58, y - 6); c.stroke(); c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 1.5; for (let i = 1; i < 3; i++) { c.beginPath(); c.moveTo(x - 50 + i * 4, y + 4 + i * 8); c.quadraticCurveTo(x, y + 12 + i * 8, x + 50 - i * 4, y + 4 + i * 8); c.stroke(); }
  TX(num, x, y + 24, '#a5342a', 18, 'Limelight');
}

// ---------- Liverpool sokağı ----------
const SIGNS = ['BAKERY', 'PUB', 'TAILOR', 'TEA ROOMS', 'TOBACCO', 'HATTER', 'BOOKS', 'FISH & CHIPS', 'CHEMIST', 'BARBER'];
function building(x, g, i, t) {
  const w = 250 + rnd(i) * 90, fl = 3 + Math.floor(rnd(i + 1) * 2), h = 116 + fl * 78, b = ['#9c4f3c', '#7d4336', '#b77a55', '#6d5a52', '#a8644a', '#c5a27c'][Math.floor(rnd(i + 2) * 6)];
  R(x, g - h, w - 4, h, b); c.fillStyle = 'rgba(0,0,0,.07)'; for (let r = 0; r < h; r += 13) c.fillRect(x, g - h + r, w - 4, 1.6);
  R(x - 5, g - h - 9, w + 6, 13, '#e0d3b8'); for (const k of [.2, .72]) { R(x + w * k, g - h - 48, 26, 42, '#6d3a2e'); R(x + w * k + 4, g - h - 57, 7, 11, '#c5764f'); R(x + w * k + 15, g - h - 57, 7, 11, '#c5764f'); c.globalAlpha = .2; for (let s = 0; s < 3; s++) { const q = (t * .2 + s / 3 + rnd(i)) % 1; O(x + w * k + 13 + q * 34, g - h - 62 - q * 50, 6 + q * 14, '#4d4643'); } c.globalAlpha = 1; }
  for (let r = 0; r < fl; r++) for (let j = 0; j < 4; j++) { const wx = x + 22 + j * (w - 40) / 4, wy = g - h + 24 + r * 78; R(wx - 4, wy - 5, 38, 58, '#e0d3b8'); R(wx, wy, 30, 48, rnd(i * 7 + r * 4 + j) > .7 ? '#ffe0a0' : '#39545a'); R(wx + 14, wy, 2.5, 48, '#e0d3b8'); R(wx, wy + 22, 30, 2.5, '#e0d3b8'); if (rnd(i + r * 3 + j) > .72) { R(wx - 4, wy + 49, 38, 7, '#7a5132'); for (let q = 0; q < 4; q++) O(wx + 2 + q * 9, wy + 47, 4.5, q % 2 ? '#d8432b' : '#5d9a55'); } }
  const col = ['#1f5a5e', '#8a2430', '#2f5a3c', '#3c3a5e', '#5a3a22'][Math.floor(rnd(i + 5) * 5)];
  R(x + 8, g - 106, w - 20, 106, col); R(x + 8, g - 106, w - 20, 25, 'rgba(0,0,0,.28)'); TX(SIGNS[i % 10], x + w / 2, g - 87, '#f6e7bd', 17, 'Limelight');
  R(x + 22, g - 74, w * .48, 54, '#ffe9b8'); for (let q = 0; q < 6; q++) RR(x + 30 + q * w * .075, g - 38 - rnd(i + q) * 12, 13, 18 + rnd(i + q) * 12, 3, ['#a5653a', '#c99a55', '#7a4a35', '#d8a24a'][q % 4]); R(x + 22, g - 20, w * .48, 4, '#e0d3b8');
  R(x + w * .64, g - 78, 50, 78, 'rgba(0,0,0,.35)'); R(x + w * .64 + 6, g - 70, 38, 34, '#ffe9b8'); O(x + w * .64 + 42, g - 32, 3, '#e8c35a');
  for (let q = 0; q < 7; q++) P([x + 12 + q * w * .078, g - 82, x + 12 + (q + 1) * w * .078, g - 82, x + 6 + (q + 1) * w * .078, g - 60, x + 6 + q * w * .078, g - 60], q % 2 ? '#f6efe0' : '#d8432b');
  return w;
}
function streetLamp(x, g) { R(x - 3, g - 150, 6, 150, '#22302f'); R(x - 7, g - 12, 14, 12, '#22302f'); P([x - 10, g - 178, x + 10, g - 178, x + 7, g - 150, x - 7, g - 150], '#ffe6a0'); P([x - 13, g - 178, x + 13, g - 178, x, g - 192], '#22302f'); }
function horse(x, y, t, col = '#6e4426') { const s = Math.sin(t * 8) * .4; for (const [k, p] of [[-20, s], [-13, -s], [18, -s], [25, s]]) limb(x + k, y - 34, p, 17, p * .4, 16, 7, col); E(x, y - 44, 33, 16, col); c.strokeStyle = col; c.lineWidth = 15; c.beginPath(); c.moveTo(x - 24, y - 50); c.lineTo(x - 42, y - 78); c.stroke(); E(x - 50, y - 80, 14, 7.5, col); P([x - 42, y - 86, x - 39, y - 97, x - 35, y - 84], col); LN(x - 36, y - 84, x - 18, y - 56, '#22181a', 5); O(x - 51, y - 82, 1.7, '#111'); LN(x + 31, y - 50, x + 40, y - 24, '#22181a', 5); }
function wheel(x, y, r, a, col = '#5f3c22') { c.strokeStyle = col; c.lineWidth = 4; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); for (let i = 0; i < 6; i++) LN(x, y, x + Math.cos(a + i * TAU / 6) * r, y + Math.sin(a + i * TAU / 6) * r, col, 2.5); O(x, y, 4, '#c9a24e'); }
function taxi(x, y, t) { RR(x, y - 48, 122, 28, 6, '#1f5a5e'); P([x + 40, y - 48, x + 46, y - 92, x + 118, y - 92, x + 120, y - 48], '#14292b'); R(x + 54, y - 84, 26, 30, '#a8d3d3'); R(x + 86, y - 84, 26, 30, '#a8d3d3'); RR(x + 50, y - 108, 56, 15, 3, '#f3ead3'); TX('TAXI', x + 78, y - 96, '#d8432b', 13); O(x + 4, y - 42, 7, '#ffe6a0'); wheel(x + 24, y - 16, 16, t, '#241a16'); wheel(x + 98, y - 16, 16, t, '#241a16'); }
function tram(x, y) { RR(x, y - 178, 236, 160, 8, '#a5342a'); R(x, y - 104, 236, 15, '#f3ead3'); for (let i = 0; i < 6; i++) { RR(x + 14 + i * 36, y - 166, 28, 48, 4, '#bfe0dc'); RR(x + 14 + i * 36, y - 82, 28, 38, 4, '#bfe0dc'); } TX('PIER HEAD', x + 118, y - 92, '#a5342a', 13); R(x + 4, y - 18, 228, 8, '#241a16'); for (const k of [44, 74, 164, 194]) O(x + k, y - 10, 11, '#241a16'); LN(x + 118, y - 178, x + 150, y - 250, '#241a16', 3); }
