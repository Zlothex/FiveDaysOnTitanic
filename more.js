'use strict';
// ---------- Akşam havası, kovalanma, batış anları, hikâye günlük, tarih sinematikleri, menüler, hile ----------

// ===== ışık =====
function lamp(x, y, r, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,205,120,${a})`); g.addColorStop(1, 'rgba(255,205,120,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
function tint(rgb, a) { if (a <= .005) return; c.fillStyle = `rgba(${rgb},${a})`; c.fillRect(0, 0, W, H); }
function fxShip() {
  if (!SK2) {
    const m = G.clock, dusk = clamp(1 - Math.abs(m - 1110) / 130, 0, 1), dark = clamp((m - 1125) / 90, 0, 1), morn = clamp((600 - m) / 130, 0, 1);
    tint('255,236,190', morn * .12); tint('255,120,40', dusk * .24); tint('12,24,70', dark * .26);
    if (dark > 0) { c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) lamp(W * (.12 + i * .26), H * .34, Math.min(W, H) * .24, dark * .12); lamp(W / 2, H * .6, Math.min(W, H) * .3, dark * .1); c.globalCompositeOperation = 'source-over'; }
    return;
  }
  const s = SK2, t = s.t;
  if (p.d === 0 && t > .4 && t < .82) { // imdat roketleri
    const q = (T % 2.6) / 2.6, x = W * (.25 + rnd(Math.floor(T / 2.6)) * .5);
    if (q < .45) { const y = H * .5 - q / .45 * H * .38; c.fillStyle = '#ffe9b0'; c.fillRect(x - 1.5, y, 3, 16); }
    else { const k = (q - .45) / .55; for (let i = 0; i < 18; i++) { const an = i / 18 * 6.283; O(x + Math.cos(an) * k * 70, H * .12 + Math.sin(an) * k * 70 + k * k * 40, 2.6 * (1 - k) + .6, i % 3 ? '#fff' : '#ffd56a'); } tint('255,240,200', (1 - k) * .1); }
  }
  if (s.air < 1) { // boğulma
    const u = 1 - s.air; tint('2,26,34', .18 + u * .68);
    const g = c.createRadialGradient(W / 2, H * .5, Math.min(W, H) * (.55 - u * .45), W / 2, H * .5, Math.max(W, H) * .7); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${.4 + u * .55})`); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 14; i++) { const q = (T * (.5 + rnd(i) * .6) + rnd(i + 9)) % 1; c.globalAlpha = (1 - q) * .7; O(W / 2 + (rnd(i + 3) - .5) * 90 + Math.sin(T * 5 + i) * 6, H * .52 - q * H * .34, 2 + rnd(i + 5) * 5, '#bfeeee'); } c.globalAlpha = 1;
    RR(W / 2 - 80, H * .3, 160, 14, 7, '#0b2f37'); RR(W / 2 - 78, H * .3 + 2, 156 * Math.max(0, s.air), 10, 5, s.air < .35 ? '#ff7a5a' : '#9fe0e0'); TX('Nefes', W / 2, H * .3 - 8, '#fff', 17);
  }
}

// ===== akşam: güverte boşalır, salonlar dolar =====
setInterval(() => {
  if (!G || MODE !== 'ship' || !p || SK2) return;
  const eve = G.clock >= 1140;
  EX.forEach((e, i) => {
    if (e.ev) return;
    if (eve && !e.home && e.d < 2 && i % 4) { e.home = [e.d, e.a, e.b, e.x, e.v]; const big = i % 2; e.d = big ? 3 : 2; e.a = big ? 1040 : 1440; e.b = 1860; e.x = e.a + rnd(i + 31) * (e.b - e.a); e.v = i % 3 ? 0 : 22; }
    else if (!eve && e.home) { [e.d, e.a, e.b, e.x, e.v] = e.home; e.home = null; }
  });
  const due = G.day < 5 && G.fl.eve !== G.day && G.clock < 1110 && ((!mainLeft() && !pending()) || (G.day === 1 && Object.keys(G.met).length >= 4 && !G.fl.dance));
  if (due && !busy && !HUNT && p.st <= 0) eveningFalls();
}, 500);
async function eveningFalls() {
  G.fl.eve = G.day; await fade(L('Akşam oluyor', 'Evening falls'), L('Güneş denize indi. Lambalar yandı, salonlar doluyor, aşağıda müzik başladı.', 'The sun sinks into the sea. Lamps are lit, the saloons fill up, music starts below.'), 1700); G.clock = 1145; unfade(); sfx('bell');
}

// ===== ortam sesleri =====
let engG = null;
function engine() {
  if (engG || !AC) return; try { const o = AC.createOscillator(), o2 = AC.createOscillator(), f = AC.createBiquadFilter(); engG = AC.createGain(); engG.gain.value = 0; o.type = 'sawtooth'; o.frequency.value = 43; o2.type = 'sawtooth'; o2.frequency.value = 44.7; f.type = 'lowpass'; f.frequency.value = 130; o.connect(f); o2.connect(f); f.connect(engG); engG.connect(sfxG); o.start(); o2.start(); } catch (e) { engG = null; }
}
let amb = 0;
setInterval(() => {
  engine(); if (!AC) return; const on = G && p && MODE === 'ship' && !CINE; amb++;
  if (engG) engG.gain.value = !on || (SK2 && SK2.t > .75) ? 0 : [.015, .025, .035, .05, .085, .16][p.d];
  if (!on) return;
  if (seaG) seaG.gain.value *= 1 + .6 * Math.sin(T * .9);
  if (SK2) { if (SK2.air < 1) { note(58, .16, 'sine', .3); note(52, .16, 'sine', .22, .2); } else if (amb % 6 === 0) note(70 + Math.random() * 40, 1.1, 'sawtooth', .03); return; }
  const dining = (p.d === 3 && p.x > 1000 && p.x < 1900) || (p.d === 2 && p.x > 1400 && p.x < 1900) || (p.d === 1 && p.x > 2600 && p.x < 3100);
  if (dining && Math.random() < (G.clock >= 1140 ? .75 : .35)) { const f = 1900 + Math.random() * 1500; note(f, .09, 'triangle', .035); if (Math.random() < .4) note(f * 1.34, .12, 'sine', .025, .08); }
  if (dining && Math.random() < .5) note(180 + Math.random() * 160, .2, 'triangle', .018);
}, 420);

// ===== gerçek saklanma ve kovalanma =====
let HUNT = null;
const HIDES = [560, 1650, 2650, 3550];
const sIdx = x => SX.slice().sort((a, b) => Math.abs(a - x) - Math.abs(b - x))[0];
function hunt(look, who_, secs) {
  return new Promise(res => {
    const x = p.x > 2100 ? p.x - 620 : p.x + 620;
    HUNT = { k: look, who: who_, t: secs * [.75, 1, 1.25][CFG.dif], e: { d: p.d, x: clamp(x, 340, 3860), f: 1, st: 0 }, grace: 3, hid: null, found: 0, wait: 0, goalX: null, res };
    G.way = null; sfx('bell'); toast(L('Koş ya da bir dolaba saklan! Kat değiştirmek için merdivenleri kullan.', 'Run, or hide in a cupboard! Use the stairs to change decks.'));
  });
}
function endHunt(win) { const h = HUNT; HUNT = null; p.hid = false; keyClear(); h.res(win); }
function upHunt(dt) {
  const h = HUNT, e = h.e; h.t -= dt; if (e.st > 0) e.st -= dt; if (h.grace > 0) h.grace -= dt;
  if (h.t <= 0) return endHunt(true);
  if (h.grace > 0 || e.st > 0) { e.mv = false; return; }
  const sees = !h.hid && e.d === p.d && Math.abs(e.x - p.x) < 620, speed = [200, 232, 262][CFG.dif] * (sees ? 1 : .72);
  let tx, floor = null;
  if (!h.hid) { if (e.d === p.d) tx = p.x; else { tx = sIdx(e.x); floor = p.d; } }
  else if (h.found) tx = h.hid;
  else { // arıyor: biraz dolaşır, sonra başka kata bakar
    if (h.goalX == null || (Math.abs(e.x - h.goalX) < 8 && !h.next)) { h.goalX = 400 + Math.random() * 3300; h.look = (h.look || 0) + 1; if (h.look % 3 === 0) h.next = clamp(e.d + (Math.random() < .5 ? 1 : -1), 0, 5); }
    if (h.next != null) { if (h.next === e.d) h.next = null; else { tx = sIdx(e.x); floor = h.next; } }
    if (tx == null) tx = h.goalX;
  }
  if (floor != null && Math.abs(e.x - tx) < 8) { e.from = e.d; e.d += Math.sign(floor - e.d); e.st = .55; sfx('step'); return; }
  const s = Math.sign(tx - e.x); e.mv = !!s && Math.abs(tx - e.x) > 4; if (e.mv) { e.f = s; e.x += s * Math.min(speed * dt, Math.abs(tx - e.x)); }
  if (e.d === p.d && Math.abs(e.x - p.x) < 30 && (!h.hid || h.found)) return endHunt(false);
}
function huntBack(vis) {
  if (!HUNT) return;
  for (let d = 0; d < 6; d++) for (const x of HIDES) if (vis(x - 50, x + 50)) { const f = FL(d); RR(x - 40, f - 116, 80, 116, 5, '#5a3a22'); R(x - 33, f - 108, 66, 104, '#23150d'); R(x - 40, f - 116, 80, 7, '#d7a04a'); }
}
function huntFront(py, vis) {
  if (!HUNT) return; const h = HUNT, e = h.e, f = FL(p.d);
  if (h.hid) { const x = h.hid; RR(x - 33, f - 108, 66, 104, 3, '#7a4f2e'); LN(x, f - 108, x, f - 6, '#3d2616', 3); R(x - 22, f - 86, 44, 9, '#1a0f08'); O(x - 8, f - 52, 3, '#d7a04a'); O(x + 8, f - 52, 3, '#d7a04a'); O(x - 9, f - 82, 2.4, '#fff'); O(x + 9, f - 82, 2.4, '#fff'); }
  if (vis(e.x - 30, e.x + 30)) { const y = FL(e.d) + (e.st > 0 ? (e.from - e.d) * DH * e.st / .55 : 0); person(e.x, y, h.k, { t: T, dir: e.f, ph: e.mv ? T * 13 : null }); TX(h.hid ? '?' : '!', e.x, y - 112, h.hid ? '#ffe08a' : '#ff5a3a', 34, 'Limelight'); }
}
const things1 = things;
things = function () {
  if (!HUNT) return things1();
  if (HUNT.hid) return [{ d: p.d, x: p.x, hid: 1, n: L('Dolaptan çık', 'Leave the cupboard'), f: () => { HUNT.hid = null; HUNT.found = 0; p.hid = false; sfx('step'); } }];
  return HIDES.map(x => ({ d: p.d, x, hid: 1, n: L('Saklan', 'Hide'), f: () => { const e = HUNT.e; HUNT.found = e.d === p.d && Math.abs(e.x - x) < 170 && HUNT.grace <= 0 ? 1 : 0; HUNT.hid = x; HUNT.goalX = null; HUNT.next = null; p.x = x; p.hid = true; keyClear(); sfx('step'); } }));
};
const upShip0 = upShip;
upShip = function (dt) {
  if (p.hid) K.left = K.right = 0;
  upShip0(dt);
  if (!SK2 && MODE === 'ship' && G) G.clock = Math.min(G.clock + dt * 1.1, pending() ? 1350 : 1437);
  if (HUNT && !busy && MODE === 'ship') upHunt(dt);
};
const press0 = press;
press = function (k) { if (HUNT?.hid && (k === 'up' || k === 'down')) return; return press0(k); };
const goal0 = goal;
goal = function () { return HUNT ? { x: `<b>Saklan!</b> Peşindeki adam ${Math.ceil(HUNT.t)} saniye sonra vazgeçecek.` } : goal0(); };
RX.push([/^Peşindeki adam (\d+) saniye sonra vazgeçecek\.$/, a => `Your pursuer gives up in ${a} seconds.`]);
L('Saklan!', 'Hide!');
async function chaseScene(look, secs) {
  for (let i = 0; i < 3; i++) {
    if (await hunt(look, null, secs)) { sfx('good'); return true; }
    sfx('bad'); if (i < 2) await say(null, L('Yakalandın! Elinden sıyrıldın, bir daha dene.', 'Caught! You wriggle free. Try again.'));
  }
  return false;
}
const stepOf = (no, day) => ST_.find(s => s.no === no && s.day === day);
stepOf(1, 3).run = async () => {
  await chat([OFFICER, L('Burada kaçak bir çocuk görülmüş. Sen! Yanındaki kim? Dur!', 'A stowaway boy was seen here. You! Who is that with you? Stop!')], [SAM, L('Koş! Ben senin peşindeyim!', 'Run! I\'m right behind you!')]);
  G.fl.withSam = 1; const w = await chaseScene(LOOK.grant, 28); G.fl.withSam = 0;
  await chat([SAM, w ? L('İzimizi kaybetti! Nefesim kesildi ama kimse beni bulamadı.', 'He lost us! I\'m out of breath, but nobody found me.') : L('Bizi gördü ama düdük çaldı, gitmek zorunda kaldı. Ucuz atlattık.', 'He saw us, but a whistle called him away. That was close.')]);
};
stepOf(3, 4).run = async () => {
  await chat([CRANE, L('O çantada mektuplar var, biliyorum. Ver onu bana!', 'There are letters in that bag, I know it. Give it here!')]);
  const w = await chaseScene(LOOK.patron, 30);
  await chat([CRANE, w ? L('Kayboldu... New York\'ta görüşürüz, bakıcı.', 'Vanished... See you in New York, nanny.') : L('Aha, bir zarf! ... Bu bir çocuk resmi. Peh!', 'Aha, an envelope! ... It\'s a child\'s drawing. Bah!')]);
};
stepOf(1, 3).goal = L('Görevliler Sam\'i arıyor! Onunla kaç ve saklan.', 'Stewards are after Sam! Run and hide with him.');
stepOf(3, 4).goal = L('Crane mektupların peşinde. Çantayla kaç ve saklan.', 'Crane wants the letters. Run with the bag and hide.');

// ===== batış: süre, gerçek saatler, sinematikler =====
const XS = {
  boats(t) { sky(800, 450, 1); sea(330, 800, 120, t, 1); c.save(); c.translate(400, 300); c.rotate(-.05); ship(0, 0, .62, { t, lit: 1, nosmoke: 1 }); c.restore(); const y = 250 + Math.min(t * 22, 90); LN(505, 240, 505, y, '#8a8f8a', 1.5); LN(575, 240, 575, y, '#8a8f8a', 1.5); P([490, y, 590, y, 575, y + 24, 505, y + 24], '#f3ead3'); for (let i = 0; i < 4; i++) O(515 + i * 17, y - 5, 6, '#3a2a1e');
    const q = (t * .45) % 1; if (q < .5) R(150, 300 - q * 200, 3, 18, '#ffe9b0'); else for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283, r = (q - .5) * 130; O(150 + Math.cos(a) * r, 205 + Math.sin(a) * r + (q - .5) * 40, 3, i % 2 ? '#fff' : '#ffd56a'); } },
  dark(t) { sky(800, 450, 1); sea(312, 800, 140, t, 1); c.save(); c.beginPath(); c.rect(0, 0, 800, 316); c.clip(); ship(420, 345 + t * 5, .62, { t, lit: t < 1 || (t < 3 && Math.sin(t * 25) > 0), tilt: -.24, nosmoke: 1 }); c.restore(); },
  split(t) { sky(800, 450, 1); sea(312, 800, 140, t, 1); const q = clamp((t - .8) / 4, 0, 1); c.save(); c.beginPath(); c.rect(0, 0, 800, 318); c.clip();
    c.save(); c.translate(-q * 40, q * 170); c.translate(400, 320); c.rotate(-.18 - q * .25); c.beginPath(); c.rect(-520, -300, 520, 320); c.clip(); ship(0, 0, .62, { t, lit: t < .8, nosmoke: 1 }); c.restore();
    c.save(); c.translate(q * 30, q * 40); c.translate(400, 320); c.rotate(-.18 + Math.min(q * 1.1, .85)); c.beginPath(); c.rect(0, -300, 520, 320); c.clip(); ship(0, 0, .62, { t, nosmoke: 1 }); c.restore(); c.restore();
    if (t > .8 && t < 1.2) { c.fillStyle = 'rgba(255,220,150,.35)'; c.fillRect(0, 0, 800, 450); } for (let i = 0; i < 30; i++) O(300 + rnd(i) * 220 + Math.sin(t * 3 + i) * 4, 316 - rnd(i + 4) * 60 * q * (1 - q) * 4, 3 + rnd(i + 8) * 5, '#bfeeee'); },
};
const beginSink1 = beginSink;
beginSink = function () {
  beginSink1(); SK2.dur = (G.fl.belief === 2 ? 110 : 90) * [1.25, 1, .9][CFG.dif]; SK2.ev = {};
};
const sinkStep = async (scene) => { keyClear(); await cine(scene); if (SK2 && MODE === 'ship') hudShow(true); };
const TIMES = [
  [1440, () => toast(L('00:00 · Kaptanın emri: can yelekleri! Filikalar hazırlanıyor.', '00:00 · Captain\'s order: lifebelts on! The boats are being readied.'))],
  [1485, () => sinkStep([{ d: XS.boats, f: 'splash', x: L('00:45. İlk filika yarı boş denize indiriliyor. Gökyüzüne ilk imdat roketi fırlıyor.', '00:45. The first lifeboat is lowered half empty. The first distress rocket shoots into the sky.') }])],
  [1515, () => toast(L('01:15 · Pruva sulara gömüldü. Orkestra hâlâ çalıyor.', '01:15 · The bow is under water. The band is still playing.'))],
  [1545, () => sinkStep([{ d: XS.dark, f: 'crash', x: L('01:45. Güverte dikleşiyor, ışıklar titriyor. Telsizden son çağrılar gidiyor.', '01:45. The deck grows steep and the lights flicker. The last calls go out over the wireless.') }])],
  [1565, () => toast(L('02:05 · Son filikalar iniyor! Acele et!', '02:05 · The last boats are leaving! Hurry!'))],
];
const upSink0 = upSink;
upSink = function (dt) {
  const before = SK2.air;
  upSink0(dt); if (!SK2 || MODE !== 'ship') return;
  if (before > .5 && SK2.air <= .5) toast(L('Boğuluyorsun! Yukarı çık!', 'You\'re drowning! Get up!'));
  if (before < .6 && SK2.air > before && depth(p.d, p.x) <= 74 && !SK2.gasp) { SK2.gasp = 1; sfx('splash'); toast(L('Derin bir nefes...', 'A deep breath...')); }
  if (SK2.air < .5) SK2.gasp = 0;
  if (busy) return; const now = 1420 + SK2.t * 160;
  for (const [m, run] of TIMES) if (now >= m && !SK2.ev[m]) { SK2.ev[m] = 1; run(); break; }
};
const ending1 = ending;
ending = async function (k) {
  if (SK2 && !SK2.broke) {
    SK2.broke = 1; MODE = 'wait';
    await cine([{ d: XS.split, f: 'crash', x: L('02:18. Korkunç bir gürültüyle gemi ikiye ayrılıyor. Işıklar son kez sönüyor.', '02:18. With a terrible roar the ship breaks in two. The lights go out for the last time.') }]); MODE = 'wait';
  }
  return ending1(k);
};

// ===== kapanış: kurtardıklarına ne oldu =====
const FATE = {
  edgar: L('Edgar bir kıyı telsiz istasyonunda çalıştı. Her gece nöbete "duyan var mı?" diye başladı.', 'Edgar went to work at a coastal wireless station. He began every night watch with "Can anyone hear me?"'),
  finn: L('Finn New York\'ta bir salonda keman çaldı. İlk parçasını hep o geceye ayırdı.', 'Finn played the fiddle in a New York hall. His first tune was always for that night.'),
  burke: L('Burke bir daha kazan dairesine inmedi. Limanda küçük bir fırın açtı.', 'Burke never went down to a boiler room again. He opened a small bakery by the harbour.'),
  hale: L('Doktor Hale filikada kimseyi bırakmadı. Sonra yoksullar için bir klinik kurdu.', 'Doctor Hale left no one untended in the boat. Later she founded a clinic for the poor.'),
  margit: L('Margit rıhtımda kız kardeşine kavuştu. Sekiz yılı tek bir sarılışa sığdırdılar.', 'Margit found her sister on the pier. They fitted eight years into a single embrace.'),
  whitlock: L('Bay Whitlock fabrikalarına filika fonu kurdu. Ve artık her pazar oğluyla yemek yedi.', 'Mr. Whitlock set up a lifeboat fund at his factories. And every Sunday he now dined with his son.'),
  odette: L('Odette sahneye döndü. Perdeden önce her gece bir dakika sustu.', 'Odette returned to the stage. Every night before the curtain she kept a minute\'s silence.'),
  ashford: L('Leydi Ashford çocuklarıyla yeni bir hayat kurdu; bu kez kimseden kaçmadan.', 'Lady Ashford built a new life with her children, this time running from no one.'),
  henry: L('Henry ile Lily büyüdü. Lily denizci oldu, Henry o geceyi anlatan bir kitap yazdı.', 'Henry and Lily grew up. Lily went to sea, and Henry wrote a book about that night.'),
  nilsen: L('Bayan Nilsen ve Elsie bir çiftliğe yerleşti. Elsie hâlâ saklambaçta yenilmiyor.', 'Mrs. Nilsen and Elsie settled on a farm. Elsie is still unbeaten at hide and seek.'),
  x21: L('Demir kapıdan çıkardığın aile her nisanda sana bir kart yolladı.', 'The family you freed from the gate sent you a card every April.'),
  x23: L('Sam teyzesini buldu. Uğurlu düdüğünü ömrü boyunca sakladı.', 'Sam found his aunt. He kept his lucky whistle all his life.'),
  x24: L('Ters dönen filikadan kurtulanlar adını çocuklarına anlattı.', 'Those saved from the overturned boat told their children your name.'),
};
const XLOOK = { x21: 'lady', x23: 'boy', x24: 'grant' };
const card = (k, i, n) => t => {
  R(0, 0, 800, 450, '#07242c'); lamp(400, 200, 330, .22); for (let j = 0; j < 50; j++) { c.globalAlpha = .25 + .3 * Math.sin(t * 2 + j); O(rnd(j) * 800, rnd(j + 7) * 450, 1.4, '#fff'); } c.globalAlpha = Math.min(1, t * 1.6);
  const y = 168 + Math.max(0, 1 - t) * 20; RR(270, y, 260, 254, 10, '#f6eedb'); R(280, y + 10, 240, 200, '#c9b589'); R(280, y + 168, 240, 42, '#a98f64');
  person(400, y + 196, LOOK[XLOOK[k] || k], { t, s: 1.55, pose: 'wave' }); TX(k[0] === 'x' ? '1912' : NPC[k].n, 400, y + 240, '#1d2a2c', 22, 'Limelight'); TX(`${i + 1}/${n}`, 500, y + 30, '#5a4a32', 14); c.globalAlpha = 1;
};
async function epilogue() {
  const ks = Object.keys(G.saved || {}).filter(k => FATE[k]); if (!ks.length) return;
  await cine(ks.map((k, i) => ({ d: card(k, i, ks.length), f: 'talk', x: FATE[k] })));
}

// ===== hikâye gibi günlük =====
const OPEN = ['', L('Sevgili günlük, bugün hayatım Liverpool\'un taş sokaklarında koşarak başladı. Düdük çalmadan az önce o dev gemiye adım attım.', 'Dear diary, today my life began with a run down the cobbled streets of Liverpool. Just before the whistle blew, I stepped onto that giant ship.'),
  L('Sabah koridorda bir annenin sesiyle uyandım. Deniz sakindi ama gemi hiç de sakin değildi.', 'I woke to a mother\'s voice in the corridor. The sea was calm, but the ship was anything but.'),
  L('Bugün herkes aynı şeyi fısıldadı: gemide bir hırsız var.', 'Today everyone whispered the same thing: there is a thief on board.'),
  L('Genzimi yakan bir duman kokusuyla başladı gün. Aşağıda, kimsenin görmediği yerde bir şeyler yanlış gidiyordu.', 'The day began with smoke stinging my nose. Down below, where nobody looks, something was going wrong.'),
  L('Son gün. Elim hâlâ titriyor.', 'The last day. My hand is still shaking.')];
const CLOSE = ['', L('Yatağım hafifçe sallanıyor. İlk kez bir yere değil, bir hayata doğru gittiğimi hissediyorum.', 'My bed rocks gently. For the first time I feel I\'m heading not to a place, but to a life.'),
  L('Uyumadan önce lombozdan baktım; yıldızlar suya dökülmüş gibiydi.', 'Before sleeping I looked through the porthole; the stars seemed spilled across the water.'),
  L('Lambayı söndürürken koridorda hâlâ ayak sesleri vardı.', 'There were still footsteps in the corridor as I turned down the lamp.'),
  L('Gece serinledi. Nedense içim de üşüdü.', 'The night turned cool. For some reason, so did my heart.'),
  L('Yarın diye bir şey olacak mı, bilmiyorum.', 'I don\'t know if there will be a tomorrow.')];
const DIDS = {
  cabin: L('Kamaramı bulup bavulumu ranzanın altına ittim; artık burası benim küçük evim.', 'I found my cabin and pushed my case under the bunk; this is my little home now.'),
  dance: L('Akşam aşağıdaki salonda kemanlar coştu; ayaklarım ağrıyana kadar dans ettim.', 'In the evening the fiddles caught fire downstairs; I danced until my feet ached.'),
  found: L('Elsie\'yi saklandığı yerde bulduğumda yüreğim yeniden atmaya başladı.', 'When I found Elsie in her hiding place, my heart started beating again.'),
  elsie: L('Onu annesine götürdüm; o sarılışı ömrüm boyunca unutmayacağım.', 'I took her to her mother; I will never forget that embrace.'),
  caught: L('Hırsızın peşinden merdivenleri ikişer ikişer çıktım ve yakaladım!', 'I took the stairs two at a time after the thief, and caught him!'),
  jewel: L('Kolyeyi geri verince Leydi Ashford ilk kez bana gerçekten baktı.', 'When I returned the necklace, Lady Ashford truly looked at me for the first time.'),
  fire: L('Kazan dairesinde alevlerle boğuştum; saçlarım hâlâ is kokuyor.', 'I fought the flames in the boiler room; my hair still smells of soot.'),
  letter: L('Eve bir mektup yazdım. Bazı cümleleri üç kez sildim.', 'I wrote a letter home. I struck out some sentences three times.'),
  plan: L('Geminin planlarına uzun uzun baktım; hangi kapının nereye açıldığını ezberledim.', 'I pored over the ship\'s plans and learned which door leads where.'),
  pass: L('Kazanların arkasında kimsenin bilmediği bir merdiven keşfettim.', 'Behind the boilers I discovered a ladder nobody knows about.'),
  chest: L('Ambarda tozlu bir sandık açtım; içindeki cep saati artık bende.', 'I opened a dusty chest in the hold; its pocket watch is mine now.'),
  string: L('Finn\'e yeni bir keman teli götürdüm; gözleri parladı.', 'I brought Finn a new fiddle string; his eyes lit up.'),
};
const EVS = {
  1: L('Sam\'in sırrı artık benim de sırrım.', 'Sam\'s secret is now mine too.'), 2: L('Harry\'nin hatırası için elimden geleni yaptım.', 'I did what I could for Harry\'s memory.'), 3: L('Leydi\'nin sırrını kimseye satmadım.', 'I sold the Lady\'s secret to no one.'),
  4: L('Finn\'in konseri salonu ayağa kaldırdı.', 'Finn\'s concert brought the room to its feet.'), 5: L('Margit\'in yüzündeki sevinç bütün güne yetti.', 'The joy on Margit\'s face lasted me all day.'), 6: L('Bir baba ile oğlun aynı masaya oturduğunu gördüm.', 'I saw a father and son sit down at the same table.'),
  7: L('Odette sudan korkmamayı öğreniyor; ben de öğretmenliği.', 'Odette is learning not to fear water; I am learning to teach.'), 8: L('Revirde ateşler içindeki insanlara su taşıdım.', 'I carried water to the fevered in the infirmary.'), 9: L('Ateşçilerin yanında terin ne demek olduğunu anladım.', 'Beside the stokers I learned what sweat really means.'),
  10: L('Kalbim bugün her zamankinden hızlı attı.', 'My heart beat faster than usual today.'), 11: L('Kaybolan bir mektup sahibine kavuştu.', 'A lost letter found its owner.'), 12: L('Üniformanın her zaman doğruyu söylemediğini gördüm.', 'I learned that a uniform does not always tell the truth.'),
  13: L('Kart masasında hile yapanın maskesi düştü.', 'The mask fell from a cheat at the card table.'), 14: L('Duvarın ardında yanan bir ateş var; bunu düşünmeden edemiyorum.', 'A fire burns behind that wall; I can\'t stop thinking about it.'), 15: L('Gözcüler artık dürbünsüz kalmayacak.', 'The lookouts won\'t be left without their glasses.'),
  16: L('Demir kapıların anahtarı artık güvende.', 'The key to the iron gates is safe now.'), 17: L('Avizelerin altında, ait olmadığım bir dünyada döndüm durdum.', 'Under the chandeliers I spun around in a world I don\'t belong to.'), 18: L('Halatı çekerken avuçlarım yandı, kahkahamız tavana vurdu.', 'My palms burned on the rope and our laughter hit the ceiling.'),
  19: L('Mutfakta patates kabukları havada uçuştu.', 'Potato peels flew through the galley.'), 20: L('Kaptanın sofrasında oturdum; kimse buna inanmayacak.', 'I sat at the captain\'s table; no one will believe it.'),
};
L('Bugün yeni yüzler de tanıdım:', 'I met new faces today too:');
diaryPage = function () {
  const s = G.snap || { met: [], fl: {}, money: G.money }, l = [OPEN[G.day]];
  for (const k in DIDS) if (G.fl[k] && !s.fl[k]) l.push(DIDS[k]);
  for (const [no, ok] of tasksOf()) if (ok && EVS[no]) l.push(EVS[no]);
  for (const k in USED) if (G.used[k] === G.day) l.push(USED[k]);
  const nw = Object.keys(NPC).filter(k => G.met[k] && !s.met.includes(k)); if (nw.length) l.push('Bugün yeni yüzler de tanıdım:', ...nw.map((k, i) => NPC[k].n + (i < nw.length - 1 ? ',' : '.')));
  const m = G.money - s.money; l.push(m > 0 ? `Kesem ${m} şilin ağırlaştı.` : m < 0 ? `Bugün ${-m} şilin harcadım.` : 'Kesem sabahki gibi.');
  l.push(CLOSE[G.day]); return { day: G.day, l };
};
for (const k in NPC) { EN.set(NPC[k].n + ',', tr1(NPC[k].n) + ','); EN.set(NPC[k].n + '.', tr1(NPC[k].n) + '.'); }
function tr1(s) { return EN.get(s) || s; }
pageHtml = d => `<h3>${d.day}. gün</h3><p class="story">${d.l.map(x => `<span>${x}</span>`).join(' ')}</p>`;

// ===== o gün gerçekte ne oldu =====
const greenHills = () => { P([0, 320, 120, 225, 260, 300, 380, 250, 520, 320], '#3f7a4a'); P([330, 320, 540, 235, 700, 290, 800, 250, 800, 320], '#356a40'); };
const HIST = [null,
  [t => { sky(800, 450, .05); cloud(150 + t * 6, 80, .9); R(0, 290, 800, 30, '#8a7d6a'); for (let i = 0; i < 9; i++) R(30 + i * 95, 205 + rnd(i) * 40, 60, 90, '#9c5a45'); sea(315, 800, 135, t); ship(330 + t * 14, 345, .55, { t, name: 1 }); c.save(); c.translate(640 - Math.min(t * 14, 60), 372); c.scale(.22, .22); ship(0, 0, 1, { t }); c.restore(); },
    L('GERÇEKTE BUGÜN · 10 Nisan 1912. Titanic öğle saatlerinde Southampton\'dan ayrıldı. Daha limandan çıkarken, emişiyle halatlarını kopardığı New York gemisine çarpmasına ramak kaldı. Akşam Fransa\'da Cherbourg\'dan yolcu aldı.', 'ON THIS DAY · 10 April 1912. Titanic left Southampton around noon. While still in harbour her suction snapped the liner New York from her ropes, and they nearly collided. That evening she took on passengers at Cherbourg, France.')],
  [t => { sky(800, 450, .08); cloud(500 + t * 5, 70, 1); greenHills(); sea(312, 800, 138, t); ship(470 + t * 6, 345, .42, { t }); for (let i = 0; i < 2; i++) { const x = 130 + i * 110 + t * 10; P([x - 35, 372, x + 35, 372, x + 24, 390, x - 24, 390], '#5a3a22'); person(x, 374, LOOK.lady, { t: t + i, s: .6 }); } },
    L('GERÇEKTE BUGÜN · 11 Nisan 1912. Gemi İrlanda\'da Queenstown açıklarında son kez durdu. Küçük teknelerle yolcular ve posta çuvalları geldi. Öğleden sonra demir alıp açık okyanusa yöneldi.', 'ON THIS DAY · 11 April 1912. The ship stopped for the last time off Queenstown, Ireland. Small tenders brought passengers and sacks of mail. In the early afternoon she weighed anchor and headed for the open ocean.')],
  [t => { sky(800, 450, .25); O(620, 250, 46, '#ffd27a'); sea(300, 800, 150, t); ship(200 + t * 22, 345, .5, { t, lit: 1 }); },
    L('GERÇEKTE BUGÜN · 12 Nisan 1912. Deniz sakin, hava güzeldi. Titanic bir günde yaklaşık 386 deniz mili yol aldı. Telsizciler yolcuların telgraflarını göndermekle meşguldü, diğer gemilerden buz haberleri gelmeye başlamıştı.', 'ON THIS DAY · 12 April 1912. The sea was calm and the weather fine. Titanic covered about 386 nautical miles in a day. The wireless men were busy sending passengers\' messages, and reports of ice had begun arriving from other ships.')],
  [t => { R(0, 0, 800, 450, '#2a1a14'); for (let i = 0; i < 4; i++) { const x = 90 + i * 190; RR(x, 140, 130, 180, 60, '#171311'); E(x + 65, 260, 40, 34 + Math.sin(t * 9 + i) * 6, '#ff7a2a'); E(x + 65, 268, 24, 20, '#ffd56a'); } R(0, 345, 800, 105, '#14100e'); person(290, 390, LOOK.burke, { t, s: 1.7, pose: 'shovel' }); person(520, 395, LOOK.burke, { t: t + .6, s: 1.6, pose: 'shovel', dir: -1 }); lamp(400, 260, 380, .25); },
    L('GERÇEKTE BUGÜN · 13 Nisan 1912. Yola çıkmadan beri bir kömürlükte için için süren yangın sonunda söndürüldü. Yolcuların çoğunun bundan haberi bile olmadı. Gece telsiz cihazı bozuldu; iki operatör saatlerce uğraşıp onardı.', 'ON THIS DAY · 13 April 1912. A fire that had smouldered in a coal bunker since before departure was finally put out. Most passengers never knew of it. That night the wireless broke down, and the two operators worked for hours to mend it.')],
  [t => { sky(800, 450, 1); sea(300, 800, 150, t, 1); iceberg(640 - t * 6, 318, .5, 1); ship(260 + t * 18, 335, .48, { t, lit: 1 }); },
    L('GERÇEKTE BUGÜN · 14 Nisan 1912. Gün boyu buz uyarıları geldi; planlanan filika tatbikatı yapılmadı. Hava dondurucu, deniz cam gibiydi ve ay yoktu. Gözcüler saat 23:40\'ta buzdağını gördü. Gemi hâlâ tam hıza yakın gidiyordu.', 'ON THIS DAY · 14 April 1912. Ice warnings came in all day, and no lifeboat drill was held. The air was freezing, the sea like glass, and there was no moon. At 23:40 the lookouts saw the iceberg. The ship was still moving at nearly full speed.')],
];
const history = d => cine([{ d: HIST[d][0], f: 'horn', x: HIST[d][1] }]);
const diary0 = diary;
diary = async function () { await diary0(); await history(G.day); };
const startSink1 = startSink;
startSink = async function () { await history(5); return startSink1(); };

// ===== 1912 duraklatma menüsü =====
let pauseOpen = false;
async function pause() {
  if (MODE === 'title') return settings();
  if (pauseOpen || busy || (MODE !== 'ship' && MODE !== 'street') || !$('modal').classList.contains('hide') || !$('dlg').classList.contains('hide')) return;
  pauseOpen = true; const box = $('box'); box.classList.add('ledger');
  const a = await modal((b, done) => {
    html(b, `<div class="crest">R.M.S. TITANIC · 1912</div><h2>Yolcu Defteri</h2><p class="sub">Oyun durdu. Saat bekliyor.</p><div class="menu"><button class="go">Devam et</button><button data-a="set">Ayarlar</button><button data-a="save">Kaydet</button><button data-a="home">Ana menü</button></div>`);
    b.querySelector('.go').onclick = () => done(); b.querySelectorAll('[data-a]').forEach(x => x.onclick = () => done(x.dataset.a)); mkeys = k => { if (k === 'Escape') done(); };
  });
  box.classList.remove('ledger'); pauseOpen = false;
  if (a === 'set') return settings();
  if (a === 'save') { if (SK2) return toast(L('Batış gecesinin başı zaten kayıtlı.', 'The start of the sinking night is already saved.')); autosave(); toast(G.cheat ? L('Hile modunda kayıt yapılmaz.', 'No saving in cheat mode.') : L('Deftere işlendi: oyun kaydedildi.', 'Entered in the ledger: game saved.')); }
  if (a === 'home') { autosave(); HUNT && endHunt(false); toTitle(); }
}
$('bset').onclick = pause;

// ===== zorluk: yeni oyunda seç =====
{
  const d = document.createElement('div'); d.id = 'pdif'; d.innerHTML = '<span>Zorluk</span><div class="seg">' + ['Kolay', 'Orta', 'Zor'].map((n, i) => `<button data-v="${i}">${n}</button>`).join('') + '</div>';
  $('pc').before(d); const mark_ = () => d.querySelectorAll('button').forEach(b => b.classList.toggle('here', +b.dataset.v === CFG.dif));
  d.querySelectorAll('button').forEach(b => b.onclick = () => { CFG.dif = +b.dataset.v; applyCfg(); mark_(); }); mark_(); $('bnew').addEventListener('click', mark_);
}

// ===== hile modu: ana menüde TITANIC yaz ya da başlığa 5 kez hızlı dokun =====
let typed = '', taps = [];
const onTitle = () => MODE === 'title' && !busy && !$('title').classList.contains('hide');
addEventListener('keydown', e => { if (!onTitle() || e.key.length !== 1) return; typed = (typed + e.key.toUpperCase().replace('İ', 'I')).slice(-7); if (typed === 'TITANIC') { typed = ''; cheat(); } });
document.querySelector('#title h1').addEventListener('pointerdown', () => { const n = performance.now(); taps = [...taps.filter(x => n - x < 2500), n]; if (taps.length >= 5) { taps = []; if (onTitle()) setTimeout(cheat, 60); } });
function cheatGame(g = 'm') { G = fresh(g, ''); G.cheat = 1; G.m0 = G.money; snap(); }
async function watch(scenes) { show('title', false); await scenes(); show('title'); }
async function cheat() {
  cheatGame(); sfx('good');
  const films = [
    [L('Qulvaris introsu', 'Qulvaris intro'), () => replayIntro()],
    [L('Titanic görüntüsü', 'Titanic footage'), async () => { if (!await film()) await watch(oldFilm); }],
    [L('15 Nisan bayrağı (önizleme)', '15 April flag (preview)'), async () => { mourning(true); show('title'); }],
    [L('Anma listesi', 'Memorial list'), async () => { await memorial(); show('title'); }],
    [L('Erkek giriş hikâyesi', 'Shipbuilder\'s intro'), () => watch(() => introM())], [L('Kadın giriş hikâyesi', 'Nanny\'s intro'), () => { cheatGame('f'); return watch(() => introF()); }], [L('Rüya', 'The dream'), () => watch(() => cine(dreamScenes()))],
    ...[1, 2, 3, 4, 5].map(d => [`${d}. gün: gerçek tarih`, () => watch(() => history(d))]),
    [L('Çarpışma', 'The collision'), () => watch(() => cine(crashScenes(false)))], [L('Filikalar ve roketler', 'Boats and rockets'), () => watch(() => cine([{ d: XS.boats, x: '' }, { d: XS.dark, x: '' }, { d: XS.split, x: '' }]))],
    [L('Kapanış kartları', 'Epilogue cards'), () => { G.saved = Object.fromEntries(Object.keys(FATE).map(k => [k, 1])); return watch(() => epilogue()); }],
  ];
  const jumps = [...[1, 2, 3, 4, 5].map(d => [`${d}. güne git`, () => jump(d, 'm')]), ...[1, 2, 3, 4, 5].map(d => [`${d}. güne git (bakıcı)`, () => jump(d, 'f')]), [L('Batış gecesine git', 'Jump to the sinking'), () => jump(5, 'm', true)]];
  const all = [...films, ...jumps];
  const i = await modal((b, done) => {
    html(b, `<h2>Hile modu</h2><p>Sinematikleri izle ya da bir güne atla. Bu modda oyun kaydedilmez.</p><h3>Sinematikler</h3><div class="cheat">${films.map((f, i) => `<button data-i="${i}">${f[0]}</button>`).join('')}</div><h3>Atla</h3><div class="cheat">${jumps.map((f, i) => `<button data-i="${films.length + i}">${f[0]}</button>`).join('')}</div><div class="row"><button class="go">Kapat</button></div>`);
    b.querySelectorAll('[data-i]').forEach(x => x.onclick = () => done(+x.dataset.i)); b.querySelector('.go').onclick = () => done(); mkeys = k => { if (k === 'Escape') done(); };
  });
  if (i != null) await all[i][1]();
}
function jump(day, g, sink) {
  cheatGame(g); Object.assign(G, { day, clock: 540, money: 30 }); G.fl.cabin = 1; if (day === 1) G.fl.cabin = 0; show('title', false); startShip(); if (day === 1) { p.d = 3; p.x = 2000; } snap();
  if (sink) { G.fl.told = 1; G.fl.belief = 1; startSink(); }
}
RX.push([/^(\d)\. gün: gerçek tarih$/, d => `Day ${d}: real history`], [/^(\d)\. güne git$/, d => `Go to day ${d}`], [/^(\d)\. güne git \(bakıcı\)$/, d => `Go to day ${d} (nanny)`]);

for (const [a, b] of [['Yolcu Defteri', 'Passenger Ledger'], ['Oyun durdu. Saat bekliyor.', 'The game is paused. The clock waits.'], ['Devam et', 'Continue'], ['Kaydet', 'Save'], ['Ana menü', 'Main menu'], ['Zorluk', 'Difficulty'], ['Hile modu', 'Cheat mode'], ['Sinematikleri izle ya da bir güne atla. Bu modda oyun kaydedilmez.', 'Watch the cinematics or jump to a day. The game is not saved in this mode.'], ['Sinematikler', 'Cinematics'], ['Bir Qulvaris Studios oyunu', 'A Qulvaris Studios game'], ['Atla', 'Jump']]) EN.set(a, b);
translateAll();

// ---------- Qulvaris introsu ve Titanic görüntüsü ----------
// video/titanic.mp4 konursa introdan sonra sepya olarak oynar; dosya yoksa atlanır
function film() {
  return new Promise(done => {
    const d = document.createElement('div'); d.id = 'film';
    d.innerHTML = `<video src="video/titanic.mp4" muted autoplay playsinline></video><button>${L('Geç', 'Skip')}</button>`;
    const v = d.firstChild;
    let over = false;
    const end = ok => { if (over) return; over = true; removeEventListener('keydown', key, true); d.remove(); done(ok); };
    const key = e => { e.stopImmediatePropagation(); if (['Enter', ' ', 'Escape'].includes(e.key)) end(true); };
    v.onended = () => end(true); v.onerror = () => end(false);
    d.lastChild.onclick = () => end(true);
    addEventListener('keydown', key, true); document.body.appendChild(d);
    v.play?.().catch(() => {});
  });
}
function replayIntro() {
  return new Promise(done => {
    const s = document.createElement('script'); s.src = 'intro.js'; s.dataset.tekrar = 'her';
    s.onload = () => QulvarisIntro.bitince(done); s.onerror = () => done();
    document.body.appendChild(s);
  });
}
window.QulvarisIntro?.bitince(async () => { if (!await film() && onTitle()) await watch(oldFilm); });

// ---------- sepya canlandırma (gerçek çekim değildir) ----------
function grain(t) {
  for (let i = 0; i < 90; i++) R(Math.random() * 800, Math.random() * 450, 2, 2, Math.random() < .5 ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.4)');
  for (let i = 0; i < 2; i++) if (Math.random() < .5) R(Math.random() * 800, 0, 1, 450, 'rgba(255,255,255,.3)');
  R(0, 0, 800, 450, `rgba(0,0,0,${.04 + Math.random() * .08})`);
}
async function oldFilm() {
  const scene = f => t => { sky(800, 450, 0); cloud(160 + t * 5, 70, 1); cloud(600 + t * 3, 110, .7); f(t); grain(t); };
  cv.style.filter = 'sepia(1) contrast(1.1)';
  try {
    await cine([
      { d: scene(t => { sea(300, 800, 150, t); ship(400, 330, .6, { t, name: 1 }); R(0, 400, 800, 50, '#4a3a2a'); for (let i = 0; i < 30; i++) person(20 + i * 27, 440, extraLook(i), { t: t + i, s: .75, pose: 'wave' }); }), f: 'horn', x: L('Canlandırma · Southampton, 10 Nisan 1912. Titanic rıhtımda.', 'Reconstruction · Southampton, 10 April 1912. Titanic at the quay.') },
      { d: scene(t => { sea(300, 800, 150, t); ship(470 - t * 18, 332, .55, { t, name: 1 }); }), f: 'horn', x: L('Canlandırma · Halatlar çözülüyor, gemi ağır ağır açılıyor.', 'Reconstruction · The ropes are cast off and the ship slowly pulls away.') },
      { d: scene(t => { sea(280, 800, 170, t); ship(400 - t * 9, 300, Math.max(.16, .34 - t * .012), { t }); }), x: L('Canlandırma · Açık deniz. Onu son kez uğurlayanlar el sallıyor.', 'Reconstruction · The open sea. Those seeing her off wave for the last time.') },
    ]);
  } finally { cv.style.filter = ''; }
}

// ---------- anma ----------
async function memorial() {
  const heads = [L('1. sınıf yolcuları', 'First class passengers'), L('2. sınıf yolcuları', 'Second class passengers'), L('3. sınıf yolcuları', 'Third class passengers'), L('Güverte mürettebatı', 'Deck crew'), L('Makine mürettebatı', 'Engineering crew'), L('Hizmet mürettebatı', 'Victualling crew'), L('Restoran çalışanları', 'Restaurant staff')];
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const n = DEAD.reduce((a, x) => a + x.length, 0);
  show('title', false);
  await modal((b, done) => {
    html(b, `<h2>${L('Anısına', 'In memory')}</h2><p>${L(`15 Nisan 1912'de hayatını kaybedenler: ${n} isim.`, `Those who lost their lives on 15 April 1912: ${n} names.`)}<br><small>${L('Kaynak: Encyclopedia Titanica', 'Source: Encyclopedia Titanica')}</small></p>` + DEAD.map((list, i) => `<h3><span>${heads[i]}</span> (${list.length})</h3><ul class="dead">${list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`).join('') + `<div class="row"><button class="go">${L('Kapat', 'Close')}</button></div>`);
    b.scrollTop = 0; b.querySelector('.go').onclick = () => done(); mkeys = k => { if (k === 'Escape') done(); };
  });
}

// telefonda dümene 5 kez hızlı dokun: hile ekranı
let helmTaps = [], helmTurn = 0;
$('helm').addEventListener('click', () => {
  const now = performance.now(); helmTaps = [...helmTaps.filter(x => now - x < 3000), now];
  $('helm').firstElementChild.style.transform = `rotate(${helmTurn += 72}deg)`;
  if (helmTaps.length >= 5) { helmTaps = []; if (onTitle()) cheat(); }
});
