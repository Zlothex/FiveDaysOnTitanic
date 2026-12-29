'use strict';
// ---------- Animasyonlu mini görevler: halat, yüzme, kürek, kömür, telsiz, garsonluk, bavul ----------
const T2 = (a, b) => CFG.lang ? b : a;
const MINI = {
  rope: { t: ['Filikayı indir', 'Lower the boat'], x: ['İki halatı sırayla çek. Filika yan yatarsa halat kayar.', 'Pull the two ropes in turn. If the boat tilts, the rope slips.'], b: [['◀ Sol halat', '◀ Left rope'], ['Sağ halat ▶', 'Right rope ▶']], secs: 16 },
  swim: { t: ['Buz gibi suda yüz', 'Swim in the icy water'], x: ['Sol ve sağ kulacı sırayla at, tahtaya ulaş.', 'Alternate left and right strokes and reach the plank.'], b: [['◀ Sol kulaç', '◀ Left stroke'], ['Sağ kulaç ▶', 'Right stroke ▶']], secs: 13 },
  row: { t: ['Kürek çek', 'Row'], x: ['Sol ve sağ küreği sırayla çek, batan gemiden uzaklaş.', 'Pull the left and right oars in turn and get away from the sinking ship.'], b: [['◀ Sol kürek', '◀ Left oar'], ['Sağ kürek ▶', 'Right oar ▶']], secs: 14 },
  coal: { t: ['Kazana kömür at', 'Feed the furnace'], x: ['Önce küreği doldur, ocak kapağı açıkken at.', 'Fill the shovel, then throw while the furnace door is open.'], b: [['⛏ Doldur', '⛏ Scoop'], ['At! 🔥', 'Throw! 🔥']], secs: 22 },
  morse: { t: ['Telsizle mesaj yolla', 'Send a wireless message'], x: ['Kâğıttaki sırayla kısa (•) ve uzun (—) sinyal gönder.', 'Send short (•) and long (—) signals in the order on the paper.'], b: [['• Kısa', '• Short'], ['— Uzun', '— Long']], secs: 20 },
  waiter: { t: ['Tepsiyi taşı', 'Carry the tray'], x: ['Tepsi hangi yana eğilirse öbür yana bas. Dökmeden masaya ulaş.', 'Press against the tilt. Reach the table without spilling.'], b: [['◀ Sola eğ', '◀ Tip left'], ['Sağa eğ ▶', 'Tip right ▶']], secs: 16 },
  luggage: { t: ['Bavulu taşı', 'Carry the trunk'], x: ['Sol ve sağ adımı sırayla at. Aynı ayakla iki kez basarsan tökezlersin.', 'Step left and right in turn. The same foot twice and you stumble.'], b: [['◀ Sol adım', '◀ Left step'], ['Sağ adım ▶', 'Right step ▶']], secs: 15 },
};
function mgAct(kind, opt = {}) {
  const m = MINI[kind], ease = [1.3, 1, .82][CFG.dif] * (opt.ease || 1);
  return modal((box, done) => {
    html(box, `<h2>${T2(...m.t)}</h2><p>${T2(...m.x)}</p><canvas class="actc" width="600" height="230"></canvas><div class="anim"><button data-s="0">${T2(...m.b[0])}</button><button data-s="1">${T2(...m.b[1])}</button></div>`);
    const g = box.querySelector('canvas').getContext('2d'), btn = [...box.querySelectorAll('.anim button')];
    const s = { p: 0, t: m.secs * ease, last: -1, l: 0, r: 0, v: 0, tilt: (Math.random() - .5) * .3, n: 0, load: 0, seq: Array.from({ length: 8 }, () => Math.random() < .5 ? 0 : 1), flash: 0, over: 0, msg: '' };
    const say_ = t => { s.msg = t; s.flash = .7; };
    const press = i => {
      if (s.over) return;
      if (kind === 'rope') { const k = i ? 'r' : 'l', o = i ? 'l' : 'r'; if (s[k] - s[o] > .13) { sfx('hit'); say_(T2('Filika yan yattı!', 'The boat is tilting!')); s.t -= .8; return; } s[k] = Math.min(1, s[k] + .085 * Math.min(1.3, ease)); sfx('step'); s.p = (s.l + s.r) / 2; }
      else if (kind === 'swim' || kind === 'row' || kind === 'luggage') { if (s.last === i) { sfx('hit'); if (kind === 'luggage') { say_(T2('Tökezledin!', 'You stumbled!')); s.p = Math.max(0, s.p - .05); } return; } s.last = i; s.v = Math.min(1, s.v + (kind === 'luggage' ? 0 : .3)); if (kind === 'luggage') s.p += .045 * ease; sfx(kind === 'luggage' ? 'step' : 'splash'); }
      else if (kind === 'coal') { if (i === 0) { if (!s.load) { s.load = 1; sfx('step'); } } else if (s.load) { s.load = 0; if (Math.sin(s.n * 2.6) > -.15 * ease) { s.p += .2; sfx('good'); say_(T2('Tam ocağa!', 'Straight in!')); } else { sfx('hit'); say_(T2('Kapak kapalıydı!', 'The door was shut!')); } } }
      else if (kind === 'morse') { const at = Math.round(s.p * s.seq.length); note(880, i ? .28 : .08, 'square', .09); s.flash = i ? .3 : .12; if (s.seq[at] === i) s.p = (at + 1) / s.seq.length; else { sfx('bad'); say_(T2('Yanlış sinyal, baştan!', 'Wrong signal, start again!')); s.p = 0; } }
      else if (kind === 'waiter') { s.tilt += i ? .14 : -.14; sfx('step'); }
    };
    btn.forEach((e, i) => e.onpointerdown = ev => { ev.preventDefault(); press(i); });
    mkeys = k => { if (k === 'ArrowLeft' || k === 'a') press(0); else if (k === 'ArrowRight' || k === 'd') press(1); else if (k === ' ') press(kind === 'coal' && !s.load ? 0 : 1); };
    const stop = raf(dt => {
      s.t -= dt; s.n += dt; s.flash -= dt;
      if (kind === 'swim' || kind === 'row') { s.v = Math.max(0, s.v - dt * .9); s.p += s.v * dt * .2 * ease; }
      if (kind === 'waiter') { s.tilt += (Math.sin(s.n * 1.7) * .22 + s.tilt * .9) * dt / ease; s.p += dt / 9; if (Math.abs(s.tilt) > .55) { sfx('crash'); say_(T2('Döküldü!', 'Spilled!')); s.p = Math.max(0, s.p - .3); s.tilt = 0; } }
      const old = c; c = g; draw(kind, s); c = old;
      if (!s.over && (s.p >= .999 || s.t <= 0)) { s.over = 1; const win = s.p >= .999; sfx(win ? 'good' : 'bad'); setTimeout(() => { stop(); done({ win }); }, 700); }
    });
    function draw(k, s) {
      const n = s.n, p = Math.min(1, s.p);
      c.clearRect(0, 0, 600, 230);
      const water = (y, col = '#14545f') => { R(0, y, 600, 230 - y, col); c.strokeStyle = '#8fd0d0'; c.lineWidth = 2; c.beginPath(); for (let x = 0; x <= 600; x += 12) c.lineTo(x, y + Math.sin(x * .05 + n * 4) * 3); c.stroke(); };
      if (k === 'rope') {
        R(0, 0, 600, 230, '#071a24'); for (let i = 0; i < 30; i++) O(rnd(i) * 600, rnd(i + 9) * 90, 1.2, '#fff'); R(0, 0, 90, 230, '#17191e'); R(510, 0, 90, 230, '#17191e'); water(200);
        const yl = 66 + s.l * 110, yr = 66 + s.r * 110; R(90, 34, 420, 6, '#c99a62'); LN(170, 40, 170, yl, '#d9c8a0', 3); LN(430, 40, 430, yr, '#d9c8a0', 3);
        c.save(); c.translate(300, (yl + yr) / 2); c.rotate(Math.atan2(yr - yl, 260)); P([-150, 0, 150, 0, 112, 32, -112, 32], '#fbf6ea'); R(-150, -4, 300, 7, '#8a5a30'); for (let i = 0; i < 5; i++) person(-90 + i * 45, 6, extraLook(i + 7), { s: .55, pose: 'sit', t: n }); c.restore();
        person(56, 112, me(), { t: n, dir: 1, pose: s.last === 0 ? 'hold' : 'hammer' }); person(544, 112, LOOK.burke, { t: n * 1.3, dir: -1, pose: 'hammer' });
      } else if (k === 'swim') {
        R(0, 0, 600, 230, '#061722'); c.save(); c.translate(70, 108); c.rotate(-.35); P([-90, 0, 40, 0, 10, 40, -90, 40], '#17191e'); c.restore(); water(120);
        const x = 80 + p * 420, y = 142 + Math.sin(n * 6) * 3; R(520, 122, 66, 12, '#8a5a30'); R(526, 132, 54, 4, '#5f3c22');
        c.save(); c.translate(x, y); c.rotate(1.25); person(0, 40, me(), { t: n, dir: 1, pose: s.last === 1 ? 'dance' : 'wave', vest: G.items.vest, nosh: 1 }); c.restore();
        c.globalAlpha = .72; water(146, '#175f6a'); c.globalAlpha = 1; for (let i = 0; i < 5; i++) O(x - 45 - i * 14, 146 + Math.sin(n * 9 + i) * 5, 4 - i * .6, '#d5eff0');
      } else if (k === 'row') {
        R(0, 0, 600, 230, '#061722'); for (let i = 0; i < 40; i++) O(rnd(i) * 600, rnd(i + 9) * 100, 1.2, '#fff');
        c.save(); c.translate(90 - p * 60, 120); c.scale(.3 - p * .1, .3 - p * .1); ship(0, p * 90, 1, { t: n, lit: Math.sin(n * 7) > -.6, tilt: -.25, nosmoke: 1 }); c.restore(); water(130);
        const x = 190 + p * 300, sw = s.last === 1 ? .5 : -.5; for (let i = 0; i < 3; i++) person(x - 40 + i * 40, 168, i === 1 ? me() : extraLook(i + 12), { s: .8, pose: 'sit', dir: -1, t: n });
        P([x - 80, 150, x + 80, 150, x + 55, 180, x - 55, 180], '#fbf6ea'); R(x - 80, 147, 160, 6, '#8a5a30'); LN(x - 10, 158, x - 70 + sw * 40, 200 - sw * 14, '#8a5a30', 5); LN(x + 30, 158, x + 90 + sw * 40, 200 + sw * 14, '#8a5a30', 5);
      } else if (k === 'coal') {
        R(0, 0, 600, 230, '#22191a'); for (let i = 0; i < 8; i++) R(i * 80, 0, 6, 190, 'rgba(0,0,0,.25)'); R(0, 188, 600, 42, '#17191e');
        for (let i = 0; i < 40; i++) O(70 + rnd(i) * 110, 188 - rnd(i + 3) * 34, 9 + rnd(i + 5) * 6, '#121214');
        const open = Math.sin(n * 2.6) > -.15 * ease; RR(440, 62, 130, 128, 10, '#3a3f44'); R(465, 100, 80, 70, open ? '#ff7a2a' : '#1d2024'); if (open) for (let i = 0; i < 5; i++) { const h = 24 + Math.sin(n * 11 + i) * 12; P([468 + i * 15, 170, 476 + i * 15, 170 - h, 484 + i * 15, 170], '#ffd56a'); }
        person(270, 190, me(), { t: n, dir: s.load ? 1 : -1, s: 1.35, pose: 'shovel' }); const hx = s.load ? 325 : 205; LN(s.load ? 285 : 252, 138, hx, 168, '#6e4426', 6); P([hx - 18, 164, hx + 18, 164, hx + 12, 178, hx - 12, 178], '#8a9296'); if (s.load) for (let i = 0; i < 5; i++) O(hx - 10 + i * 5, 161 - i % 2 * 5, 6, '#121214');
        person(70, 190, LOOK.burke, { t: n, dir: 1, pose: 'wave' });
      } else if (k === 'morse') {
        R(0, 0, 600, 230, '#4a3524'); R(0, 150, 600, 80, '#6e4a2c'); RR(360, 70, 150, 80, 8, '#2b2b2e'); for (let i = 0; i < 4; i++) O(385 + i * 34, 96, 11, '#c9a24e'); const on = s.flash > 0; O(435, 130, 9, on ? '#aef' : '#35525a'); if (on) for (let i = 0; i < 5; i++) LN(520, 90, 540 + rnd(i + n * 9 | 0) * 40, 60 + i * 16, '#bfefff', 2);
        person(190, 188, LOOK.edgar, { t: n, dir: 1, pose: 'sit', s: 1.25 }); person(90, 190, me(), { t: n, dir: 1 }); R(240, 146, 70, 10, '#17191e'); LN(250, 140 + (on ? 6 : 0), 300, 138 + (on ? 8 : 0), '#c9a24e', 6); O(250, 138 + (on ? 6 : 0), 8, '#17191e');
        RR(110, 8, 380, 46, 6, '#f3e6c4'); s.seq.forEach((v, i) => TX(v ? '—' : '•', 140 + i * 46, 40, i < Math.round(p * s.seq.length) ? '#3f8f52' : '#3a2a14', 30));
      } else if (k === 'waiter') {
        R(0, 0, 600, 230, '#e9dcc0'); R(0, 188, 600, 42, '#7a2f2a'); for (let i = 0; i < 6; i++) RR(30 + i * 100, 30, 50, 80, 24, '#cfe0dc');
        RR(520, 150, 76, 8, 3, '#fff'); R(554, 158, 8, 30, '#6e4426'); person(575, 190, LOOK.ashford, { t: n, dir: -1 });
        const x = 60 + p * 410; person(x, 190, me(), { t: n, dir: 1, ph: n * 6, s: 1.25, pose: 'hold' }); c.save(); c.translate(x + 34, 118); c.rotate(s.tilt); R(-34, 0, 68, 5, '#c9ccd0'); for (let i = -1; i < 2; i++) { R(i * 20 - 4, -20, 8, 20, 'rgba(200,230,240,.9)'); R(i * 20 - 4, -10, 8, 10, '#8a2d24'); } c.restore();
      } else {
        R(0, 0, 600, 230, '#d9c8a0'); R(0, 188, 600, 42, '#6e4a2c'); for (let i = 0; i < 5; i++) { R(80 + i * 110, 60, 56, 128, '#8a5a30'); O(126 + i * 110, 126, 4, '#c9a24e'); TX(String(40 + i), 108 + i * 110, 84, '#f3e6c4', 14); }
        const x = 40 + p * 500; person(x, 190, me(), { t: n, dir: 1, ph: s.last < 0 ? null : s.last * Math.PI + 1, s: 1.25, pose: 'hold' }); RR(x + 8, 112 + Math.sin(p * 60) * 3, 56, 38, 5, '#5f3c22'); R(x + 8, 128, 56, 5, '#c9a24e'); person(560, 190, LOOK.lady, { t: n, dir: -1, pose: p > .8 ? 'wave' : '' });
      }
      RR(12, 206, 576, 14, 7, 'rgba(0,0,0,.55)'); RR(14, 208, Math.max(8, 572 * p), 10, 5, '#d7a04a'); TX(`${Math.max(0, Math.ceil(s.t))} sn`, 566, 24, '#fff', 17); if (k === 'waiter' || k === 'luggage') TX(`${Math.max(0, Math.ceil(s.t))} sn`, 566, 24, '#3a2a14', 17);
      if (s.flash > 0 && s.msg) { RR(190, 176, 220, 26, 8, 'rgba(11,47,55,.9)'); TX(s.msg, 300, 195, '#fff', 15); }
    }
  });
}
