'use strict';
// ---------- Sinematikler: 800x450 sahne, önemli kısım ortada (215-585) ----------
let CINE = null, BG = null;
function cine(scenes) {
  busy++; keyClear(); const prev = MODE; MODE = 'cine'; hudShow(false); show('cap');
  return new Promise(res => {
    let i = -1; const end = () => { cineNext = null; CINE = null; show('cap', false); MODE = prev; busy--; res(); };
    const next = () => { if (CINE && CINE.t < .35) return; i++; if (i >= scenes.length) return end(); CINE = { s: scenes[i], t: 0 }; $('ct').textContent = scenes[i].x; scenes[i].f && sfx(scenes[i].f); };
    cineNext = next; $('cn').onclick = next; $('cs').onclick = end; next();
  });
}
function drawCine(dt) {
  if (!CINE) return; CINE.t += dt; stage(CINE.s.d, CINE.t); }
function stage(d, t) { const pt = H > W, fh = pt ? H * .58 : H - (CINE ? $('cap').offsetHeight : 0), s = Math.max(W / 800, fh / 450);
  c.save(); c.beginPath(); c.rect(0, 0, W, fh); c.clip(); c.translate(W / 2 - 400 * s, Math.min(0, fh - 425 * s)); c.scale(s, s); d(t); c.restore();
}
function skyline(y, t) { for (let i = 0; i < 24; i++) { const h = 60 + rnd(i + 3) * 170, x = 60 + i * 30; R(x, y - h, 28, h, ['#2f6b70', '#3b7f80', '#24565c'][i % 3]); if (h > 170) P([x + 4, y - h, x + 24, y - h, x + 14, y - h - 34], '#24565c'); for (let r = 0; r < h / 14 - 1; r++) for (let q = 0; q < 3; q++) if (rnd(i * 9 + r * 3 + q) > .45) R(x + 4 + q * 8, y - h + 8 + r * 14, 4, 6, '#ffe6a0'); } }
const flash = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const S = {
  yard(t) {
    sky(800, 450, .1); cloud(220 + t * 4, 80, .8); cloud(600 + t * 3, 60, 1); for (let i = 0; i < 6; i++) { R(40 + i * 150, 20, 9, 400, '#6e4426'); R(0, 60 + i * 62, 800, 6, 'rgba(110,68,38,.7)'); }
    P([150, 385, 190, 120, 800, 100, 800, 385], '#2a2d33'); P([150, 385, 190, 120, 205, 120, 172, 385], '#474c54'); for (let r = 0; r < 6; r++) for (let i = 0; i < 38; i++) O(200 + i * 17 - r * 4, 140 + r * 42, 2, '#5d646d'); P([153, 360, 800, 350, 800, 390, 150, 390], '#a5342a'); TX('401', 520, 210, 'rgba(255,255,255,.5)', 40, 'Limelight');
    R(0, 385, 800, 65, '#8a6b4a'); for (let i = 0; i < 9; i++) R(i * 95, 385, 80, 9, '#6e4a2c');
    R(420, 300, 200, 8, '#a0713d'); person(560, 300, LOOK.boy, { t: t + 1, pose: 'hammer' }); person(400, 388, me(), { t, pose: 'hammer', s: 1.55 }); person(300, 388, LOOK.burke, { t: t + .5, pose: 'hammer', s: 1.45 }); for (let i = 0; i < 9; i++) { const q = (t * 2.2 + i / 9) % 1; O(455 + Math.cos(i * 2) * q * 50, 325 - Math.abs(Math.sin(i * 3)) * q * 52 + q * q * 30, 2.4 * (1 - q), '#ffd56a'); } F.crate(210, 388, 56, 46);
  },
  room(t) {
    wall0('#6d5a52'); F.win(500, 90, 70, 90, 1); F.bed(560, 390, 190, '#5d7a80'); R(300, 300, 190, 9, '#6e4426'); R(312, 309, 9, 81, '#5a3a22'); R(470, 309, 9, 81, '#5a3a22');
    RR(390, 246, 46, 54, 8, 'rgba(190,225,225,.55)'); const n = Math.min(16, Math.floor(t * 5)); for (let i = 0; i < n; i++) E(402 + (i % 3) * 11, 296 - Math.floor(i / 3) * 6, 6, 2.6, '#e8c35a'); const q = (t * .9) % 1; if (t < 4) E(413, 180 + q * 100, 6, 6 * Math.abs(Math.cos(t * 9)) + 1, '#ffdf8a'); R(330, 272, 9, 28, '#fff'); glow(334, 264, 170, '#ffd98a', .5 + Math.sin(t * 9) * .04); O(334, 266, 4, '#ffd56a'); person(290, 392, me(), { t, pose: 'hold', s: 1.6 });
  },
  dreamNY(t) { sky(800, 450, 0); glow(400, 290, 330, '#ffe2a0', .7); skyline(330, t); sea(330, 800, 120, t); ship(400 - 20 + t * 5, 372, .36, { t }); for (let i = 0; i < 5; i++) { const x = 180 + i * 90 + Math.sin(t + i) * 20, y = 110 + i % 2 * 40 + Math.sin(t * 2 + i) * 9; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 11, y - 5); c.quadraticCurveTo(x - 4, y - 8, x, y); c.quadraticCurveTo(x + 4, y - 8, x + 11, y - 5); c.stroke(); } },
  ticket(t) { R(0, 0, 800, 450, '#17535a'); const a = Math.min(t * 2, 1); c.save(); c.translate(400, 215); c.rotate(-.06 + (1 - a) * .5); c.scale(a, a); RR(-172, -88, 344, 176, 8, '#f6eedb'); R(-172, -88, 344, 38, '#c9402a'); TX('TITANIC', 0, -61, '#fff', 25, 'Limelight'); TX(CITY + '  →  New York', 0, -20, '#1d2a2c', 24); TX(G.g === 'm' ? '3. Sınıf, tek yön' : '1. Sınıf, Ashford ailesi', 0, 12, '#1d2a2c', 19); TX('10 Nisan 1912, saat 12:00', 0, 40, '#5b6a68', 18); for (let i = 0; i < 16; i++) O(-172 + i * 23, 88, 5, '#17535a'); c.restore(); },
  nursery(t) { wall0('#a8c4b4'); F.win(300, 80, 110, 120, 0); F.pic(470, 90, 80, 60, 1); F.bed(520, 390, 200, '#e79aa8'); F.crate(150, 390, 80, 50, '#c98f4f'); R(200, 385, 420, 5, '#b84a4a'); person(400, 390, me(), { t, s: 1.6, pose: 'wave' }); person(300 + Math.sin(t * 1.5) * 26, 390, LOOK.henry, { t, s: 1.6, ph: t * 9, dir: Math.cos(t * 1.5) > 0 ? 1 : -1 }); person(500, 390, LOOK.lily, { t, s: 1.6, dir: -1, pose: 'dance' }); },
  tickets(t) { wall0('#7a3f46'); F.chand(400, 0, 1); F.pic(250, 90, 90, 70, 2); R(250, 290, 330, 12, '#5a3a22'); R(270, 302, 12, 90, '#4d301c'); R(548, 302, 12, 90, '#4d301c'); for (let i = 0; i < 3; i++) { c.save(); c.translate(370 + i * 62, 278 - Math.min(t * 8, 20)); c.rotate((i - 1) * .13); R(-30, -19, 60, 38, '#f6eedb'); R(-30, -19, 60, 9, '#c9402a'); TX(['LEYDİ', 'HENRY', 'LILY'][i], 0, 9, '#1d2a2c', 13); c.restore(); } glow(430, 260, 150, '#fff0b8', .35); person(305, 392, me(), { t, s: 1.6, pose: 'hold' }); },
  bear(t) { R(0, 0, 800, 450, '#4f9fae'); R(0, 300, 800, 150, '#8a7d6a'); for (let i = 0; i < 3; i++) building(-20 + i * 300, 330, i + 4, t); taxi(560 + t * 60, 385, t * 9); person(370, 395, me(), { t, s: 1.6, pose: 'hold' }); bear(425, 318); TX('!', 370, 210 + Math.sin(t * 8) * 4, '#c9402a', 44, 'Limelight'); },
  trunk(t) { wall0('#5d6b62'); person(400 - Math.min(t * 20, 45), 392, me(), { t, s: 1.4, pose: 'jump' }); RR(340, 300, 190, 92, 6, '#7a4a2c'); R(340, 334, 190, 7, '#c9a24e'); R(390, 300, 9, 92, '#c9a24e'); R(470, 300, 9, 92, '#c9a24e'); TX('ASHFORD', 435, 374, '#f6eedb', 18, 'Limelight'); },
  nightsea(t) { sky(800, 450, 1); O(560, 80, 0, '#fff'); sea(300, 800, 150, t, 1); ship(400, 322, .52, { t, lit: 1 }); },
  berg(t) { sky(800, 450, 1); sea(300, 800, 150, t, 1); const s = .35 + t * .12; iceberg(470 + t * 4, 316, s, 1); R(150, 300, 150, 150, '#241a16'); person(255, 330, LOOK.grant, { t, s: 1.5, pose: 'wave' }); R(150, 326, 170, 8, '#6e4426'); for (let i = 0; i < 6; i++) R(156 + i * 30, 330, 5, 60, '#6e4426'); },
  hit(t) { const sh = Math.max(0, 1 - Math.abs(t - .7)) * 9; c.translate(Math.sin(t * 70) * sh, Math.cos(t * 60) * sh); sky(800, 450, 1); sea(300, 800, 150, t, 1); iceberg(230, 330, 1.05, 1); ship(520 - Math.min(t, .7) * 60, 330, .62, { t, lit: 1 }); for (let i = 0; i < 26; i++) { const q = t - .6; if (q > 0) P([250 + rnd(i) * 160 + q * (rnd(i + 4) - .5) * 200, 250 - rnd(i + 7) * 90 * q * 2 + q * q * 150, 262 + rnd(i) * 160 + q * (rnd(i + 4) - .5) * 200, 240 - rnd(i + 7) * 90 * q * 2 + q * q * 150, 258 + rnd(i) * 160 + q * (rnd(i + 4) - .5) * 200, 262 - rnd(i + 7) * 90 * q * 2 + q * q * 150], '#d5eff0'); } },
  flood(t) { steel(0, 0, 800, '#8f9a92'); steel(0, 216, 800, '#8f9a92'); for (let i = 0; i < 4; i++) { RR(120 + i * 170, 150, 80, 200, 5, '#5a3a22'); F.lamp(75 + i * 170, 0, Math.sin(t * 13 + i) > -.4 ? 1 : 0); } const y = 390 - t * 42; person(330 + t * 26, 392 - Math.max(0, t - 2) * 26, me(), { t, ph: t * 11, s: 1.7 }); c.globalAlpha = .72; c.fillStyle = '#1b6f78'; c.beginPath(); c.moveTo(0, 450); for (let x = 0; x <= 800; x += 20) c.lineTo(x, y + Math.sin(x * .03 + t * 4) * 8 - (x < 200 ? 30 - x * .15 : 0)); c.lineTo(800, 450); c.fill(); c.globalAlpha = 1; },
  sinking(t) { sky(800, 450, 1); const a = Math.min(.1 + t * .045, .42); c.save(); c.beginPath(); c.rect(0, 0, 800, 316); c.clip(); ship(420, 330 + t * 14, .62, { t, lit: t % 2.4 > .15, tilt: -a, nosmoke: 1 }); c.restore(); sea(312, 800, 140, t, 1); for (let i = 0; i < 4; i++) rowboat(240 + i * 105 - t * 3, 366 + i % 2 * 26, .5, i); },
  wake(t) { wall0('#1d3f48'); F.porthole(480, 120, 1); F.bed(280, 390, 260, '#7e3340'); const up = Math.min(t * 1.6, 1); person(350, 362 - up * 6, { ...me(), hat: '' }, { t, s: 1.5, pose: 'sit' }); for (let i = 0; i < 3; i++) { const q = (t + i * .4) % 1.2; O(375 + i * 9, 236 + q * 34, 2.6, '#bfeef0'); } O(590, 200, 30, '#d7a04a'); O(590, 200, 25, '#fff'); LN(590, 200, 578, 188, '#222', 4); LN(590, 200, 590, 180, '#222', 3); glow(480, 120, 150, '#9fe0e0', .2); },
  boatEnd(t) { sky(800, 450, 1); c.save(); c.beginPath(); c.rect(0, 0, 800, 305); c.clip(); ship(560, 330 + t * 17, .5, { t, lit: t < 4, tilt: -.25 - t * .06, nosmoke: 1 }); c.restore(); sea(300, 800, 150, t, 1); rowboat(360 - t * 4, 385, 1.35, 1, 1); },
  dawn(t) { const g = c.createLinearGradient(0, 0, 0, 300); g.addColorStop(0, '#6fa9b4'); g.addColorStop(1, '#ffc99a'); c.fillStyle = g; c.fillRect(0, 0, 800, 300); O(400, 290 - t * 6, 40, '#fff1c4'); glow(400, 290, 300, '#ffb36a', .5); sea(290, 800, 160, t); iceberg(215, 305, .32, 0); iceberg(610, 300, .22, 0); c.save(); c.translate(500 - t * 7, 318); c.scale(.42, .42); P([-250, -50, 250, -50, 220, 14, -230, 14], '#17191e'); RR(-150, -92, 300, 42, 4, '#fbf6ea'); P([-22, -92, 22, -92, 26, -190, -16, -190], '#c9402a'); R(-20, -190, 46, 18, '#17191e'); LN(-180, -50, -176, -200, '#6a4a2a', 5); LN(180, -50, 176, -200, '#6a4a2a', 5); c.restore(); rowboat(360, 392, 1.2, 1, 1); },
  raft(t) { sky(800, 450, 1); sea(270, 800, 180, t, 1); const y = 345 + Math.sin(t * 2) * 5; RR(270, y, 260, 20, 5, '#8a5a30'); RR(290, y + 4, 90, 7, 3, '#6e4426'); RR(410, y + 4, 90, 7, 3, '#6e4426'); c.save(); c.translate(390, y - 2); person(0, 0, me(), { t, pose: 'sit', s: 1.4, vest: 1 }); c.restore(); glow(690 - t * 25, 300, 90, '#ffe6a0', .8); rowboat(690 - t * 25, 325, .55, 3); },
  lost(t) { R(0, 0, 800, 450, '#0d4a55'); const g = c.createLinearGradient(0, 0, 0, 450); g.addColorStop(0, '#2f8a8c'); g.addColorStop(1, '#021217'); c.fillStyle = g; c.fillRect(0, 0, 800, 450); for (let i = 0; i < 24; i++) O(rnd(i) * 800, 450 - ((t * 40 + rnd(i + 5) * 450) % 470), 3 + rnd(i + 2) * 6, 'rgba(220,250,250,.35)'); c.save(); c.translate(400, 200 + t * 16); c.rotate(-.2); RR(-60, -40, 120, 80, 8, '#6e4426'); TX('1912', 0, 10, '#e9cf92', 34, 'Limelight'); c.restore(); },
  newyork(t) { sky(800, 450, 0); cloud(200 + t * 5, 80, 1); skyline(320, t); R(0, 320, 800, 130, '#9b8a6b'); for (let i = 0; i < 12; i++) R(i * 70, 320, 62, 7, '#7a6848'); person(400, 408, me(), { t, s: 1.8, pose: 'wave' }); const f = Object.keys(G.saved || {}).filter(k => LOOK[k]).slice(0, 5); f.forEach((k, i) => person([310, 490, 250, 555, 345][i], [404, 402, 396, 398, 384][i], LOOK[k], { t: t + i, s: 1.45, dir: i % 2 ? -1 : 1, pose: i % 2 ? 'wave' : '' })); },
};
function wall0(col) { R(0, 0, 800, 390, col); for (let i = 0; i < 40; i++) R(i * 21, 0, 6, 300, 'rgba(255,255,255,.06)'); R(0, 296, 800, 6, 'rgba(255,240,200,.35)'); R(0, 390, 800, 60, '#5a3a22'); for (let i = 0; i < 12; i++) R(i * 72, 390, 2, 60, 'rgba(0,0,0,.3)'); }
function bear(x, y) { O(x, y, 9, '#a5713d'); O(x - 6, y - 14, 3.6, '#a5713d'); O(x + 6, y - 14, 3.6, '#a5713d'); O(x, y - 10, 7.5, '#b98349'); O(x + 2, y - 11, 1.2, '#111'); O(x - 3, y - 11, 1.2, '#111'); O(x, y - 8, 2, '#e9cfa8'); }
function rowboat(x, y, s, seed, mine) { c.save(); c.translate(x, y + Math.sin(T * 2 + seed) * 2); c.scale(s, s); for (let i = 0; i < 5; i++) { const k = mine && i === 2 ? me() : extraLook(i + seed * 7); person(-52 + i * 26, 28, k, { nosh: 1, t: T + i, s: .72, vest: mine && i === 2 }); } c.fillStyle = '#fbf6ea'; c.beginPath(); c.moveTo(-90, -8); c.quadraticCurveTo(0, 8, 90, -8); c.quadraticCurveTo(66, 32, 36, 32); c.lineTo(-36, 32); c.quadraticCurveTo(-66, 32, -90, -8); c.fill(); LN(-86, -5, 86, -5, 'rgba(138,90,48,0)', 1); c.strokeStyle = '#8a5a30'; c.lineWidth = 4; c.beginPath(); c.moveTo(-90, -8); c.quadraticCurveTo(0, 8, 90, -8); c.stroke(); const a = Math.sin(T * 2) * .3; LN(-20, 6, -70, 44 + a * 20, '#a0713d', 4); LN(30, 6, 82, 44 - a * 20, '#a0713d', 4); c.restore(); }

// ---------- Giriş hikâyeleri ----------
async function introM() {
  await cine([
    { d: S.yard, f: 'hit', x: 'Üç yıldır bu geminin gövdesine perçin çakıyorum. Her sabah, yağmurda bile.' },
    { d: S.room, x: 'Her hafta kavanoza birkaç kuruş attım. Bu gece sonuncusu.' },
    { d: S.dreamNY, x: 'Kendi yaptığım gemiyle Amerika\'ya gideceğim. Kendi atölyem olacak. Kapısında adım yazacak.' },
    { d: S.ticket, f: 'good', x: 'Bilet cebimde. Gemi bugün öğlen kalkıyor. Saat 11 ve ben hâlâ sokaktayım!' }]);
}
async function introF() {
  await cine([
    { d: S.nursery, x: 'Ashford ailesinin çocuklarına bakıyorum. Henry hiç durmaz, Lily elimi hiç bırakmaz.' },
    { d: S.tickets, f: 'talk', x: 'Masada biletleri gördüm: Amerika\'ya gidiyorlar. Üç bilet var. Benim adım yok.' },
    { d: S.dreamNY, x: 'Orada kadınlar okul açıyormuş. Kendi sınıfım, kendi evim... Bu gemiye binmeliyim.' }]);
  BG = S.tickets; const i = await ask('me', 'Onlarla birlikte gitmenin bir yolu olmalı. Ne yapayım?', ['Leydi\'yle dürüstçe konuş: "Çocuklar bensiz uyuyamaz."', 'Bavul sandığına saklan. Bilet parası bana kalır.', 'Hastalanan dadı Agnes Moore\'un biletini kullan.']);
  G.plan = ['honest', 'trunk', 'agnes'][i];
  if (i === 0) { rel('ashford', 14); await say('ashford', 'Haklısın... Lily dün gece adını sayıkladı. Peki, bizimle geliyorsun. Bilete adını yazdırırım.'); }
  if (i === 1) { G.money += 8; await cine([{ d: S.trunk, f: 'hit', x: 'Sandık hazır. İçinden çıkıp limanda aralarına karışacağım. Yol param da cebimde.' }]); }
  if (i === 2) { G.money += 3; await say('me', 'Biletteki ad: Agnes Moore. Ezberle. Agnes Moore, Agnes Moore...'); }
  await cine([{ d: S.bear, f: 'bad', x: 'Aile otomobille önden gitti. Lily ayıcığını unutmuş! O olmadan uyuyamaz. Saat 11, gemi 12\'de kalkıyor. Koş!' }]);
}
async function checkin() {
  sfx('horn'); await say('grant', 'Biletler! Hazır tutun! Adın ve sınıfın?');
  let bad = false;
  if (G.g === 'm') {
    const a = await ask('me', '...', [`"${G.name}, üçüncü sınıf. Bu gemiyi ben yaptım."`, '"Üçüncü sınıf. Acelem var!"']);
    await say('grant', a ? 'Herkesin acelesi var.' : 'Sen mi yaptın? Umarım sağlam yapmışsındır! Geç bakalım.'); if (!a) rel('kaptan', 3);
    await say('hale', 'Üçüncü sınıf için sağlık kontrolü. Dilini çıkar... Gözler iyi. Öksürüğün var mı?');
    const b = await ask('me', '...', ['"Hayır, turp gibiyim."', '"Koşmaktan nefesim kesildi sadece."']); await say('hale', b ? 'Doğru söyleyeni severim. Biraz su iç ve gemiye bin.' : 'Güzel. Sonraki!'); if (b) rel('hale', 6);
  } else if (G.plan === 'honest') { await say('ashford', 'O bizimle. Çocukların bakıcısı, adı listede.'); await say('grant', `${G.name}... evet, burada. Birinci sınıf, Ashford süiti. Hoş geldiniz.`); }
  else if (G.plan === 'agnes') { const a = await ask('grant', 'Dadı... Biletteki ad neydi?', ['Agnes More', 'Agnes Moore', 'Anne Moore']); bad = a !== 1 && await ask('grant', 'Listede öyle biri yok. Dur bakalım...', ['"Heyecandan karıştırdım. Agnes Moore!"', 'Sus ve bekle']) === 1; if (a === 1) await say('grant', 'Agnes Moore, tamam. Geç.'); }
  else { const a = await ask('grant', 'Senin biletini göremedim.', ['"Leydi Ashford\'un çocukları içeride ağlıyor. Ayıcıkları bende!"', '"Biletim... düşürdüm."', '"Ben gemide çalışıyorum."']); bad = a === 1; if (!bad) await say('grant', a ? 'Hangi bölüm? ... Neyse, çabuk ol!' : 'Ah, o çığlıkları buradan duyuyorum. Çabuk götür!'); }
  if (bad) { const p = Math.min(G.money, 5); G.money -= p; rel('kaptan', -4); await say('grant', `Bilet cezası beş şilin. ${p < 5 ? 'Bu kadar mı var? Ver hepsini.' : ''} Bir daha görmeyeyim.`); }
  if (G.g === 'f') { rel('henry', 15); await say('henry', 'Ayıcık! Ayıcığı getirdin! Lily, bak!'); }
  await cine([{ d: t => { sky(800, 450, 0); cloud(200 + t * 6, 70, 1); cloud(580 + t * 4, 100, .8); sea(300, 800, 150, t); ship(400 - t * 10, 330, .6, { t, name: 1 }); for (let i = 0; i < 26; i++) person(150 + i * 21, 452, extraLook(i), { t: t + i, s: .8, pose: 'wave', dir: i % 2 ? 1 : -1 }); }, f: 'horn', x: 'Saat 12:00. Düdükler çalıyor, mendiller sallanıyor. Titanic limandan ayrılıyor.' }]);
}
const dreamScenes = () => [
  { d: S.nightsea, x: 'Rüyanda gece. Deniz cam gibi, rüzgâr yok. Gemi ışıl ışıl ilerliyor.' },
  { d: S.berg, f: 'bell', x: 'Bir ses bağırıyor: "Tam önümüzde buz dağı!"' },
  { d: S.hit, f: 'crash', x: 'Çelik yırtılıyor. Duvardaki saat 23:40\'ı gösteriyor.' },
  { d: S.flood, f: 'splash', x: 'Koridorlara su doluyor. Kapılar kilitli. Çocuklar ağlıyor.' },
  { d: S.sinking, x: 'Işıklar sönüyor. Yirmi filika var. Gemide iki bin iki yüz kişi.' },
  { d: S.wake, f: 'bad', x: 'Ter içinde uyanıyorsun. Bugün 14 Nisan. Kaptana anlatmalısın.' }];
const crashScenes = b => [
  { d: S.berg, f: 'bell', x: b ? 'Saat 23:40. Kaptan hızı düşürdü, gözcüler tetikteydi. Yine de çok yakın!' : 'Saat 23:40. "Tam önümüzde buz dağı!" Bu kez rüya değil.' },
  { d: S.hit, f: 'crash', x: b ? 'Gemi dönüyor ama buz gövdeyi sıyırıyor. Yara daha küçük. Biraz daha zamanın var.' : 'Gemi tam hızla çarpıyor. Su altı bölmeye birden giriyor.' }];
