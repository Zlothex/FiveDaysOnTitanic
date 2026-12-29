'use strict';
// ---------- Pusula, kaptan tanışması, görev listesi, yemek saatleri, dans ----------
const hasCompass = () => !!G && (G.fl.gift || G.day > 1 || !!SK2);
let compassOn = 0;
function toggleCompass() {
  if (busy || MODE !== 'ship') return;
  if (!hasCompass()) return toast(T2('Henüz bir pusulan yok. Kaptanla tanış.', 'You have no compass yet. Meet the captain.'));
  compassOn = compassOn > T ? 0 : T + 7; sfx('step');
}
function drawCompass() {
  const g = goal(), x = W / 2, y = H * (H > W ? .34 : .36), r = 46;
  let ang = null, label = T2('Hedef yok', 'No target');
  if (g && g.d != null) {
    let gx = g.a, dz = g.d - p.d;
    if (dz) { const l = SX.slice().sort((a, b) => Math.abs(a - p.x) - Math.abs(b - p.x)); gx = l[0]; label = dz < 0 ? T2(`${-dz} kat yukarı`, `${-dz} deck(s) up`) : T2(`${dz} kat aşağı`, `${dz} deck(s) down`); }
    if (dz && SK2 && p.d > 2 && !SK2.gate[gx] && gx !== 3200) label += T2(' (kapı kilitli)', ' (gate locked)');
    if (gx != null) { const dx = gx - p.x; if (Math.abs(dx) > 55) { const side = Math.sign(dx); ang = side * (dz ? (dz < 0 ? Math.PI / 4 : Math.PI * 3 / 4) : Math.PI / 2); if (!dz) label = side > 0 ? T2('Sağda', 'To the right') : T2('Solda', 'To the left'); } else if (dz) ang = dz < 0 ? 0 : Math.PI; else label = T2('Buradasın', 'You are here'); }
    else label = T2('Güvertede filikanı ara', 'Search the deck for your boat');
  }
  O(x, y, r + 7, '#8a6524'); O(x, y, r + 3, '#d7a04a'); O(x, y, r - 3, '#f6eedb');
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; LN(x + Math.sin(a) * (r - 9), y - Math.cos(a) * (r - 9), x + Math.sin(a) * (r - 4), y - Math.cos(a) * (r - 4), '#5a4a32', i % 4 ? 1 : 3); }
  const a = ang == null ? T * 2.5 : ang + Math.sin(T * 5) * .05, s = Math.sin(a), k = -Math.cos(a);
  P([x + s * (r - 10), y + k * (r - 10), x - k * 7, y + s * 7, x + k * 7, y - s * 7], '#c9402a'); P([x - s * (r - 14), y - k * (r - 14), x - k * 7, y + s * 7, x + k * 7, y - s * 7], '#1d2a2c'); O(x, y, 4, '#d7a04a');
  const w = Math.max(110, label.length * 8.5 + 24); RR(x - w / 2, y + r + 12, w, 26, 9, '#0b2f37'); TX(label, x, y + r + 30, '#f6eedb', 15);
}
const renderLife = render;
render = function (dt) { renderLife(dt); if (compassOn > T && MODE === 'ship' && !busy && hasCompass()) drawCompass(); };

// pusula düğmesi (telefon ve fare), C tuşu; kolda LB / RB
{ const b = document.createElement('button'); b.id = 'bcomp'; b.textContent = 'Pusula'; b.setAttribute('aria-label', 'Pusula'); b.onclick = toggleCompass; $('bmap').before(b); }
addEventListener('keydown', e => { if (e.key.toLowerCase() === 'c' && !e.ctrlKey && !e.metaKey && !mkeys && e.target.tagName !== 'INPUT') toggleCompass(); });

// ----- kaptanla tanışma ve pusula hediyesi -----
async function giftScene() {
  if (G.fl.gift) return;
  const m = G.g === 'm';
  if (!m) { EX.push({ ev: 2, k: LOOK.kaptan, d: p.d, a: p.x + 52, b: p.x + 52, x: p.x + 52, v: 0, f: -1 }); await say('kaptan', T2('Ah, affedersiniz küçük hanım! Az daha kapıda çarpışıyorduk. Ben Kaptan Smith.', 'Oh, forgive me, miss! We nearly collided at your door. I am Captain Smith.')); await say('kaptan', T2('Çocuklara bakan sizsiniz, değil mi? Bu gemide kaybolmak kolaydır. Alın, benden bir hatıra: eski pusulam.', 'You look after the children, don\'t you? It is easy to get lost aboard. Take this as a keepsake: my old compass.')); }
  else { await say('kaptan', T2('Dur bakayım... Sen Harland & Wolff tersanesindendin. Bu gemiyi yapanlardan biri!', 'Wait a moment... you are from the Harland & Wolff yard. One of the men who built this ship!')); await say('kaptan', T2('Demek sen yaptın bunu. Ben de onu yöneteceğim. Al, bu pusula sana hediyem olsun.', 'So you made her, and I get to sail her. Here, let this compass be my gift to you.')); }
  G.fl.gift = 1; EX = EX.filter(e => e.ev !== 2); G.rel.kaptan = (G.rel.kaptan || 0) + 5; sfx('good');
  await say(null, T2('Pusulan oldu! Yolunu bulmak için C tuşuna, ekrandaki pusula düğmesine ya da kolda LB / RB tuşuna bas.', 'You now have a compass! Press C, the compass button on screen, or LB / RB on a controller to find your way.'));
  compassOn = T + 8; save();
}
const needGift = () => G && !SK2 && G.day === 1 && G.fl.cabin && !G.fl.gift;
const hudLife = hud;
hud = function () { hudLife(); show('bcomp', MODE === 'ship'); };
let lastWay = null;
const talkLife = talk;
talk = async function (k) { if (k === 'kaptan' && G.g === 'm' && needGift()) { G.met.kaptan = 1; return giftScene(); } return talkLife(k); };
const bedLife = bed;
bed = async function () {
  const fresh_ = G.day === 1 && !G.fl.cabin;
  if (needGift() && G.g === 'm') return say(null, T2('Uyumadan önce kaptanla tanışmalısın. Köşkü en üst güvertede.', 'Meet the captain before you sleep. His bridge is on the top deck.'));
  await bedLife();
  if (fresh_ && G.fl.cabin && G.g === 'f') await giftScene();
};
const questLife = quest;
quest = function () {
  if (needGift() && G.g === 'm') return { x: T2('<b>Kaptanla tanış.</b> En üst güverteye çık, Kaptan Köşkü solda.', '<b>Meet the captain.</b> Climb to the top deck; the bridge is on the left.'), d: NPC.kaptan.d, a: NPC.kaptan.x };
  if (needGift()) return { x: T2('<b>Kamarandan çık.</b>', '<b>Leave your cabin.</b>'), d: p.d, a: p.x };
  return questLife();
};
// kadın karakter eski kayıtta kamarayı tanışmadan yerleşmişse: kamaraya uğrayınca kaptan gelir
const thingsLife = things;
things = function () {
  const a = thingsLife(); if (SK2 || !G) return a;
  if (needGift() && G.g === 'f') { const [d, x] = cabin(); a.push({ d, x: x + 40, n: T2('Kapıdaki kaptanla konuş', 'Speak to the captain at the door'), pr: 4, f: giftScene }); }
  if (capInCabin()) { const k = a.find(t => t.d === NPC.kaptan.d && t.x === NPC.kaptan.x); if (k) k.n = T2('Kaptanın kapısını çal', 'Knock on the captain\'s door'); }
  if (capDining()) { const i = a.findIndex(t => t.d === NPC.kaptan.d && t.x === NPC.kaptan.x); if (i >= 0) a.splice(i, 1); }
  const m = mealNow(); if (m) a.push({ d: 3, x: 1425, n: T2('Sofraya otur', 'Sit down to eat'), pr: 4, f: () => eatAtTable(m) });
  return a;
};

// ----- görev listesi: ekranda ve duraklatma menüsünde -----
function questLines() {
  if (!G || MODE === 'street') return [];
  if (SK2) return [21, 22, 23].map(n => [tr(TITLE[n]), !!G.fl['n' + n]]);
  const out = []; if (needGift()) out.push([T2('Kaptanla tanış', 'Meet the captain'), false]);
  if (mainLeft()) out.push([tr(DAYT[G.day]), false]);
  for (const [no, ok] of tasksOf()) out.push([tr(TITLE[no]), ok]);
  return out;
}
{ const d = document.createElement('div'); d.id = 'qlist'; d.className = 'hide'; document.body.appendChild(d); }
function drawList() {
  const e = $('qlist'), l = questLines(), on = l.length && MODE === 'ship' && !busy && !$('hud').classList.contains('hide');
  e.classList.toggle('hide', !on); if (!on) return;
  const left = l.filter(x => !x[1]), shown = left.slice(0, 3);
  const h = `<b>${T2('Görevler', 'Quests')} ${l.length - left.length}/${l.length}</b>` + shown.map(x => `<span>○ ${x[0]}</span>`).join('') + (left.length > 3 ? `<span>+${left.length - 3}</span>` : '') + (left.length ? '' : `<span>✓ ${T2('Hepsi tamam', 'All done')}</span>`);
  if (e.dataset.h !== h) { e.dataset.h = h; e.innerHTML = h; }
}
setInterval(drawList, 250);
const pauseLife = pause;
pause = async function () {
  const was = pauseOpen, r = pauseLife();
  if (!was && pauseOpen) { const l = questLines(), at = $('box').querySelector('.sub'); if (at && l.length) { const d = document.createElement('div'); d.className = 'plist'; d.innerHTML = l.map(x => `<span class="${x[1] ? 'ok' : ''}">${x[1] ? '✓' : '○'} ${x[0]}</span>`).join(''); at.after(d); } }
  return r;
};
$('bset').onclick = () => pause();

// ----- yemek saatleri -----
const MEALS = [[510, ['Kahvaltı', 'Breakfast'], ['Yulaf lapası, sıcak ekmek ve çay', 'Porridge, warm bread and tea']], [780, ['Öğle yemeği', 'Lunch'], ['Sebze çorbası, rosto ve patates', 'Vegetable soup, roast and potatoes']], [1140, ['Akşam yemeği', 'Dinner'], ['Balık, et yahnisi ve tatlı', 'Fish, beef stew and pudding']]];
const mealNow = () => G && !SK2 && G.clock ? MEALS.find(m => G.clock >= m[0] && G.clock < m[0] + 100) : null;
const SEATS = [1150, 1200, 1250, 1300, 1350, 1500, 1550, 1600, 1650];
let diners = [], mealKey = '';
async function eatAtTable(m) {
  const k = `${G.day}-${m[0]}`; if (G.ate === k) return toast(T2('Bu öğünü yedin.', 'You have had this meal.'));
  G.ate = k; await cine([{ d: tableScene(false), f: 'talk', x: T2(`${m[1][0]}: ${m[2][0]}. Herkes aynı sofrada.`, `${m[1][1]}: ${m[2][1]}. Everyone at one table.`) }]);
  eff({ food: 45, energy: 10 }); pass(25); toast(T2('Afiyet olsun!', 'Enjoy your meal!'));
}
function tableScene(captain) {
  return t => {
    R(0, 0, 800, 450, '#3a2620'); for (let i = 0; i < 7; i++) { RR(30 + i * 115, 40, 60, 120, 30, '#14303a'); R(58 + i * 115, 40, 4, 120, '#6e4426'); } glow(400, 130, 330, '#ffd98a', .45);
    R(0, 360, 800, 90, '#5a2a26');
    const who = captain ? [LOOK.whitlock, LOOK.ashford, LOOK.kaptan, me(), LOOK.odette] : [extraLook(3), LOOK.margit, me(), LOOK.finn || extraLook(5), LOOK.nilsen];
    who.forEach((k, i) => person(150 + i * 125, 325, k, { t: t + i, s: 1.5, pose: 'sit', dir: i < 2 ? 1 : -1 }));
    RR(80, 272, 640, 22, 6, '#fbf6ea'); P([90, 294, 710, 294, 690, 352, 110, 352], '#efe6d0');
    for (let i = 0; i < 5; i++) { const x = 150 + i * 125, come = clamp((t - .4 - i * .35) * 2, 0, 1); if (come > 0) { c.globalAlpha = come; E(x, 270, 30, 7, '#fff'); E(x, 265, 17, 8, ['#c97a3a', '#a5342a', '#d9b04a'][i % 3]); c.globalAlpha = 1; for (let j = 0; j < 3; j++) O(x - 8 + j * 8 + Math.sin(t * 2 + j + i) * 4, 250 - ((t * 14 + j * 9) % 30), 2.5, 'rgba(255,255,255,.4)'); } R(x + 34, 252, 6, 18, 'rgba(210,235,245,.85)'); }
    for (const x of [210, 460, 585]) { R(x, 232, 5, 40, '#e8d9b0'); O(x + 2.5, 226 + Math.sin(t * 9 + x), 5, '#ffd56a'); glow(x + 2, 226, 50, '#ffd56a', .35); }
    const wx = lerp(-60, 690, clamp(t / 3, 0, 1)); person(wx, 445, LOOK.grant, { t, s: 1.4, pose: 'hold', ph: t < 3 ? t * 7 : null }); E(wx + 45, 345, 34, 8, '#c9ccd0'); E(wx + 45, 335, 20, 12, '#d7a04a');
  };
}
{ const s = ST_.filter(x => x.no === 20)[1]; if (s) { const run = s.run; s.run = async () => { await cine([{ d: tableScene(true), f: 'talk', x: T2('Kaptanın sofrası kuruldu: gümüş çatallar, mumlar ve dumanı tüten tabaklar.', 'The captain\'s table is laid: silver forks, candles and steaming plates.') }]); await run(); }; } }

// ----- dans: insanlar salona gerçekten gelir -----
const partyNow = () => !!G && !SK2 && G.day < 5 && (G.clock >= 1140 || (G.day === 1 && G.fl.cabin && !G.fl.dance && Object.keys(G.met).length >= 4));
let dancers = [];
const walkers = (list, dt) => { for (const q of list) { if (q.wait > 0) { q.wait -= dt; continue; } const dx = q.to - q.x; q.mv = Math.abs(dx) > 4; if (q.mv) q.x += Math.sign(dx) * Math.min(Math.abs(dx), 130 * dt); } };
const stepLife = step;
step = function (dt) {
  stepLife(dt); if (!G || MODE !== 'ship' || busy) return;
  if (G.way !== lastWay) { lastWay = G.way; if (G.way && hasCompass()) compassOn = T + 8; }
  const m = mealNow(), k = m ? `${G.day}-${m[0]}` : '';
  if (k !== mealKey) { mealKey = k; diners = m ? SEATS.map((s, i) => ({ x: i % 2 ? 2000 : 900, to: s, wait: i * .7, k: extraLook(i + 520) })) : []; if (m) { sfx('bell'); toast(T2(`${m[1][0]} zamanı! Büyük Yemek Salonu'na gel.`, `${m[1][1]} time! Come to the grand dining saloon.`)); } }
  if (partyNow() !== !!dancers.length) dancers = partyNow() ? Array.from({ length: 10 }, (_, i) => ({ x: 900, to: 360 + (i >> 1) * 96 + (i % 2) * 34, wait: i * .9, k: extraLook(i + 610) })) : [];
  walkers(diners, dt); walkers(dancers, dt);
};
const huntLife = huntBack;
huntBack = function (vis) {
  huntLife(vis); if (SK2 || !G) return; const f = FL(3);
  if (dancers.length && vis(300, 900)) {
    if (vis(280, 420)) { person(312, f, FIDDLER(), { t: T, dir: 1, pose: 'play' }); person(348, f, { ...extraLook(91), fiddle: 1 }, { t: T + 1, dir: 1, pose: 'play' }); }
    dancers.forEach((q, i) => { if (q.wait > 0) return; const here = !q.mv, other = dancers[i ^ 1], both = here && !other.mv && other.wait <= 0, sway = both ? Math.sin(T * 2.4 + (i >> 1)) * 14 : 0; person(q.x + sway, f, q.k, { t: T * 1.4 + i, dir: q.mv ? Math.sign(q.to - q.x) : both ? (i % 2 ? -1 : 1) : 1, ph: q.mv ? T * 9 + i : both ? T * 5 + i : null, pose: both && Math.sin(T * 1.2 + (i >> 1)) > .3 ? 'dance' : '' }); });
    for (let i = 0; i < 5; i++) { const q = (T * .4 + i / 5) % 1; c.globalAlpha = 1 - q; TX(i % 2 ? '♪' : '♫', 340 + i * 90 + Math.sin(T + i) * 10, f - 90 - q * 60, '#ffdf8a', 18); c.globalAlpha = 1; }
  }
  if (vis(1100, 1700)) {
    for (const q of diners) if (q.wait <= 0) person(q.x, f, q.k, { t: T, dir: q.mv ? Math.sign(q.to - q.x) : (q.to % 100 ? -1 : 1), ph: q.mv ? T * 9 : null, pose: q.mv ? '' : 'sit' });
    const table = (x0, w, fancy) => { R(x0 + 12, f - 36, 6, 36, '#5f3c22'); R(x0 + w - 18, f - 36, 6, 36, '#5f3c22'); RR(x0, f - 42, w, 12, 3, '#fbf6ea'); if (diners.length || fancy) for (let x = x0 + 20; x < x0 + w - 10; x += 34) { E(x, f - 43, 10, 3, '#e8e2d2'); E(x, f - 46, 6, 3.5, ['#c97a3a', '#a5342a', '#d9b04a'][(x / 34 | 0) % 3]); } if (fancy) for (let x = x0 + 30; x < x0 + w; x += 60) { R(x, f - 60, 3, 16, '#e8d9b0'); O(x + 1.5, f - 63, 3.5, '#ffd56a'); } };
    table(1130, 250); table(1480, 200);
    if (capDining()) { person(1760, f, LOOK.kaptan, { t: T, dir: 1, pose: 'sit' }); table(1710, 170, true); }
  }
};

const FIDDLER = () => ({ ...extraLook(77), fiddle: 1 });
function danceScene() {
  return t => {
    R(0, 0, 800, 450, '#4a2f22'); for (let i = 0; i < 6; i++) { R(i * 140 + 20, 0, 14, 300, '#3a2318'); O(i * 140 + 90, 60, 9, '#ffd56a'); glow(i * 140 + 90, 60, 90, '#ffd56a', .35); }
    R(0, 330, 800, 120, '#8a5a30'); for (let i = 0; i < 20; i++) R(i * 42, 330, 2, 120, 'rgba(0,0,0,.2)');
    person(60, 345, FIDDLER(), { t, s: 1.4, pose: 'play' }); person(130, 345, { ...extraLook(91), fiddle: 1 }, { t: t + 1, s: 1.4, pose: 'play' });
    for (let i = 0; i < 4; i++) {
      const come = clamp((t - i * .9) / 1.6, 0, 1); if (t < i * .9) continue;
      const x = lerp(880, 250 + i * 145, come), dancing = come >= 1, sway = dancing ? Math.sin(t * 2.4 + i) * 22 : 0, y = 390 + (i % 2) * 30;
      person(x + sway - 20, y, extraLook(i * 2 + 610), { t: t * 1.4 + i, s: 1.35, dir: dancing ? 1 : -1, ph: t * 7 + i, pose: dancing && Math.sin(t * 1.3 + i) > .2 ? 'dance' : '' });
      person(x + sway + 24, y, extraLook(i * 2 + 611), { t: t * 1.4 + i, s: 1.35, dir: -1, ph: t * 7 + i + 2, pose: dancing && Math.sin(t * 1.3 + i) > .2 ? 'dance' : '' });
    }
    for (let i = 0; i < 7; i++) { const q = (t * .35 + i / 7) % 1; c.globalAlpha = 1 - q; TX(i % 2 ? '♪' : '♫', 90 + i * 30 + Math.sin(t + i) * 14, 260 - q * 170, '#ffdf8a', 26); c.globalAlpha = 1; }
  };
}
for (const s of SPOTS) if (s.n === 'Dansa katıl') { const f = s.f; s.f = async x => { if (!once('dance') && !(G.day === 1 && Object.keys(G.met).length < 4)) await cine([{ d: danceScene(), x: T2('Kemanlar başlıyor. Çiftler birer birer piste geliyor.', 'The fiddles strike up. Couples take the floor one by one.') }]); await f(x); }; }

// ----- animasyonlu işler -----
async function actJob(k, kind, pay0) {
  if (once(k)) return toast(T2('Bugünlük bu iş bitti. Yarın yine gel.', 'That job is done for today.'));
  if (G.energy < 18) return toast(T2('Çok yorgunsun. Önce dinlen.', 'You are too tired. Rest first.'));
  const r = await mgAct(kind); mark(k); pass(60); G.energy = clamp(G.energy - 12, 0, 100); if (r.win) earn(pay0); else toast(T2('Olmadı. Yarın yine dene.', 'Not this time. Try again tomorrow.'));
}
for (const s of SPOTS) if (s.n === 'Kömür at (iş)') s.f = () => actJob('coal', 'coal', 6);
SPOTS.push(
  { d: 0, x: 840, get n() { return T2('Telsizle mesaj yolla (iş)', 'Send a message (job)'); }, f: () => actJob('morse', 'morse', 4) },
  { d: 3, x: 1040, get n() { return T2('Garsonluk yap (iş)', 'Wait at table (job)'); }, f: () => actJob('waiter', 'waiter', 4) },
  { d: 4, x: 800, get n() { return T2('Yolcu bavulu taşı (iş)', 'Carry a trunk (job)'); }, f: () => actJob('luggage', 'luggage', 3) });

// eski kayıtlarda saat ve pusula alanları
EN.set('Gitmek istediğin yere dokun, pusulan o yeri gösterir.', 'Tap where you want to go and your compass will point there.');
EN.set('Pusula', 'Compass');

// ----- son gece: kaptan Köşkünde, uyarmak için oraya gidilir -----
const NIGHT5 = 1260;
// kaptanın kendi kamarası: köprüdeki kapının ardında, son gece orada
const DOOR_X = 355, BRIDGE_X = 430;
const capInCabin = () => !!G && !SK2 && G.day === 5 && G.clock >= NIGHT5;
const capHome = () => { NPC.kaptan.x = capInCabin() ? DOOR_X : BRIDGE_X; };
const huntDoor = huntBack;
huntBack = function (vis) {
  huntDoor(vis); if (SK2 || !G || !vis(320, 400)) return; const f = FL(0), lit = capInCabin();
  RR(326, f - 112, 58, 112, 6, '#5f3c22'); RR(332, f - 106, 46, 106, 4, '#8a5a30'); O(370, f - 52, 4, '#e8c35a'); O(355, f - 84, 11, '#c9a24e'); O(355, f - 84, 7, lit ? '#ffd56a' : '#35525a'); if (lit) glow(355, f - 84, 46, '#ffd98a', .5);
  RR(308, f - 134, 94, 17, 4, '#c9a24e'); TX(T2('KAPTAN', 'CAPTAIN'), 355, f - 121, '#3a2414', 13);
};
const lastDay = () => !!G && !SK2 && G.day === 5 && !G.fl.told;
const capNight = () => lastDay() && G.clock >= NIGHT5;
const questNight = quest;
quest = function () {
  if (lastDay() && !needGift()) {
    capHome(); if (capNight()) return { x: T2('<b>Gece oldu. Kaptanı uyar!</b> Kamarasına git, en üst güvertede.', '<b>Night has fallen. Warn the captain!</b> Go to his cabin on the top deck.'), d: NPC.kaptan.d, a: NPC.kaptan.x };
    const s = pendingList()[0]; if (s) { const [d, a] = posOf(s); return { x: `<b>${T2('Görev', 'Quest')}:</b> ${tr(s.goal)}`, d, a }; }
  }
  return questNight();
};
const talkNight = talk;
talk = async function (k) {
  if (k === 'kaptan' && lastDay()) {
    if (!capNight()) { const s = pendingList().find(x => x.at === 'kaptan'); if (s) return runStep(s); return say('kaptan', T2('Şimdi vardiyadayım, evlat. Ne anlatacaksan gece kamarama gel.', 'I am on watch now. Whatever it is, come to my cabin tonight.')); }
    await cine([{ d: cabinScene(), f: 'talk', x: T2('Kaptanın kamarası, gece. Lamba yanıyor, haritalar açık. Kaptan başını kaldırıyor.', 'The captain\'s cabin at night. A lamp burns over the charts. He looks up.') }]);
  }
  return talkNight(k);
};
function cabinScene() {
  return t => {
    R(0, 0, 800, 450, '#3a2a1c'); for (let i = 0; i < 12; i++) R(i * 70, 0, 3, 340, 'rgba(0,0,0,.25)'); R(0, 340, 800, 110, '#241810');
    for (let i = 0; i < 3; i++) { RR(80 + i * 130, 60, 100, 110, 14, '#061722'); for (let j = 0; j < 8; j++) O(90 + i * 130 + rnd(i * 9 + j) * 80, 70 + rnd(j + 3) * 80, 1.3, '#fff'); R(128 + i * 130, 60, 4, 110, '#8a5a30'); }
    R(590, 290, 190, 24, '#f3ead3'); R(590, 314, 190, 46, '#7a2f2a'); R(770, 220, 18, 140, '#5f3c22'); RR(720, 268, 52, 26, 10, '#fff'); R(590, 360, 10, 16, '#5f3c22'); R(770, 360, 10, 16, '#5f3c22');
    glow(400, 230, 260, '#ffd98a', .4 + Math.sin(t * 7) * .02);
    person(330, 372, LOOK.kaptan, { t, s: 2.1, dir: t > 1.6 ? 1 : -1 }); person(lerp(860, 520, clamp(t / 1.4, 0, 1)), 392, me(), { t, s: 2, dir: -1, ph: t < 1.4 ? t * 8 : null });
    R(150, 300, 260, 16, '#8a5a30'); R(165, 316, 12, 70, '#5f3c22'); R(385, 316, 12, 70, '#5f3c22'); P([180, 300, 340, 300, 326, 282, 196, 282], '#f3e6c4'); LN(210, 292, 300, 289, '#5a4a32', 2); R(362, 262, 6, 38, '#c9a24e'); E(365, 260, 18, 11, '#ffd56a');
  };
}
// gece olunca kaptan Köşküne çekilir; uyarmadan saat 23:30'u geçmez
let nightShown = 0;
setInterval(() => {
  if (!lastDay() || MODE !== 'ship' || busy || !p || p.st > 0) return;
  if (G.clock >= NIGHT5) { if (nightShown !== G) { nightShown = G; toast(T2('Gece oldu. kamarasına çekildi.', 'Night has fallen. The captain is in his cabin.')); } return; }
  if (!pending()) { nightShown = G; fade(T2('Gece oluyor', 'Night falls'), T2('Kaptan kamarasına çekildi. Rüyanı anlatmak için yanına git.', 'The captain has retired to his cabin. Go and tell him your dream.'), 1800).then(() => { G.clock = 1275; unfade(); sfx('bell'); }); }
}, 600);
const stepNight = step;
step = function (dt) { if (G) capHome(); stepNight(dt); if (lastDay()) G.clock = Math.min(G.clock, 1410); };
// kaptanın sofrası yalnızca görev sırasında; o sırada köprüde değil, masada
const capDining = () => !!G && !SK2 && G.day === 4 && pendingList().some(s => s.no === 20 && Array.isArray(s.at));
